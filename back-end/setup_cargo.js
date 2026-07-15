const fs = require('fs');
const path = require('path');

const files = {
  'src/cargo/dto/scan-cargo.dto.ts': `import { IsNumberString, IsNotEmpty } from 'class-validator';

export class ScanCargoDto {
  @IsNumberString({}, { message: 'A latitude deve ser uma coordenada válida.' })
  @IsNotEmpty({ message: 'A latitude é obrigatória.' })
  latitude: string;

  @IsNumberString({}, { message: 'A longitude deve ser uma coordenada válida.' })
  @IsNotEmpty({ message: 'A longitude é obrigatória.' })
  longitude: string;
}
`,

  'src/cargo/cargo.controller.ts': `import { Controller, Post, UseInterceptors, UploadedFile, Body, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CargoService } from './cargo.service';
import { ScanCargoDto } from './dto/scan-cargo.dto';

@Controller('api/cargo')
export class CargoController {
  constructor(private readonly cargoService: CargoService) {}

  @Post('scan')
  @UseInterceptors(FileInterceptor('file'))
  async scanCargo(
    @UploadedFile() file: Express.Multer.File,
    @Body() scanCargoDto: ScanCargoDto,
  ) {
    if (!file) {
      throw new BadRequestException('O arquivo de imagem da câmera é obrigatório.');
    }
    return this.cargoService.processCargoScan(file, scanCargoDto);
  }
}
`,

  'src/cargo/cargo.service.ts': `import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ScanCargoDto } from './dto/scan-cargo.dto';
import { firstValueFrom } from 'rxjs';
import * as FormData from 'form-data';

@Injectable()
export class CargoService {
  private readonly aiServiceUrl = 'http://10.48.8.4:8000/predict';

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
`,

  'src/cargo/cargo.module.ts': `import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { CargoController } from './cargo.controller';
import { CargoService } from './cargo.service';

@Module({
  imports: [HttpModule],
  controllers: [CargoController],
  providers: [CargoService],
})
export class CargoModule {}
`
};

console.log('Iniciando a criação do módulo Cargo no NestJS...\n');

for (const [filePath, content] of Object.entries(files)) {
  const fullPath = path.join(__dirname, filePath);
  const dir = path.dirname(fullPath);

  // Cria as pastas se não existirem
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // Cria e preenche o arquivo
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log(`✔️ Criado: ${filePath}`);
}

console.log('\n🚀 Estrutura criada com sucesso!');
console.log('Lembre-se de rodar os comandos de instalação e importar o CargoModule no AppModule.');