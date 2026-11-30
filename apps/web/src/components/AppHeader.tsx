import { Link } from 'react-router-dom';

export function AppHeader() {
  return (
    <header className="app-header">
      <Link className="app-header__brand" to="/" aria-label="FormasiKu, kembali ke beranda">
        <h1>
          Formasi<span>Ku</span>
        </h1>
      </Link>
      <p>Platform pencarian formasi CPNS Seleksi CASN Nasional 2026.</p>
    </header>
  );
}
