import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ScanCargoDto } from './dto/scan-cargo.dto';
import { firstValueFrom } from 'rxjs';
import FormData = require('form-data'); // <-- Apenas este import do FormData deve existir


import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CargoService {
  private readonly aiServiceUrl = process.env.AI_SERVICE_URL || 'http://10.48.8.4:8000/predict';

  constructor(
    private readonly httpService: HttpService,
    private readonly prisma: PrismaService
  ) {}


  async processCargoScan(file: Express.Multer.File, dto: ScanCargoDto) {

    try {

      const formData = new FormData();

      formData.append('file', file.buffer, {

        filename: file.originalname,

        contentType: file.mimetype,

      });


      const aiResponse = await firstValueFrom(

        this.httpService.post(this.aiServiceUrl, formData, {

          headers: formData.getHeaders(),

        }),

      );


      const aiData = aiResponse.data;


      const trackingRecord = {

        transactionId: Math.random().toString(36).substring(2, 11).toUpperCase(),

        vehicleLocation: {

          latitude: parseFloat(dto.latitude),

          longitude: parseFloat(dto.longitude),

        },

        cargoStatus: {

          hasCargo: aiData.hasCargo,

          occupancyPercentage: aiData.occupancyPercentage,

          confidence: aiData.confidence,

        },

        aiMetadata: {

          analyzedAt: aiData.timestamp,

        },

        backendTimestamp: new Date().toISOString(),

      };


      const hasCargoFinal = aiData.hasCargo !== undefined ? aiData.hasCargo : aiData.has_cargo;
      
      const savedCargo = await this.prisma.cargo.create({
        data: {
          transactionId: trackingRecord.transactionId,
          tripId: dto.tripId,
          hasCargo: hasCargoFinal,
          occupancyPercentage: trackingRecord.cargoStatus.occupancyPercentage || aiData.occupancy || 0,
          confidence: trackingRecord.cargoStatus.confidence || 0,
          latitude: trackingRecord.vehicleLocation.latitude,
          longitude: trackingRecord.vehicleLocation.longitude,
          analyzedAt: trackingRecord.aiMetadata.analyzedAt || new Date().toISOString(),
        }
      });

      // Lógica de Alertas de Roubo/Perda de Carga
      const trip = await this.prisma.trip.findUnique({ where: { id: dto.tripId } });
      if (trip && trip.status === 'IN_PROGRESS' && trip.packagesRemaining > 0 && !hasCargoFinal) {
        await this.prisma.alert.create({
          data: {
            type: 'danger',
            title: 'Carga Não Detectada',
            message: `Atenção! A viagem está em andamento e ainda restam ${trip.packagesRemaining} pacotes para entrega, mas a IA não identificou carga na caçamba. Verifique imediatamente por possível perda ou roubo.`,
            tripId: trip.id
          }
        });
        console.log(`[ALERTA CRÍTICO] Carga perdida detectada para a viagem ${trip.id}`);
      }

      console.log('Registro salvo no banco com sucesso:', savedCargo);

      // Atualiza o objeto de resposta para não quebrar o frontend
      trackingRecord.cargoStatus.hasCargo = hasCargoFinal;

      return {

        success: true,

        message: 'Dados de telemetria e carga integrados com sucesso.',

        record: trackingRecord,

      };


    } catch (error) {

      console.error('Erro ao integrar com o serviço de IA:', error.message);

     

      const status = error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR;

      const message = error.response?.data?.detail || 'Falha crítica na comunicação com o motor de IA.';

     

      throw new HttpException(
        { status: 'error', error: message },
        status,
      );
    }
  }

  async getCargoHistory(tripId: string) {
    return this.prisma.cargo.findMany({
      where: { tripId },
      orderBy: { createdAt: 'desc' }
    });
  }
} 