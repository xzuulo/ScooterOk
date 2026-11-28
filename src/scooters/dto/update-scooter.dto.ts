import { PartialType } from '@nestjs/swagger';
import { CreateScooterDto } from './create-scooter.dto.js';

export class UpdateScooterDto extends PartialType(CreateScooterDto) {}
