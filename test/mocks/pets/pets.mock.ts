import { EPetSpecies, EPetGender } from '../../../generated/prisma';
import { CreatePetDto } from '../../../src/modules/pets/dtos/create-pet.dto';
import { UpdatePetDto } from '../../../src/modules/pets/dtos/update-pet.dto';

export const petMock = {
  id: '123',
  name: 'Buddy',
  birthdate: new Date('2020-01-01'),
  species: EPetSpecies.PERRO,
  breed: 'Labrador',
  gender: EPetGender.MACHO,
  ownerId: '1',
  createdAt: new Date(),
  updatedAt: new Date(),
};

export const petCreateDto: CreatePetDto = {
  ownerId: '1',
  name: 'Buddy',
  birthdate: new Date('2020-01-01'),
  species: EPetSpecies.PERRO,
  breed: 'Labrador',
  gender: EPetGender.MACHO,
};

export const petUpdateDto: UpdatePetDto = {
  id: '123',
  name: 'Lola',
  birthdate: new Date('2020-01-02'),
  species: EPetSpecies.GATO,
  breed: 'Mestiza',
  gender: EPetGender.HEMBRA,
};
