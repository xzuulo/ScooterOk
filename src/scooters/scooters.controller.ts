import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role } from '../users/role.enum.js';
import { CreateScooterDto } from './dto/create-scooter.dto.js';
import { UpdateScooterDto } from './dto/update-scooter.dto.js';
import { ScootersService } from './scooters.service.js';

@ApiTags('Самокаты')
@Controller('scooters')
export class ScootersController {
  constructor(private readonly scootersService: ScootersService) {}

  @Post()
  @Roles(Role.ADMIN)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Добавить самокат (администратор)' })
  create(@Body() createScooterDto: CreateScooterDto) {
    return this.scootersService.create(createScooterDto);
  }

  @Get()
  @ApiOperation({ summary: 'Получить все самокаты' })
  findAll() {
    return this.scootersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить самокат по ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.scootersService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Обновить самокат (администратор)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateScooterDto: UpdateScooterDto,
  ) {
    return this.scootersService.update(id, updateScooterDto);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles(Role.ADMIN)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Удалить самокат (администратор)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.scootersService.remove(id);
  }
}
