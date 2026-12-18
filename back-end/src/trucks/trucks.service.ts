import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TrucksService {
  constructor(private readonly prisma: PrismaService) {}

  async getAllTrucks() {
    return this.prisma.truck.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: true,
        camera: true,
        trips: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            driver: true,
            cargos: { orderBy: { createdAt: 'desc' }, take: 2 },
            locations: { orderBy: { timestamp: 'desc' }, take: 3 },
          },
        },
      },
    });
  }

  async createTruck(data: any) {
    return this.prisma.truck.create({
      data,
      include: { user: true, camera: true },
    });
  }
}
