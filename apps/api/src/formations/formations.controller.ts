import { Controller, Get, Param, Query } from '@nestjs/common';
import { ListFormationsDto } from './dto/list-formations.dto.js';
import { FormationsService } from './formations.service.js';

@Controller('formations')
export class FormationsController {
  constructor(private readonly service: FormationsService) {}

  @Get()
  list(@Query() dto: ListFormationsDto) {
    return this.service.list(dto);
  }

  @Get(':sourceId')
  detail(@Param('sourceId') sourceId: string) {
    return this.service.detail(sourceId);
  }
}
