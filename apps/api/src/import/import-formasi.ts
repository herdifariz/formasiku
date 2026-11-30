import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';
import { normalizeRecord, type NormalizedFormation } from './normalize.js';
import { addReason, createImportReport, printReport, type ImportReport } from './report.js';
import { validateRecord } from './validate.js';

const BATCH_SIZE = 250;
const CURRENT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_FILE = path.resolve(CURRENT_DIR, '../../../../data/formasi-cpns.json');

function resolveInputFile(): string {
  const arg = process.argv[2];
  return arg ? path.resolve(process.cwd(), arg) : DEFAULT_FILE;
}

async function readRows(file: string): Promise<unknown[]> {
  const content = await readFile(file, 'utf8');
  const parsed: unknown = JSON.parse(content);

  if (!Array.isArray(parsed)) {
    throw new Error('File JSON harus berupa array');
  }

  return parsed;
}

async function processBatch(
  prisma: PrismaClient,
  batch: NormalizedFormation[],
  report: ImportReport,
): Promise<void> {
  const sourceIds = batch.map((item) => item.sourceId);
  const existing = await prisma.formation.findMany({
    where: { sourceId: { in: sourceIds } },
    select: { sourceId: true },
  });
  const existingIds = new Set(existing.map((row) => row.sourceId));
  const agencyNames = Array.from(new Set(batch.map((item) => item.agencyName)));

  let created = 0;
  let updated = 0;

  await prisma.$transaction(async (tx) => {
    const agencyIds = new Map<string, number>();

    for (const name of agencyNames) {
      const agency = await tx.agency.upsert({
        where: { name },
        update: {},
        create: { name },
        select: { id: true },
      });
      agencyIds.set(name, agency.id);
    }

    for (const item of batch) {
      const { agencyName, ...data } = item;
      const payload = { ...data, agencyId: agencyIds.get(agencyName)! };

      await tx.formation.upsert({
        where: { sourceId: item.sourceId },
        update: payload,
        create: payload,
      });

      if (existingIds.has(item.sourceId)) {
        updated += 1;
      } else {
        created += 1;
      }
    }
  }, { maxWait: 10_000, timeout: 120_000 });

  report.created += created;
  report.updated += updated;
}

let report: ImportReport | undefined;

async function main(): Promise<void> {
  const file = resolveInputFile();
  const rows = await readRows(file);
  report = createImportReport(rows.length);

  const seenIds = new Set<string>();
  let batch: NormalizedFormation[] = [];

  const prisma = new PrismaClient();

  try {
    for (let index = 0; index < rows.length; index += 1) {
      const line = index + 1;
      const result = validateRecord(rows[index], line);

      if (!result.ok) {
        report.failed += 1;
        addReason(report, result.reason);
        continue;
      }

      const sourceId = result.record.id as string;

      if (seenIds.has(sourceId)) {
        report.skipped += 1;
        addReason(report, `baris ${line}: source_id duplikat ${sourceId}`);
        continue;
      }

      seenIds.add(sourceId);
      batch.push(normalizeRecord(result.record));

      if (batch.length >= BATCH_SIZE) {
        await processBatch(prisma, batch, report);
        batch = [];
      }
    }

    if (batch.length > 0) {
      await processBatch(prisma, batch, report);
    }
  } finally {
    await prisma.$disconnect();
  }

  printReport(report);
}

main().catch((error: unknown) => {
  console.error('Import gagal:', error instanceof Error ? error.message : String(error));
  if (report) printReport(report);
  process.exit(1);
});
