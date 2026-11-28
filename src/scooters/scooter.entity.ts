import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum ScooterStatus {
  AVAILABLE = 'available',
  RENTED = 'rented',
}

@Entity('scooters')
export class Scooter {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  model: string;

  @Column({ name: 'price_per_minute', type: 'int' })
  pricePerMinute: number;

  @Column({
    type: 'varchar',
    length: 20,
    default: ScooterStatus.AVAILABLE,
  })
  status: ScooterStatus;
}
