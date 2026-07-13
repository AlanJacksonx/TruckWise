import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TrucksModule } from './trucks/trucks.module';
import { LoadsModule } from './loads/loads.module';
import { TripsModule } from './trips/trips.module';
import { LocationsModule } from './locations/locations.module';
import { ImagesModule } from './images/images.module';
import { CargoModule } from './cargo/cargo.module';
import { AlertsModule } from './alerts/alerts.module';

import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [AuthModule, UsersModule, TrucksModule, LoadsModule, TripsModule, LocationsModule, ImagesModule, CargoModule, PrismaModule, AlertsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
