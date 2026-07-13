import { Controller, Get, Post, Body } from '@nestjs/common';
import { TrucksService } from './trucks.service';

@Controller('api/trucks')
export class TrucksController {
  constructor(private readonly trucksService: TrucksService) {}

  @Get()
  getAllTrucks() {
    return this.trucksService.getAllTrucks();
  }

  @Post()
  createTruck(@Body() data: any) {
    return this.trucksService.createTruck(data);
  }
}
