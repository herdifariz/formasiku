import type { DashboardSummary } from '../lib/api';

interface SummaryCardsProps {
  summary: DashboardSummary | null;
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat('id-ID').format(value);
}

export function SummaryCards({ summary, loading, error, onRetry }: SummaryCardsProps) {
  if (loading) {
    return (
      <section className="summary-grid" aria-busy="true">
        <div className="summary-card">Memuat ringkasan...</div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="summary-grid">
        <div className="summary-card summary-card--error">
          <p>Gagal memuat ringkasan. {error}</p>
          {onRetry ? (
            <button className="button button--ghost" type="button" onClick={onRetry}>
              Coba lagi
            </button>
          ) : null}
        </div>
      </section>
    );
  }

  if (!summary) return null;

  const cards = [
    { label: 'Total formasi', value: formatNumber(summary.totalFormations) },
    { label: 'Total kebutuhan', value: formatNumber(summary.totalQuantity) },
    { label: 'Jumlah instansi', value: formatNumber(summary.totalAgencies) },
  ];

  return (
    <section className="summary-grid" aria-label="Ringkasan data formasi">
      {cards.map((card) => (
        <div className="summary-card" key={card.label}>
          <span className="summary-card__label">{card.label}</span>
          <strong className="summary-card__value">{card.value}</strong>
        </div>
      ))}
    </section>
  );
}
