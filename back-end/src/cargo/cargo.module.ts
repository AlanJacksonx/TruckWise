import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { CargoController } from './cargo.controller';
import { CargoService } from './cargo.service';

@Module({
  imports: [HttpModule],
  controllers: [CargoController],
  providers: [CargoService],
})
export class CargoModule {}
