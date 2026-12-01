import { useEffect } from 'react';
import type { FormationDetail } from '../lib/api';

interface FormationDetailDrawerProps {
  detail: FormationDetail | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onRetry: () => void;
}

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

export function FormationDetailDrawer({ detail, loading, error, onClose, onRetry }: FormationDetailDrawerProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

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
          value: detail.minAge === null && detail.maxAge === null ? '-' : `${display(detail.minAge)} - ${display(detail.maxAge)} tahun`,
        },
        { label: 'Rentang penghasilan', value: `${formatRupiah(detail.minIncome)} - ${formatRupiah(detail.maxIncome)}` },
        { label: 'Disabilitas', value: detail.isDisability ? 'Ya' : 'Tidak' },
        { label: 'Memerlukan STR', value: formatNeedStr(detail.needStr) },
      ]
    : [];

  return (
    <div className="drawer-root" role="dialog" aria-modal="true" aria-label="Detail formasi">
      <button type="button" className="drawer-backdrop" aria-label="Tutup detail" onClick={onClose} />
      <aside className="drawer-panel">
        <div className="drawer-panel__header">
          <div className="drawer-panel__title">
            <p className="drawer-panel__eyebrow">Detail formasi</p>
            <h2>{detail?.positionName ?? 'Memuat...'}</h2>
            {detail ? <span className="badge">{detail.formationType}</span> : null}
          </div>
          <button type="button" className="button button--ghost" onClick={onClose}>Tutup</button>
        </div>

        {loading ? <div className="state-panel" aria-busy="true">Memuat detail formasi...</div> : null}

        {!loading && error ? (
          <div className="state-panel state-panel--error">
            <p>{error}</p>
            <button className="button" type="button" onClick={onRetry}>Coba lagi</button>
          </div>
        ) : null}

        {!loading && !error && detail ? (
          <div className="drawer-panel__body">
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
                      {requirement.mandatory === 1 ? <span className="badge badge--required">Wajib</span> : null}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        ) : null}
      </aside>
    </div>
  );
}