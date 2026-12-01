interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const start = Math.max(1, page - 3);
  const end = Math.min(totalPages, start + 6);
  const pages: number[] = [];

  for (let value = start; value <= end; value += 1) {
    pages.push(value);
  }

  const hasLastPage = pages.includes(totalPages);
  const showGap = !hasLastPage && end < totalPages - 1;

  return (
    <nav className="pagination" aria-label="Navigasi halaman">
      <button
        className="button button--ghost"
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Sebelumnya
      </button>

      <div className="pagination__pages">
        {pages.map((value) => (
          <button
            className="pagination__page"
            type="button"
            key={value}
            aria-current={value === page ? 'page' : undefined}
            onClick={() => onPageChange(value)}
          >
            {value}
          </button>
        ))}

        {showGap ? <span className="pagination__ellipsis" aria-hidden="true">…</span> : null}

        {hasLastPage ? null : (
          <button
            className="pagination__page"
            type="button"
            key="last-page"
            onClick={() => onPageChange(totalPages)}
          >
            {totalPages}
          </button>
        )}
      </div>

      <button
        className="button button--ghost"
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Berikutnya
      </button>
    </nav>
  );
}
