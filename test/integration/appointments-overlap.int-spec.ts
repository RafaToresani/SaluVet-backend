import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import * as request from 'supertest';
import { createTestApp, resetDatabase } from './helpers/test-app';
import { TEST_SUPERADMIN } from './test-env';
import { PrismaService } from '../../src/config/prisma/prisma.service';
import {
  EAppointmentStatus,
  EPetGender,
  EPetSpecies,
  EUserRole,
  EWeekDay,
} from '../../generated/prisma';

const MONDAY = '2027-03-01T12:00:00.000Z';
const SAME_MONDAY_LATER = '2027-03-01T13:00:00.000Z';
const TEN_AM = 600;
const TEN_FIFTEEN = 615;
const TEN_THIRTY = 630;
const ELEVEN_AM = 660;
const NOON = 720;

describe('Appointments overlap (integration)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let token: string;
  let vetId: string;
  let petId: string;
  let clinicalServiceId: string;

  const http = () => request(app.getHttpServer());

  const book = (date: string, startTime: number) =>
    http()
      .post('/api/v1/appointments')
      .auth(token, { type: 'bearer' })
      .send({
        petId,
        vetId,
        date,
        startTime,
        services: [{ clinicalServiceId }],
      });

  const reschedule = (id: string, newStartTime: number) =>
    http()
      .patch(`/api/v1/appointments/${id}`)
      .auth(token, { type: 'bearer' })
      .send({ newStartTime });

  const updateStatus = (id: string, status: EAppointmentStatus) =>
    http()
      .patch(`/api/v1/appointments/update-status/${id}?status=${status}`)
      .auth(token, { type: 'bearer' });

  const activeAppointments = () =>
    prisma.appointment.count({
      where: { vetId, status: { not: EAppointmentStatus.CANCELADO } },
    });

  async function bookedId(date: string, startTime: number): Promise<string> {
    await book(date, startTime).expect(201);
    const created = await prisma.appointment.findFirstOrThrow({
      where: {
        vetId,
        startTime,
        status: { not: EAppointmentStatus.CANCELADO },
      },
    });
    return created.id;
  }

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await resetDatabase(app);

    const login = await http()
      .post('/api/v1/auth/login')
      .send(TEST_SUPERADMIN)
      .expect(201);
    token = (login.body as { data: { accessToken: string } }).data.accessToken;

    const service = await prisma.clinicalService.create({
      data: { name: 'Consulta de prueba', price: 100, duration: 30 },
    });
    clinicalServiceId = service.id;

    const vet = await prisma.user.create({
      data: {
        name: 'Vet',
        email: 'vet@saluvet.test',
        password: 'unused',
        role: EUserRole.VETERINARIO,
        UserClinicalService: {
          create: { clinicalServiceId, isActive: true },
        },
        scheduleConfig: {
          create: {
            days: {
              create: { weekday: EWeekDay.LUNES, isActive: true },
            },
          },
        },
      },
    });
    vetId = vet.id;

    const owner = await prisma.owner.create({
      data: {
        name: 'Ana',
        lastname: 'Test',
        dni: '30000000',
        phone: '1100000000',
        address: 'Calle 1',
        pets: {
          create: {
            name: 'Firulais',
            species: Object.values(EPetSpecies)[0],
            breed: 'mestizo',
            birthdate: new Date('2020-01-01'),
            gender: Object.values(EPetGender)[0],
          },
        },
      },
      include: { pets: true },
    });
    petId = owner.pets[0].id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('books only one of several simultaneous requests for a slot', async () => {
    await Promise.all(Array.from({ length: 5 }, () => book(MONDAY, TEN_AM)));

    expect(await activeAppointments()).toBe(1);
  });

  it('moves only one of two appointments rescheduled to the same slot', async () => {
    const first = await bookedId(MONDAY, TEN_AM);
    const second = await bookedId(MONDAY, ELEVEN_AM);

    await Promise.all([reschedule(first, NOON), reschedule(second, NOON)]);

    expect(
      await prisma.appointment.count({ where: { vetId, startTime: NOON } }),
    ).toBe(1);
  });

  it('reschedules to a slot that only overlaps the appointment itself', async () => {
    const id = await bookedId(MONDAY, TEN_AM);

    await reschedule(id, TEN_FIFTEEN).expect(200);
  });

  it('rejects an overlap when the date carries a different time', async () => {
    await book(MONDAY, TEN_AM).expect(201);

    await book(SAME_MONDAY_LATER, TEN_AM).expect(400);
  });

  it('accepts an appointment that starts when another ends', async () => {
    await book(MONDAY, TEN_AM).expect(201);

    await book(MONDAY, TEN_THIRTY).expect(201);
  });

  it('accepts a booking on the slot of a cancelled appointment', async () => {
    const cancelled = await bookedId(MONDAY, TEN_AM);
    await updateStatus(cancelled, EAppointmentStatus.CANCELADO).expect(200);

    await book(MONDAY, TEN_AM).expect(201);
  });

  it('reactivates a cancelled appointment when the slot is free', async () => {
    const cancelled = await bookedId(MONDAY, TEN_AM);
    await updateStatus(cancelled, EAppointmentStatus.CANCELADO).expect(200);

    await updateStatus(cancelled, EAppointmentStatus.PENDIENTE).expect(200);
  });

  it('rejects reactivating a cancelled appointment on a taken slot', async () => {
    const cancelled = await bookedId(MONDAY, TEN_AM);
    await updateStatus(cancelled, EAppointmentStatus.CANCELADO).expect(200);
    await book(MONDAY, TEN_AM).expect(201);

    await updateStatus(cancelled, EAppointmentStatus.PENDIENTE).expect(400);
  });
});
