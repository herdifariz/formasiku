export interface ImportReport {
  total: number;
  created: number;
  updated: number;
  skipped: number;
  failed: number;
  reasons: string[];
}

export function createImportReport(total: number): ImportReport {
  return {
    total,
    created: 0,
    updated: 0,
    skipped: 0,
    failed: 0,
    reasons: [],
  };
}

export function addReason(report: ImportReport, reason: string): void {
  report.reasons.push(reason);
}

export function printReport(report: ImportReport): void {
  console.log('Ringkasan import:');
  console.log(`  total      : ${report.total}`);
  console.log(`  dibuat     : ${report.created}`);
  console.log(`  diperbarui : ${report.updated}`);
  console.log(`  dilewati   : ${report.skipped}`);
  console.log(`  gagal      : ${report.failed}`);

  if (report.reasons.length === 0) return;

  console.log('Alasan (maksimal 20 ditampilkan):');
  for (const reason of report.reasons.slice(0, 20)) {
    console.log(`  - ${reason}`);
  }

  if (report.reasons.length > 20) {
    console.log(`  ... dan ${report.reasons.length - 20} alasan lainnya`);
  }
}
