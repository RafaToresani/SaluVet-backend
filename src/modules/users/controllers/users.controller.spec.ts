import { AppException } from '../../../common/errors/app.exception';
import { UserErrors } from '../errors/users.errors';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from '../services/users.service';
import { usersServiceMock } from '../../../../test/mocks/users/users.service.mock';
import {
  createUserDtoMock,
  updatePasswordDtoMock,
  updateUserDtoMock,
  userRecepcionistaMock,
  userVeterinarioMock,
} from '../../../../test/mocks/users/users.mock';
import { EUserRole } from '../../../../generated/prisma';

describe('UsersController', () => {
  let controller: UsersController;

  beforeEach(async () => {
    jest.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: usersServiceMock }],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createUser', () => {
    it('should call UsersService.createUser and return the created user', async () => {
      usersServiceMock.createUser.mockResolvedValue(userVeterinarioMock);

      const result = await controller.createUser(createUserDtoMock);

      expect(usersServiceMock.createUser).toHaveBeenCalledWith(
        createUserDtoMock,
      );

      expect(result).toEqual(userVeterinarioMock);
    });

    it('should propagate exceptions thrown by UsersService', async () => {
      usersServiceMock.createUser.mockRejectedValue(
        new AppException(UserErrors.EMAIL_TAKEN),
      );

      await expect(
        controller.createUser(createUserDtoMock),
      ).rejects.toMatchObject(UserErrors.EMAIL_TAKEN);
    });
  });

  describe('getUsers', () => {
    it('should call UsersService.getUsers and return the users', async () => {
      usersServiceMock.getUsers.mockResolvedValue([userVeterinarioMock]);
      const getUsersQueryDtoMock = {
        role: EUserRole.VETERINARIO,
        email: 'test@test.com',
        name: 'Test',
      };
      const result = await controller.getUsers(getUsersQueryDtoMock);
      expect(result).toEqual([userVeterinarioMock]);
    });
  });

  describe('getUser', () => {
    it('should call UsersService.getUser and return the user', async () => {
      usersServiceMock.getUser.mockResolvedValue(userVeterinarioMock);
      const result = await controller.getUser(userVeterinarioMock.id);
      expect(result).toEqual(userVeterinarioMock);
    });

    it('should propagate exceptions thrown by UsersService', async () => {
      usersServiceMock.getUser.mockRejectedValue(
        new AppException(UserErrors.NOT_FOUND),
      );
      await expect(
        controller.getUser(userVeterinarioMock.id),
      ).rejects.toMatchObject(UserErrors.NOT_FOUND);
    });
  });

  describe('toggleActive', () => {
    it('should call UsersService.toggleActive and return the user', async () => {
      usersServiceMock.toggleActive.mockResolvedValue(userVeterinarioMock);
      const result = await controller.toggleActive(userVeterinarioMock.id);
      expect(result).toEqual(userVeterinarioMock);
    });

    it('should propagate exceptions thrown by UsersService', async () => {
      usersServiceMock.toggleActive.mockRejectedValue(
        new AppException(UserErrors.NOT_FOUND),
      );
      await expect(
        controller.toggleActive(userVeterinarioMock.id),
      ).rejects.toMatchObject(UserErrors.NOT_FOUND);
    });
  });

  describe('updateUser', () => {
    it('should call UsersService.updateUser and return the updated user', async () => {
      usersServiceMock.updateUser.mockResolvedValue(userRecepcionistaMock);

      const result = await controller.updateUser(
        userVeterinarioMock.id,
        updateUserDtoMock,
      );

      expect(result.role).toEqual(userRecepcionistaMock.role);
      expect(result.name).toEqual(userRecepcionistaMock.name);
      expect(result.email).toEqual(userRecepcionistaMock.email);

      expect(usersServiceMock.updateUser).toHaveBeenCalledWith(
        userVeterinarioMock.id,
        updateUserDtoMock,
      );
    });

    it('should propagate exceptions thrown by UsersService', async () => {
      usersServiceMock.updateUser.mockRejectedValue(
        new AppException(UserErrors.NOT_FOUND),
      );
      await expect(
        controller.updateUser(userVeterinarioMock.id, updateUserDtoMock),
      ).rejects.toMatchObject(UserErrors.NOT_FOUND);
    });
  });

  describe('updateUserBySuperadmin', () => {
    it('should call UsersService.updateUserBySuperadmin and return the updated user', async () => {
      usersServiceMock.updateUserBySuperadmin.mockResolvedValue(
        userRecepcionistaMock,
      );
      const result = await controller.updateUserBySuperadmin(
        userVeterinarioMock.id,
        updateUserDtoMock,
      );
      expect(result).toEqual(userRecepcionistaMock);
    });

    it('should propagate exceptions thrown by UsersService', async () => {
      usersServiceMock.updateUserBySuperadmin.mockRejectedValue(
        new AppException(UserErrors.NOT_FOUND),
      );
      await expect(
        controller.updateUserBySuperadmin(
          userVeterinarioMock.id,
          updateUserDtoMock,
        ),
      ).rejects.toMatchObject(UserErrors.NOT_FOUND);
    });
  });

  describe('changePasswordBySuperadmin', () => {
    it('should call UsersService.changePasswordBySuperadmin and return the updated user', async () => {
      usersServiceMock.changePasswordBySuperadmin.mockResolvedValue(
        userRecepcionistaMock,
      );
      const result = await controller.changePasswordBySuperadmin(
        userVeterinarioMock.id,
      );
      expect(result).toEqual(userRecepcionistaMock);
    });

    it('should propagate exceptions thrown by UsersService', async () => {
      usersServiceMock.changePasswordBySuperadmin.mockRejectedValue(
        new AppException(UserErrors.NOT_FOUND),
      );
      await expect(
        controller.changePasswordBySuperadmin(userVeterinarioMock.id),
      ).rejects.toMatchObject(UserErrors.NOT_FOUND);
    });
  });

  describe('updatePassword', () => {
    it('should call UsersService.updatePassword and return the updated user', async () => {
      usersServiceMock.updatePassword.mockResolvedValue(userRecepcionistaMock);
      const result = await controller.updatePassword(
        userVeterinarioMock.id,
        updatePasswordDtoMock,
      );
      expect(result).toEqual(userRecepcionistaMock);
    });

    it('should propagate exceptions thrown by UsersService', async () => {
      usersServiceMock.updatePassword.mockRejectedValue(
        new AppException(UserErrors.NOT_FOUND),
      );
      await expect(
        controller.updatePassword(
          userVeterinarioMock.id,
          updatePasswordDtoMock,
        ),
      ).rejects.toMatchObject(UserErrors.NOT_FOUND);
    });
  });

  describe('updateMyProfile', () => {
    it('should call UsersService.updateUser and return the updated user', async () => {
      usersServiceMock.updateUser.mockResolvedValue(userRecepcionistaMock);
      const result = await controller.updateUser(
        userVeterinarioMock.id,
        updateUserDtoMock,
      );
      expect(result).toEqual(userRecepcionistaMock);
    });

    it('should propagate exceptions thrown by UsersService', async () => {
      usersServiceMock.updateUser.mockRejectedValue(
        new AppException(UserErrors.NOT_FOUND),
      );
      await expect(
        controller.updateUser(userVeterinarioMock.id, updateUserDtoMock),
      ).rejects.toMatchObject(UserErrors.NOT_FOUND);
    });
  });
});
