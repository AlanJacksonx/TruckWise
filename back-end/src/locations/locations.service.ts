import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LocationsService {
  constructor(private readonly prisma: PrismaService) {}

  async saveLocation(data: { latitude: number, longitude: number, tripId: string }) {
    return this.prisma.location.create({
      data: {
        latitude: data.latitude,
        longitude: data.longitude,
        tripId: data.tripId
      }
    });
  }
}
