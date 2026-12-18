import { Controller, Post, Get, Param, UseInterceptors, UploadedFile, Body, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CargoService } from './cargo.service';
import { ScanCargoDto } from './dto/scan-cargo.dto';

@Controller('api/cargo')
export class CargoController {
  constructor(private readonly cargoService: CargoService) {}

  @Get('stats')
  async getStats() {
    return this.cargoService.getStats();
  }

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

  @Get(':tripId')
  async getCargoHistory(@Param('tripId') tripId: string) {
    return this.cargoService.getCargoHistory(tripId);
  }
}
