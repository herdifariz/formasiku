import { Module } from '@nestjs/common';
import { AgenciesModule } from './agencies/agencies.module';
import { AppController } from './app.controller';
import { DashboardModule } from './dashboard/dashboard.module';
import { FormationsModule } from './formations/formations.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [PrismaModule, DashboardModule, AgenciesModule, FormationsModule],
  controllers: [AppController],
})
export class AppModule {}
