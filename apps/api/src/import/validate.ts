const EXPECTED_EVENT_NAME = 'Seleksi CASN Nasional 2026';
const EXPECTED_EVENT_ID = '01a1f6d0-b9de-7098-8ffc-ea929f5ad285';
const REQUIRED_STRINGS = [
  'id',
  'instansi',
  'jenis_pengadaan',
  'jenis_formasi',
  'nama_jabatan',
] as const;

export interface SourceRecord {
  id?: unknown;
  event_id?: unknown;
  nama_event?: unknown;
  instansi?: unknown;
  jenis_pengadaan?: unknown;
  jenis_formasi?: unknown;
  jabatan_kode?: unknown;
  nama_jabatan?: unknown;
  group_pendidikan?: unknown;
  nama_pendidikan?: unknown;
  lokasi_formasi?: unknown;
  is_disabilitas?: unknown;
  jumlah?: unknown;
  usia_min?: unknown;
  usia_max?: unknown;
  penghasilan_min?: unknown;
  penghasilan_max?: unknown;
  jobdesc?: unknown;
  is_butuh_str?: unknown;
  persyaratan?: unknown;
  [key: string]: unknown;
}

export type ValidationResult =
  | { ok: true; record: SourceRecord }
  | { ok: false; reason: string };

function isRecord(value: unknown): value is SourceRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validateRecord(value: unknown, line: number): ValidationResult {
  if (!isRecord(value)) {
    return { ok: false, reason: `baris ${line}: bukan objek` };
  }

  for (const key of REQUIRED_STRINGS) {
    const field = value[key];
    if (typeof field !== 'string' || field.trim() === '') {
      return { ok: false, reason: `baris ${line}: ${key} kosong atau bukan string` };
    }
  }

  if (value.event_id !== EXPECTED_EVENT_ID) {
    return { ok: false, reason: `baris ${line}: event_id bukan Seleksi CASN Nasional 2026` };
  }

  if (value.nama_event !== EXPECTED_EVENT_NAME) {
    return { ok: false, reason: `baris ${line}: nama_event bukan Seleksi CASN Nasional 2026` };
  }

  if (value.jenis_pengadaan !== 'CPNS') {
    return { ok: false, reason: `baris ${line}: jenis_pengadaan bukan CPNS` };
  }

  return { ok: true, record: value };
}
