import { Link } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { FooterDisclaimer } from '../components/FooterDisclaimer';

export function NotFoundPage() {
  return (
    <main className="app-shell">
      <AppHeader />
      <div className="state-panel">
        <h2>Halaman tidak ditemukan</h2>
        <p>Alamat yang kamu buka tidak tersedia.</p>
        <Link className="button" to="/">Kembali ke beranda</Link>
      </div>
      <FooterDisclaimer />
    </main>
  );
}
