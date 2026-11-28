import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Scooter } from '../scooters/scooter.entity.js';
import { User } from '../users/user.entity.js';
import { Rental } from './rental.entity.js';
import { RentalsController } from './rentals.controller.js';
import { RentalsService } from './rentals.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Rental, User, Scooter])],
  controllers: [RentalsController],
  providers: [RentalsService],
})
export class RentalsModule {}
