import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TripsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAllTrips() {
    return this.prisma.trip.findMany({
      include: {
        driver: true,
        truck: true
      }
    });
  }

  async createTrip(data: any) {
    return this.prisma.trip.create({ data });
  }

  async updateTripStatus(id: string, status: any) {
    const trip = await this.prisma.trip.findUnique({ where: { id } });
    const updateData: any = { status };
    if (status === 'IN_PROGRESS') updateData.startedAt = new Date();
    if (status === 'COMPLETED') updateData.completedAt = new Date();
    
    return this.prisma.trip.update({
      where: { id },
      data: updateData
    });
  }
}
