interface FooterDisclaimerProps {
  lastUpdatedAt?: string | null;
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'belum tersedia';

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date);
}

export function FooterDisclaimer({ lastUpdatedAt }: FooterDisclaimerProps) {
  return (
    <footer className="disclaimer">
      <p>
        Sumber data: Seleksi CASN Nasional 2026 (CPNS).
        {lastUpdatedAt ? ` Pembaruan terakhir: ${formatDate(lastUpdatedAt)}.` : ''}
      </p>
      <p>Data dapat berubah. Periksa kembali pengumuman resmi instansi/BKN sebelum mengambil keputusan.</p>
    </footer>
  );
}
