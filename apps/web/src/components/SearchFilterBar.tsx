export type SortPreset = "name_asc" | "quantity_desc" | "salary_desc";

export interface FilterState {
  positionName: string;
  educationName: string;
  placement: string;
  agencyIds: number[];
  formationTypes: string[];
  sort: SortPreset;
}

interface SearchFilterBarProps {
  value: FilterState;
  onChange: (patch: Partial<FilterState>) => void;
}

export function SearchFilterBar({ value, onChange }: SearchFilterBarProps) {
  return (
    <section className="filter-panel" aria-label="Pencarian formasi">
      <div className="field">
        {/* <label htmlFor="filter-position-name">Jabatan</label> */}
        <input
          id="filter-position-name"
          type="search"
          placeholder="Cari jabatan..."
          value={value.positionName}
          onChange={(event) => onChange({ positionName: event.target.value })}
        />
      </div>

      <div className="field">
        {/* <label htmlFor="filter-education-name">Pendidikan</label> */}
        <input
          id="filter-education-name"
          type="search"
          placeholder="Cari pendidikan..."
          value={value.educationName}
          onChange={(event) => onChange({ educationName: event.target.value })}
        />
      </div>

      <div className="field">
        {/* <label htmlFor="filter-placement">Lokasi</label> */}
        <input
          id="filter-placement"
          type="search"
          placeholder="Cari lokasi..."
          value={value.placement}
          onChange={(event) => onChange({ placement: event.target.value })}
        />
      </div>
    </section>
  );
}
