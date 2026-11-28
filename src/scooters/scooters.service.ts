import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateScooterDto } from './dto/create-scooter.dto.js';
import { UpdateScooterDto } from './dto/update-scooter.dto.js';
import { Scooter, ScooterStatus } from './scooter.entity.js';

@Injectable()
export class ScootersService {
  constructor(
    @InjectRepository(Scooter)
    private readonly scootersRepository: Repository<Scooter>,
  ) {}

  create(createScooterDto: CreateScooterDto): Promise<Scooter> {
    const scooter = this.scootersRepository.create(createScooterDto);
    return this.scootersRepository.save(scooter);
  }

  findAll(): Promise<Scooter[]> {
    return this.scootersRepository.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Scooter> {
    const scooter = await this.scootersRepository.findOneBy({ id });
    if (!scooter) {
      throw new NotFoundException('Самокат не найден');
    }
    return scooter;
  }

  async update(
    id: number,
    updateScooterDto: UpdateScooterDto,
  ): Promise<Scooter> {
    const scooter = await this.findOne(id);
    Object.assign(scooter, updateScooterDto);
    return this.scootersRepository.save(scooter);
  }

  async remove(id: number): Promise<void> {
    const scooter = await this.findOne(id);
    if (scooter.status === ScooterStatus.RENTED) {
      throw new BadRequestException('Нельзя удалить арендованный самокат');
    }
    await this.scootersRepository.remove(scooter);
  }
}
