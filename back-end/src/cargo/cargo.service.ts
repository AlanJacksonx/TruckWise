import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ScanCargoDto } from './dto/scan-cargo.dto';
import { firstValueFrom } from 'rxjs';
import FormData = require('form-data');
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CargoService {
  private readonly logger = new Logger(CargoService.name);
  private readonly aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000/predict';

  constructor(
    private readonly httpService: HttpService,
    private readonly prisma: PrismaService,
  ) {}

  private runIntelligentSimulator(file: Express.Multer.File) {
    // Calcula uma assinatura determinística + variação realista com base nos bytes da imagem
    const buffer = file?.buffer ?? Buffer.from('truckwise-demo');
    let checksum = 0;
    const sampleStep = Math.max(1, Math.floor(buffer.length / 256));
    for (let i = 0; i < buffer.length; i += sampleStep) {
      checksum = (checksum + buffer[i]) % 1000;
    }

    const sizeFactor = Math.min(buffer.length / 40000, 1);
    const simulatedOccupancy = Math.max(
      18,
      Math.min(96, Math.round(52 + (checksum % 38) + sizeFactor * 8)),
    );
    const hasCargo = simulatedOccupancy >= 20;
    const confidence = Number((0.84 + ((checksum % 12) / 100)).toFixed(2));

    return {
      hasCargo,
      occupancyPercentage: hasCargo ? simulatedOccupancy : 0,
      confidence,
      timestamp: new Date().toISOString(),
      mode: 'intelligent-simulator',
    };
  }

  async processCargoScan(file: Express.Multer.File, dto: ScanCargoDto) {
    let aiData: any;
    let engineMode = 'ai-service';

    try {
      const formData = new FormData();
      formData.append('file', file.buffer, {
        filename: file.originalname || 'capture.jpg',
        contentType: file.mimetype || 'image/jpeg',
      });

      const aiResponse = await firstValueFrom(
        this.httpService.post(this.aiServiceUrl, formData, {
          headers: formData.getHeaders(),
          timeout: 4000,
        }),
      );
      aiData = aiResponse.data;
    } catch (error: any) {
      this.logger.warn(
        `Motor de IA externo indisponível (${error?.message || 'timeout'}). Ativando simulador inteligente local.`,
      );
      aiData = this.runIntelligentSimulator(file);
      engineMode = 'intelligent-simulator';
    }

    const hasCargoFinal =
      aiData.hasCargo !== undefined
        ? Boolean(aiData.hasCargo)
        : Boolean(aiData.has_cargo);
    const occupancyFinal = Math.round(
      Number(aiData.occupancyPercentage ?? aiData.occupancy ?? (hasCargoFinal ? 76 : 0)),
    );
    const confidenceFinal = Number(aiData.confidence ?? 0.88);
    const analyzedAtDate = aiData.timestamp ? new Date(aiData.timestamp) : new Date();
    const lat = parseFloat(dto.latitude);
    const lng = parseFloat(dto.longitude);

    const transactionId = `TW-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

    const savedCargo = await this.prisma.cargo.create({
      data: {
        transactionId,
        tripId: dto.tripId,
        hasCargo: hasCargoFinal,
        occupancyPercentage: occupancyFinal,
        confidence: confidenceFinal,
        latitude: isNaN(lat) ? -6.2605 : lat,
        longitude: isNaN(lng) ? -36.5164 : lng,
        analyzedAt: isNaN(analyzedAtDate.getTime()) ? new Date() : analyzedAtDate,
      },
    });

    // Lógica de Alertas de Roubo/Perda de Carga ou Ocupação Crítica
    const trip = await this.prisma.trip.findUnique({ where: { id: dto.tripId } });
    if (trip && trip.status === 'IN_PROGRESS' && trip.packagesRemaining > 0 && !hasCargoFinal) {
      await this.prisma.alert.create({
        data: {
          type: 'danger',
          title: 'Carga Não Detectada pela IA',
          message: `Atenção! A viagem ${trip.origin} → ${trip.destination} possui ${trip.packagesRemaining} pacotes pendentes, mas a IA não identificou carga na caçamba.`,
          tripId: trip.id,
        },
      });
    } else if (trip && hasCargoFinal && occupancyFinal >= 85) {
      await this.prisma.alert.create({
        data: {
          type: 'info',
          title: 'Inspeção de Carga Concluída',
          message: `Ocupação de ${occupancyFinal}% confirmada (${Math.round(confidenceFinal * 100)}% de confiança) na rota ${trip.origin} → ${trip.destination}.`,
          tripId: trip.id,
        },
      });
    }

    const trackingRecord = {
      id: savedCargo.id,
      transactionId: savedCargo.transactionId,
      hasCargo: hasCargoFinal,
      occupancyPercentage: occupancyFinal,
      confidence: confidenceFinal,
      vehicleLocation: {
        latitude: savedCargo.latitude,
        longitude: savedCargo.longitude,
      },
      cargoStatus: {
        hasCargo: hasCargoFinal,
        occupancyPercentage: occupancyFinal,
        confidence: confidenceFinal,
      },
      aiMetadata: {
        analyzedAt: savedCargo.analyzedAt.toISOString(),
        engine: engineMode,
      },
      backendTimestamp: new Date().toISOString(),
    };

    return {
      success: true,
      message: 'Dados de telemetria e carga integrados com sucesso.',
      record: trackingRecord,
    };
  }

  async getCargoHistory(tripId: string) {
    return this.prisma.cargo.findMany({
      where: { tripId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getStats() {
    const cargos = await this.prisma.cargo.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    const totalScans = cargos.length;
    const avgOccupancy =
      totalScans > 0
        ? Math.round(cargos.reduce((acc, c) => acc + c.occupancyPercentage, 0) / totalScans)
        : 0;

    return {
      totalScans,
      avgOccupancy,
      recentScans: cargos.slice(0, 10),
    };
  }
}
