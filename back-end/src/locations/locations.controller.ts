import { Controller, Post, Body } from '@nestjs/common';
import { LocationsService } from './locations.service';

@Controller('api/locations')
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  @Post()
  saveLocation(@Body() data: any) {
    return this.locationsService.saveLocation(data);
  }
}
