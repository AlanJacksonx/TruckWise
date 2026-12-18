import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { LocationsService } from './locations.service';

@Controller('api/locations')
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  @Get()
  getLatestLocations() {
    return this.locationsService.getLatestLocations();
  }

  @Get(':tripId')
  getTripLocations(@Param('tripId') tripId: string) {
    return this.locationsService.getTripLocations(tripId);
  }

  @Post()
  saveLocation(@Body() data: any) {
    return this.locationsService.saveLocation(data);
  }
}
