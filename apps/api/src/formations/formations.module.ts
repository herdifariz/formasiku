import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { FormationsController } from './formations.controller.js';
import { FormationsService } from './formations.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [FormationsController],
  providers: [FormationsService],
})
export class FormationsModule {}
