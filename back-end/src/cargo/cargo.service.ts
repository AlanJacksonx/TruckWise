import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ScanCargoDto } from './dto/scan-cargo.dto';
import { firstValueFrom } from 'rxjs';
import FormData = require('form-data'); // <-- Apenas este import do FormData deve existir


@Injectable()

export class CargoService {

  private readonly aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000/predict';


  constructor(private readonly httpService: HttpService) {}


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


      console.log('Registro unificado salvo com sucesso:', trackingRecord);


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

} 