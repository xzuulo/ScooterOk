import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthUser } from '../auth/auth-user.interface.js';
import { CreateRentalDto } from './dto/create-rental.dto.js';
import { RentalsService } from './rentals.service.js';

@ApiTags('Аренды')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('rentals')
export class RentalsController {
  constructor(private readonly rentalsService: RentalsService) {}

  @Post()
  @ApiOperation({ summary: 'Начать аренду' })
  create(
    @Body() createRentalDto: CreateRentalDto,
    @Request() request: { user: AuthUser },
  ) {
    return this.rentalsService.create(request.user.id, createRentalDto);
  }

  @Get()
  @ApiOperation({ summary: 'Получить все аренды' })
  findAll() {
    return this.rentalsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить аренду по ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.rentalsService.findOne(id);
  }

  @Patch(':id/finish')
  @ApiOperation({ summary: 'Завершить аренду' })
  finish(@Param('id', ParseIntPipe) id: number) {
    return this.rentalsService.finish(id);
  }
}
