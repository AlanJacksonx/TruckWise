import { Controller, Get, Post, Body, Put, Param } from '@nestjs/common';
import { AlertsService } from './alerts.service';

@Controller('api/alerts')
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Get()
  getAlerts() {
    return this.alertsService.getAlerts();
  }

  @Post()
  createAlert(@Body() data: { type: string; title: string; message: string; tripId?: string }) {
    return this.alertsService.createAlert(data);
  }

  @Put(':id/read')
  markAsRead(@Param('id') id: string) {
    return this.alertsService.markAsRead(id);
  }
}
