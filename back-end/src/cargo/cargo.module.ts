import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { CargoController } from './cargo.controller';
import { CargoService } from './cargo.service';

import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [HttpModule, PrismaModule],
  controllers: [CargoController],
  providers: [CargoService],
})
export class CargoModule {}
