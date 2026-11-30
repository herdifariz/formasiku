import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { FormationsController } from './formations.controller';
import { FormationsService } from './formations.service';

@Module({
  imports: [PrismaModule],
  controllers: [FormationsController],
  providers: [FormationsService],
})
export class FormationsModule {}
