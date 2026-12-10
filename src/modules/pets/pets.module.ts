import { Module } from '@nestjs/common';
import { PetsService } from './services/pets.service';
import { PetsController } from './controllers/pets.controller';

@Module({
  controllers: [PetsController],
  providers: [PetsService],
  exports: [PetsService],
})
export class PetsModule {}
