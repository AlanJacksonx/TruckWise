import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TripsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAllTrips() {
    return this.prisma.trip.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        driver: true,
        truck: true,
        locations: {
          orderBy: { timestamp: 'desc' },
          take: 5,
        },
        cargos: {
          orderBy: { createdAt: 'desc' },
          take: 3,
        },
      },
    });
  }

  async createTrip(data: any) {
    return this.prisma.trip.create({
      data,
      include: {
        driver: true,
        truck: true,
      },
    });
  }

  async updateTripStatus(id: string, status: string) {
    const updateData: any = { status };
    if (status === 'IN_PROGRESS') updateData.startedAt = new Date();
    if (status === 'COMPLETED') updateData.completedAt = new Date();

    return this.prisma.trip.update({
      where: { id },
      data: updateData,
      include: {
        driver: true,
        truck: true,
      },
    });
  }
}
