import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Scooter } from './scooter.entity.js';
import { ScootersController } from './scooters.controller.js';
import { ScootersService } from './scooters.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Scooter])],
  controllers: [ScootersController],
  providers: [ScootersService, RolesGuard],
})
export class ScootersModule {}
