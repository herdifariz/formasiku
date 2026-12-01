import type { Agency } from "../lib/api";
import type { FilterState, SortPreset } from "./SearchFilterBar";

const FORMATION_TYPES = [
  "UMUM",
  "PENYANDANG DISABILITAS",
  "LULUSAN TERBAIK",
  "PUTRA/PUTRI PAPUA",
];

interface FilterSidebarProps {
  value: FilterState;
  agencies: Agency[];
  onChange: (patch: Partial<FilterState>) => void;
  onReset: () => void;
  open: boolean;
  onToggle: () => void;
}

function toggleValue<T>(values: T[], item: T): T[] {
  return values.includes(item)
    ? values.filter((value) => value !== item)
    : [...values, item];
}

export function FilterSidebar({
  value,
  agencies,
  onChange,
  onReset,
  open,
  onToggle,
}: FilterSidebarProps) {
  return (
    <aside
      id="filter-sidebar"
      className={`filter-sidebar${open ? " filter-sidebar--open" : ""}`}
      aria-label="Filter lanjutan"
    >
      <div className="filter-sidebar__header">
        <button
          className="button button--ghost filter-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="filter-sidebar-body"
          onClick={onToggle}
        >
          Filter
        </button>
      </div>

      <div id="filter-sidebar-body" className="filter-sidebar__body">
        <section className="filter-sidebar__section">
          <fieldset>
            <legend>Instansi</legend>
            <div className="checkbox-list">
              {agencies.map((agency) => (
                <label className="checkbox-item" key={agency.id}>
                  <input
                    type="checkbox"
                    checked={value.agencyIds.includes(agency.id)}
                    onChange={() =>
                      onChange({
                        agencyIds: toggleValue(value.agencyIds, agency.id),
                      })
                    }
                  />
                  <span>{agency.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </section>

        <section className="filter-sidebar__section">
          <fieldset>
            <legend>Jenis formasi</legend>
            <div className="checkbox-list">
              {FORMATION_TYPES.map((type) => (
                <label className="checkbox-item" key={type}>
                  <input
                    type="checkbox"
                    checked={value.formationTypes.includes(type)}
                    onChange={() =>
                      onChange({
                        formationTypes: toggleValue(value.formationTypes, type),
                      })
                    }
                  />
                  <span>{type}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </section>

        <section className="filter-sidebar__section">
          <div className="field">
            <label htmlFor="filter-sort">Urutkan</label>
            <select
              id="filter-sort"
              value={value.sort}
              onChange={(event) =>
                onChange({ sort: event.target.value as SortPreset })
              }
            >
              <option value="name_asc">Nama (A-Z)</option>
              <option value="quantity_desc">Kebutuhan terbanyak</option>
              <option value="salary_desc">Gaji tertinggi</option>
            </select>
          </div>
        </section>

        <button
          className="button button--ghost filter-sidebar__reset"
          type="button"
          onClick={onReset}
        >
          Reset filter
        </button>
      </div>
    </aside>
  );
}
