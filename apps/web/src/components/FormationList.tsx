import type { FormationListItem } from "../lib/api";

interface FormationListProps {
  items: FormationListItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelect: (sourceId: string) => void;
  selectedSourceId: string | null;
}

function formatNumber(value: number | null): string {
  if (value === null) return "-";
  return new Intl.NumberFormat("id-ID").format(value);
}

function truncateText(value: string | null, max = 50): string {
  if (!value) return "-";
  return value.length > max ? `${value.slice(0, max)}…` : value;
}

export function FormationList({
  items,
  loading,
  error,
  onRetry,
  onSelect,
  selectedSourceId,
}: FormationListProps) {
  if (loading) {
    return (
      <div className="state-panel" aria-busy="true">
        Memuat daftar formasi...
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-panel state-panel--error">
        <p>{error}</p>
        <button className="button" type="button" onClick={onRetry}>
          Coba lagi
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="state-panel">
        Tidak ada formasi yang cocok dengan pencarian ini.
      </div>
    );
  }

  return (
    <div className="formation-list">
      {items.map((item) => (
        <button
          type="button"
          className={`formation-row${selectedSourceId === item.sourceId ? " formation-row--active" : ""}`}
          key={item.sourceId}
          onClick={() => onSelect(item.sourceId)}
        >
          <div className="formation-row__main">
            <div className="formation-row__title">
              <h3>{item.positionName}</h3>
            </div>
            <p className="formation-row__agency">{item.agency.name}</p>
            <span className="badge">{item.formationType}</span>
          </div>
          <dl className="formation-row__meta">
            <div>
              <dt>Lokasi</dt>
              <dd>{truncateText(item.placement ?? "-")}</dd>
            </div>
            <div>
              <dt>Pendidikan</dt>
              <dd>{truncateText(item.educationName)}</dd>
            </div>
            <div className="formation-row__meta-item--quantity">
              <dt>Kebutuhan</dt>
              <dd>{formatNumber(item.quantity)} orang</dd>
            </div>
          </dl>
        </button>
      ))}
    </div>
  );
}
