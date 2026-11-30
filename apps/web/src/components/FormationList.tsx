import { Link } from 'react-router-dom';
import type { FormationListItem } from '../lib/api';

interface FormationListProps {
  items: FormationListItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

function formatNumber(value: number | null): string {
  if (value === null) return '-';
  return new Intl.NumberFormat('id-ID').format(value);
}

export function FormationList({ items, loading, error, onRetry }: FormationListProps) {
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
    return <div className="state-panel">Tidak ada formasi yang cocok dengan pencarian ini.</div>;
  }

  return (
    <div className="formation-grid">
      {items.map((item) => (
        <Link className="formation-card" to={`/formasi/${item.sourceId}`} key={item.sourceId}>
          <div className="formation-card__top">
            <h3>{item.positionName}</h3>
            <span className="badge">{item.formationType}</span>
          </div>
          <p className="formation-card__agency">{item.agency.name}</p>
          <dl className="formation-card__meta">
            <dt>Lokasi</dt>
            <dd>{item.placement ?? '-'}</dd>
            <dt>Pendidikan</dt>
            <dd>{item.educationName ?? '-'}</dd>
            <dt>Kebutuhan</dt>
            <dd>{formatNumber(item.quantity)} orang</dd>
          </dl>
        </Link>
      ))}
    </div>
  );
}
