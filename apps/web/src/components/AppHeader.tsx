import { Link } from "react-router-dom";

interface AppHeaderProps {
  lastUpdatedAt?: string | null;
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "belum tersedia";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

export function AppHeader({ lastUpdatedAt }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="app-header__identity">
        <Link
          className="app-header__brand"
          to="/"
          aria-label="FormasiKu, kembali ke beranda"
        >
          <h1>
            Formasi<span>Ku</span>
          </h1>
        </Link>
        <p className="app-header__tagline">Seleksi CPNS 2026.</p>
      </div>

      <div className="app-header__meta">
        <p>
          Sumber data: Seleksi CASN Nasional 2026 (CPNS).
          {lastUpdatedAt ? ` Pembaruan terakhir: ${formatDate(lastUpdatedAt)}.` : ''}
        </p>
      </div>
    </header>
  );
}
