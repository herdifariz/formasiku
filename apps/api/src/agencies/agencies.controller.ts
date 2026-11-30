import { Controller, Get } from '@nestjs/common';
import { AgenciesService } from './agencies.service.js';

@Controller('agencies')
export class AgenciesController {
  constructor(private readonly service: AgenciesService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }
}
