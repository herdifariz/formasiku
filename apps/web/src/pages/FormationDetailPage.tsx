import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { FooterDisclaimer } from '../components/FooterDisclaimer';
import {
  fetchFormation,
  fetchSummary,
  getErrorMessage,
  type DashboardSummary,
  type FormationDetail,
} from '../lib/api';

function display(value: unknown): string {
  if (value === null || value === undefined || value === '') return '-';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function formatRupiah(value: number | null): string {
  if (value === null) return '-';
  return `Rp ${new Intl.NumberFormat('id-ID').format(value)}`;
}

function formatNeedStr(value: unknown): string {
  if (value === '1' || value === 1 || value === true) return 'Ya';
  if (value === '0' || value === 0 || value === false) return 'Tidak';
  return display(value);
}

export function FormationDetailPage() {
  const { sourceId = '' } = useParams<{ sourceId: string }>();
  const [detail, setDetail] = useState<FormationDetail | null>(null);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);
    setDetail(null);
    setSummary(null);

    Promise.all([
      fetchFormation(sourceId, controller.signal).then((data) => {
        if (!controller.signal.aborted) setDetail(data);
      }),
      fetchSummary(controller.signal)
        .then((data) => {
          if (!controller.signal.aborted) setSummary(data);
        })
        .catch(() => undefined),
    ])
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(getErrorMessage(reason));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [sourceId, reloadKey]);

  const fields = detail
    ? [
        { label: 'Instansi', value: display(detail.agency.name) },
        { label: 'Jenis pengadaan', value: display(detail.procurementType) },
        { label: 'Jenis formasi', value: display(detail.formationType) },
        { label: 'Kode jabatan', value: display(detail.positionCode) },
        { label: 'Group pendidikan', value: display(detail.educationGroup) },
        { label: 'Pendidikan', value: display(detail.educationName) },
        { label: 'Penempatan', value: display(detail.placement) },
        { label: 'Jumlah kebutuhan', value: display(detail.quantity) },
        {
          label: 'Rentang usia',
          value:
            detail.minAge === null && detail.maxAge === null
              ? '-'
              : `${display(detail.minAge)} – ${display(detail.maxAge)} tahun`,
        },
        {
          label: 'Rentang penghasilan',
          value: `${formatRupiah(detail.minIncome)} – ${formatRupiah(detail.maxIncome)}`,
        },
        { label: 'Disabilitas', value: detail.isDisability ? 'Ya' : 'Tidak' },
        { label: 'Memerlukan STR', value: formatNeedStr(detail.needStr) },
      ]
    : [];

  return (
    <main className="app-shell">
      <AppHeader />

      <nav className="breadcrumb" aria-label="Navigasi">
        <Link to="/">← Kembali ke daftar formasi</Link>
      </nav>

      {loading ? <div className="state-panel" aria-busy="true">Memuat detail formasi...</div> : null}

      {!loading && error ? (
        <div className="state-panel state-panel--error">
          <p>{error}</p>
          <div className="state-panel__actions">
            <button className="button" type="button" onClick={() => setReloadKey((value) => value + 1)}>
              Coba lagi
            </button>
            <Link className="button button--ghost" to="/">Kembali ke daftar</Link>
          </div>
        </div>
      ) : null}

      {!loading && !error && detail ? (
        <article className="detail-panel">
          <div className="detail-panel__heading">
            <h2>{detail.positionName}</h2>
            <span className="badge">{detail.formationType}</span>
          </div>

          <dl className="detail-grid">
            {fields.map((field) => (
              <div className="detail-grid__item" key={field.label}>
                <dt>{field.label}</dt>
                <dd>{field.value}</dd>
              </div>
            ))}
          </dl>

          <section className="detail-section">
            <h3>Deskripsi pekerjaan</h3>
            <p className="detail-text">{display(detail.jobDescription)}</p>
          </section>

          <section className="detail-section">
            <h3>Persyaratan</h3>
            {detail.requirements.length === 0 ? (
              <p className="detail-text">-</p>
            ) : (
              <ol className="requirement-list">
                {detail.requirements.map((requirement, index) => (
                  <li key={requirement.id ?? `${index}`}>
                    <span>{display(requirement.nama)}</span>
                    {requirement.mandatory === 1 ? (
                      <span className="badge badge--required">Wajib</span>
                    ) : null}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </article>
      ) : null}

      <FooterDisclaimer lastUpdatedAt={summary?.lastUpdatedAt} />
    </main>
  );
}
