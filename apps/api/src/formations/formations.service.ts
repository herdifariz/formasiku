import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { ListFormationsDto, SortDirection, SortField } from './dto/list-formations.dto.js';

interface RequirementItem {
  id: string | null;
  nama: string;
  mandatory: number | null;
}

@Injectable()
export class FormationsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(dto: ListFormationsDto) {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 20;

    const where: Prisma.FormationWhereInput = {};

    const positionName = dto.positionName?.trim();
    if (positionName) {
      where.positionName = { contains: positionName, mode: 'insensitive' };
    }

    const educationName = dto.educationName?.trim();
    if (educationName) {
      where.educationName = { contains: educationName, mode: 'insensitive' };
    }

    const placement = dto.placement?.trim();
    if (placement) {
      where.placement = { contains: placement, mode: 'insensitive' };
    }

    const agencyIds = dto.agencyIds ?? dto.agencyId;
    if (agencyIds?.length) {
      where.agencyId = { in: agencyIds };
    }

    const formationTypes = dto.formationTypes ?? dto.formationType;
    if (formationTypes?.length) {
      where.formationType = { in: formationTypes.map((value) => value.trim().toUpperCase()) };
    }

    const sortBy: SortField = dto.sortBy ?? 'positionName';
    const sortDir: SortDirection = dto.sortDir ?? 'asc';
    const orderBy: Prisma.FormationOrderByWithRelationInput[] =
      sortBy === 'quantity'
        ? [{ quantity: sortDir }, { sourceId: 'asc' }]
        : sortBy === 'maxIncome'
          ? [{ maxIncome: sortDir }, { sourceId: 'asc' }]
          : [{ positionName: sortDir }, { sourceId: 'asc' }];

    const [data, total] = await Promise.all([
      this.prisma.formation.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        select: {
          sourceId: true,
          positionCode: true,
          positionName: true,
          formationType: true,
          educationName: true,
          placement: true,
          quantity: true,
          agency: { select: { id: true, name: true } },
        },
      }),
      this.prisma.formation.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async detail(sourceId: string) {
    const formation = await this.prisma.formation.findUnique({
      where: { sourceId },
      include: { agency: { select: { id: true, name: true } } },
    });

    if (!formation) {
      throw new NotFoundException(`Formasi dengan source_id ${sourceId} tidak ditemukan`);
    }

    return {
      sourceId: formation.sourceId,
      agency: formation.agency,
      procurementType: formation.procurementType,
      formationType: formation.formationType,
      positionCode: formation.positionCode,
      positionName: formation.positionName,
      educationGroup: formation.educationGroup,
      educationName: formation.educationName,
      placement: formation.placement,
      quantity: formation.quantity,
      minAge: formation.minAge,
      maxAge: formation.maxAge,
      minIncome: formation.minIncome,
      maxIncome: formation.maxIncome,
      jobDescription: formation.jobDescription,
      isDisability: formation.isDisability,
      needStr: formation.needStr,
      requirements: toRequirements(formation.requirements),
    };
  }
}

function toRequirements(value: Prisma.JsonValue | null): RequirementItem[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) return [];

    const record = item as Record<string, unknown>;

    return [{
      id: typeof record.id === 'string' ? record.id : null,
      nama: typeof record.nama === 'string' ? record.nama : '',
      mandatory: typeof record.mandatory === 'number' ? record.mandatory : null,
    }];
  });
}
