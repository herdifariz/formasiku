import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async summary() {
    const [totalFormations, quantity, totalAgencies, latest] = await Promise.all([
      this.prisma.formation.count(),
      this.prisma.formation.aggregate({ _sum: { quantity: true } }),
      this.prisma.agency.count(),
      this.prisma.formation.aggregate({ _max: { updatedAt: true } }),
    ]);

    return {
      totalFormations,
      totalQuantity: quantity._sum.quantity ?? 0,
      totalAgencies,
      lastUpdatedAt: latest._max.updatedAt?.toISOString() ?? null,
    };
  }
}
