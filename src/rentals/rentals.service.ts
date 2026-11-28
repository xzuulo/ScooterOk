import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Scooter, ScooterStatus } from '../scooters/scooter.entity.js';
import { User } from '../users/user.entity.js';
import { CreateRentalDto } from './dto/create-rental.dto.js';
import { Rental } from './rental.entity.js';

@Injectable()
export class RentalsService {
  constructor(
    @InjectRepository(Rental)
    private readonly rentalsRepository: Repository<Rental>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Scooter)
    private readonly scootersRepository: Repository<Scooter>,
  ) {}

  async create(
    userId: number,
    createRentalDto: CreateRentalDto,
  ): Promise<Rental> {
    const user = await this.usersRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    const scooter = await this.scootersRepository.findOneBy({
      id: createRentalDto.scooterId,
    });
    if (!scooter) {
      throw new NotFoundException('Самокат не найден');
    }
    if (scooter.status !== ScooterStatus.AVAILABLE) {
      throw new BadRequestException('Самокат уже арендован');
    }

    const rental = await this.rentalsRepository.save(
      this.rentalsRepository.create({
        userId: user.id,
        scooterId: scooter.id,
        finishedAt: null,
      }),
    );
    scooter.status = ScooterStatus.RENTED;
    await this.scootersRepository.save(scooter);

    return rental;
  }

  findAll(): Promise<Rental[]> {
    return this.rentalsRepository.find({ order: { id: 'DESC' } });
  }

  async findOne(id: number): Promise<Rental> {
    const rental = await this.rentalsRepository.findOneBy({ id });
    if (!rental) {
      throw new NotFoundException('Аренда не найдена');
    }
    return rental;
  }

  async finish(id: number): Promise<Rental> {
    const rental = await this.findOne(id);
    if (rental.finishedAt) {
      throw new BadRequestException('Аренда уже завершена');
    }

    const scooter = await this.scootersRepository.findOneBy({
      id: rental.scooterId,
    });
    if (!scooter) {
      throw new NotFoundException('Самокат не найден');
    }

    rental.finishedAt = new Date();
    const finishedRental = await this.rentalsRepository.save(rental);
    scooter.status = ScooterStatus.AVAILABLE;
    await this.scootersRepository.save(scooter);

    return finishedRental;
  }
}
