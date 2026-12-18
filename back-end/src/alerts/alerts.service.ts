import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AlertsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAlerts() {
    return this.prisma.alert.findMany({
      orderBy: { createdAt: 'desc' },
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

  async createAlert(data: { type: string; title: string; message: string; tripId?: string }) {
    return this.prisma.alert.create({
      data: {
        type: data.type,
        title: data.title,
        message: data.message,
        tripId: data.tripId,
      },
    });
  }

  async markAsRead(id: string) {
    return this.prisma.alert.update({
      where: { id },
      data: { isRead: true },
    });
  }
}
