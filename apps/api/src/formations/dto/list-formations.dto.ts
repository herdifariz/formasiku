import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsPositive, IsString, Max, MaxLength, Min } from 'class-validator';

export const SORT_FIELDS = ['positionName', 'quantity', 'maxIncome'] as const;
export const SORT_DIRECTIONS = ['asc', 'desc'] as const;

export type SortField = (typeof SORT_FIELDS)[number];
export type SortDirection = (typeof SORT_DIRECTIONS)[number];

function toNumberArray(value: unknown): number[] | undefined {
  const raw = Array.isArray(value) ? value : value === undefined || value === '' ? [] : [value];
  const values = raw
    .map((item) => (typeof item === 'string' || typeof item === 'number' ? Number(item) : Number.NaN))
    .filter((item) => Number.isInteger(item) && item > 0);
  return values.length > 0 ? values : undefined;
}

function toStringArray(value: unknown): string[] | undefined {
  const raw = Array.isArray(value) ? value : value === undefined || value === '' ? [] : [value];
  const values = raw
    .map((item) => (typeof item === 'string' || typeof item === 'number' ? String(item).trim().toUpperCase() : ''))
    .filter(Boolean);
  return values.length > 0 ? values : undefined;
}

export class ListFormationsDto {
  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsString()
  @MaxLength(200)
  positionName?: string;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsString()
  @MaxLength(200)
  educationName?: string;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsString()
  @MaxLength(200)
  placement?: string;

  @IsOptional()
  @Transform(({ value }) => toNumberArray(value))
  @IsInt({ each: true })
  @IsPositive({ each: true })
  agencyIds?: number[];

  @IsOptional()
  @Transform(({ value }) => toNumberArray(value))
  @IsInt({ each: true })
  @IsPositive({ each: true })
  agencyId?: number[];

  @IsOptional()
  @Transform(({ value }) => toStringArray(value))
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  formationTypes?: string[];

  @IsOptional()
  @Transform(({ value }) => toStringArray(value))
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  formationType?: string[];

  @IsOptional()
  @IsIn(SORT_FIELDS)
  sortBy?: SortField;

  @IsOptional()
  @IsIn(SORT_DIRECTIONS)
  sortDir?: SortDirection;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
