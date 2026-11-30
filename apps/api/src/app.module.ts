import { Module } from '@nestjs/common';
import { AgenciesModule } from './agencies/agencies.module.js';
import { AppController } from './app.controller.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { FormationsModule } from './formations/formations.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [PrismaModule, DashboardModule, AgenciesModule, FormationsModule],
  controllers: [AppController],
})
export class AppModule {}
