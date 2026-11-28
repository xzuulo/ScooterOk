import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Length, Min } from 'class-validator';

export class CreateScooterDto {
  @ApiProperty({ example: 'Ninebot Max G30' })
  @IsString()
  @Length(2, 100)
  model: string;

  @ApiProperty({ example: 5, description: 'Цена в рублях за минуту' })
  @IsInt()
  @Min(1)
  pricePerMinute: number;
}
