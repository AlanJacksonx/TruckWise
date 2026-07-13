import { Controller, Get, Post, Put, Body, Param } from '@nestjs/common';
import { TripsService } from './trips.service';

@Controller('api/trips')
export class TripsController {
  constructor(private readonly tripsService: TripsService) { }

  @Get()
  getAllTrips() {
    return this.tripsService.getAllTrips();
  }

  @Post()
  createTrip(@Body() data: any) {
    return this.tripsService.createTrip(data);
  }

  @Put(':id/status')
  updateTripStatus(@Param('id') id: string, @Body() body: { status: any }) {
    return this.tripsService.updateTripStatus(id, body.status);
  }
}
