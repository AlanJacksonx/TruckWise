import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LocationsService {
  constructor(private readonly prisma: PrismaService) {}

  async getLatestLocations() {
    return this.prisma.location.findMany({
      orderBy: { timestamp: 'desc' },
      take: 50,
      include: {
        trip: {
          include: {
            driver: true,
            truck: true,
          },
        },
      },
    });
  }

  async getTripLocations(tripId: string) {
    return this.prisma.location.findMany({
      where: { tripId },
      orderBy: { timestamp: 'desc' },
      take: 50,
    });
  }

  async saveLocation(data: { latitude: number; longitude: number; tripId: string }) {
    return this.prisma.location.create({
      data: {
        latitude: Number(data.latitude),
        longitude: Number(data.longitude),
        tripId: data.tripId,
      },
    });
  }
}
