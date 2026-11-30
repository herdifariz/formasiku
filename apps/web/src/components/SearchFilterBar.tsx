import type { Agency } from '../lib/api';

export interface FilterState {
  q: string;
  positionName: string;
  educationName: string;
  placement: string;
  agencyId: string;
  formationType: string;
  minIncome: string;
  maxIncome: string;
  sortBy: 'positionName' | 'quantity';
  sortDir: 'asc' | 'desc';
}

interface SearchFilterBarProps {
  value: FilterState;
  agencies: Agency[];
  onChange: (patch: Partial<FilterState>) => void;
  onReset: () => void;
  incomeError?: string | null;
}

const FORMATION_TYPES = [
  'UMUM',
  'PENYANDANG DISABILITAS',
  'LULUSAN TERBAIK',
  'PUTRA/PUTRI PAPUA',
];

export function SearchFilterBar({ value, agencies, onChange, onReset, incomeError }: SearchFilterBarProps) {
  return (
    <section className="filter-panel" aria-label="Pencarian dan filter formasi">
      <div className="field field--search">
        <label htmlFor="filter-q">Kata kunci</label>
        <input
          id="filter-q"
          type="search"
          placeholder="Jabatan, pendidikan, atau lokasi"
          value={value.q}
          onChange={(event) => onChange({ q: event.target.value })}
        />
      </div>

      <div className="field">
        <label htmlFor="filter-position-name">Kata kunci jabatan</label>
        <input
          id="filter-position-name"
          type="search"
          placeholder="Mis. Analis"
          value={value.positionName}
          onChange={(event) => onChange({ positionName: event.target.value })}
        />
      </div>

      <div className="field">
        <label htmlFor="filter-education-name">Kata kunci pendidikan</label>
        <input
          id="filter-education-name"
          type="search"
          placeholder="Mis. Informatika"
          value={value.educationName}
          onChange={(event) => onChange({ educationName: event.target.value })}
        />
      </div>

      <div className="field">
        <label htmlFor="filter-placement">Kata kunci lokasi</label>
        <input
          id="filter-placement"
          type="search"
          placeholder="Mis. Yogyakarta"
          value={value.placement}
          onChange={(event) => onChange({ placement: event.target.value })}
        />
      </div>

      <div className="field">
        <label htmlFor="filter-agency">Instansi</label>
        <select
          id="filter-agency"
          value={value.agencyId}
          onChange={(event) => onChange({ agencyId: event.target.value })}
        >
          <option value="">Semua instansi</option>
          {agencies.map((agency) => (
            <option key={agency.id} value={agency.id}>
              {agency.name}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="filter-type">Jenis formasi</label>
        <select
          id="filter-type"
          value={value.formationType}
          onChange={(event) => onChange({ formationType: event.target.value })}
        >
          <option value="">Semua jenis</option>
          {FORMATION_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="filter-min-income">Penghasilan minimum</label>
        <input
          id="filter-min-income"
          type="number"
          min={0}
          inputMode="numeric"
          placeholder="Mis. 6000000"
          value={value.minIncome}
          aria-invalid={Boolean(incomeError)}
          aria-describedby={incomeError ? 'filter-income-error' : undefined}
          onChange={(event) => onChange({ minIncome: event.target.value })}
        />
      </div>

      <div className="field">
        <label htmlFor="filter-max-income">Penghasilan maksimum</label>
        <input
          id="filter-max-income"
          type="number"
          min={0}
          inputMode="numeric"
          placeholder="Mis. 8000000"
          value={value.maxIncome}
          aria-invalid={Boolean(incomeError)}
          aria-describedby={incomeError ? 'filter-income-error' : undefined}
          onChange={(event) => onChange({ maxIncome: event.target.value })}
        />
      </div>

      {incomeError ? (
        <p className="field-error field-error--wide" id="filter-income-error" role="alert">
          {incomeError}
        </p>
      ) : null}

      <div className="field">
        <label htmlFor="filter-sort-by">Urutkan</label>
        <select
          id="filter-sort-by"
          value={value.sortBy}
          onChange={(event) => onChange({ sortBy: event.target.value as FilterState['sortBy'] })}
        >
          <option value="positionName">Jabatan</option>
          <option value="quantity">Jumlah kebutuhan</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="filter-sort-dir">Arah urutan</label>
        <select
          id="filter-sort-dir"
          value={value.sortDir}
          onChange={(event) => onChange({ sortDir: event.target.value as FilterState['sortDir'] })}
        >
          <option value="asc">Menaik</option>
          <option value="desc">Menurun</option>
        </select>
      </div>

      <div className="filter-panel__actions">
        <button className="button button--ghost" type="button" onClick={onReset}>
          Reset filter
        </button>
      </div>
    </section>
  );
}
