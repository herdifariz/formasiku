import { Prisma } from '@prisma/client';
import type { SourceRecord } from './validate.js';

type JsonInput = Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput;

export interface NormalizedFormation {
  agencyName: string;
  sourceId: string;
  procurementType: string;
  formationType: string;
  positionCode: string | null;
  positionName: string;
  educationGroup: string | null;
  educationName: string | null;
  placement: string | null;
  quantity: number | null;
  minAge: number | null;
  maxAge: number | null;
  minIncome: number | null;
  maxIncome: number | null;
  jobDescription: string | null;
  isDisability: boolean;
  needStr: JsonInput;
  requirements: JsonInput;
  rawData: JsonInput;
}

function toText(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

function requiredText(value: unknown): string {
  return toText(value) ?? '';
}

function toInt(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.trunc(value);
  }

  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return Math.trunc(parsed);
    }
  }

  return null;
}

function toBool(value: unknown): boolean {
  if (value === true || value === 1) return true;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return normalized === '1' || normalized === 'true';
  }
  return false;
}

function toJson(value: unknown): JsonInput {
  if (value === null || value === undefined) return Prisma.DbNull;
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

export function normalizeRecord(record: SourceRecord): NormalizedFormation {
  return {
    agencyName: requiredText(record.instansi),
    sourceId: requiredText(record.id),
    procurementType: requiredText(record.jenis_pengadaan),
    formationType: requiredText(record.jenis_formasi),
    positionCode: toText(record.jabatan_kode),
    positionName: requiredText(record.nama_jabatan),
    educationGroup: toText(record.group_pendidikan),
    educationName: toText(record.nama_pendidikan),
    placement: toText(record.lokasi_formasi),
    quantity: toInt(record.jumlah),
    minAge: toInt(record.usia_min),
    maxAge: toInt(record.usia_max),
    minIncome: toInt(record.penghasilan_min),
    maxIncome: toInt(record.penghasilan_max),
    jobDescription: toText(record.jobdesc),
    isDisability: toBool(record.is_disabilitas),
    needStr: toJson(record.is_butuh_str),
    requirements: toJson(record.persyaratan),
    rawData: toJson(record),
  };
}
