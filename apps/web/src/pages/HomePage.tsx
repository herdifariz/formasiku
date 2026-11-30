import { useEffect, useState } from 'react';
import { AppHeader } from '../components/AppHeader';
import { FormationList } from '../components/FormationList';
import { FooterDisclaimer } from '../components/FooterDisclaimer';
import { Pagination } from '../components/Pagination';
import { FilterState, SearchFilterBar } from '../components/SearchFilterBar';
import { SummaryCards } from '../components/SummaryCards';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import {
  fetchAgencies,
  fetchFormations,
  fetchSummary,
  getErrorMessage,
  type Agency,
  type DashboardSummary,
  type FormationListResponse,
} from '../lib/api';

const PAGE_SIZE = 20;

const INITIAL_FILTERS: FilterState = {
  q: '',
  positionName: '',
  educationName: '',
  placement: '',
  agencyId: '',
  formationType: '',
  minIncome: '',
  maxIncome: '',
  sortBy: 'positionName',
  sortDir: 'asc',
};

function toOptionalNumber(value: string): number | undefined {
  if (value.trim() === '') return undefined;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : undefined;
}

export function HomePage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [list, setList] = useState<FormationListResponse | null>(null);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [summaryReloadKey, setSummaryReloadKey] = useState(0);
  const debouncedQuery = useDebouncedValue(filters.q, 300);
  const debouncedPositionName = useDebouncedValue(filters.positionName, 300);
  const debouncedEducationName = useDebouncedValue(filters.educationName, 300);
  const debouncedPlacement = useDebouncedValue(filters.placement, 300);
  const minIncome = toOptionalNumber(filters.minIncome);
  const maxIncome = toOptionalNumber(filters.maxIncome);
  const incomeError =
    minIncome !== undefined && maxIncome !== undefined && minIncome > maxIncome
      ? 'Penghasilan minimum tidak boleh lebih besar daripada penghasilan maksimum.'
      : null;

  useEffect(() => {
    const controller = new AbortController();

    setSummaryLoading(true);
    setSummaryError(null);

    Promise.all([
      fetchSummary(controller.signal),
      fetchAgencies(controller.signal),
    ])
      .then(([summaryData, agencyData]) => {
        setSummary(summaryData);
        setAgencies(agencyData);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setSummaryError(getErrorMessage(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setSummaryLoading(false);
      });

    return () => controller.abort();
  }, [summaryReloadKey]);

  useEffect(() => {
    const controller = new AbortController();

    setListLoading(true);
    setListError(null);

    if (incomeError) {
      setList(null);
      setListError(incomeError);
      setListLoading(false);
      return;
    }

    fetchFormations({
      q: debouncedQuery,
      positionName: debouncedPositionName,
      educationName: debouncedEducationName,
      placement: debouncedPlacement,
      agencyId: toOptionalNumber(filters.agencyId),
      formationType: filters.formationType || undefined,
      minIncome,
      maxIncome,
      sortBy: filters.sortBy,
      sortDir: filters.sortDir,
      page,
      limit: PAGE_SIZE,
    }, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setList(data);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setListError(`Gagal memuat daftar formasi. ${getErrorMessage(error)}`);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setListLoading(false);
      });

    return () => controller.abort();
  }, [
    debouncedQuery,
    debouncedPositionName,
    debouncedEducationName,
    debouncedPlacement,
    filters.agencyId,
    filters.formationType,
    filters.minIncome,
    filters.maxIncome,
    incomeError,
    filters.sortBy,
    filters.sortDir,
    page,
    reloadKey,
  ]);

  const handleFilterChange = (patch: Partial<FilterState>): void => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };

  const handleReset = (): void => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
    setReloadKey((value) => value + 1);
  };

  const totalLabel = list
    ? `${new Intl.NumberFormat('id-ID').format(list.meta.total)} formasi ditemukan`
    : '';

  return (
    <main className="app-shell">
      <AppHeader />

      <SummaryCards
        summary={summary}
        loading={summaryLoading}
        error={summaryError}
        onRetry={() => setSummaryReloadKey((value) => value + 1)}
      />

      <SearchFilterBar
        value={filters}
        agencies={agencies}
        onChange={handleFilterChange}
        onReset={handleReset}
        incomeError={incomeError}
      />

      <section aria-labelledby="formation-list-title">
        <div className="results-heading">
          <h2 id="formation-list-title">Daftar formasi</h2>
          <p>{totalLabel}</p>
        </div>

        <FormationList
          items={list?.data ?? []}
          loading={listLoading}
          error={listError}
          onRetry={() => setReloadKey((value) => value + 1)}
        />

        {list ? (
          <Pagination page={list.meta.page} totalPages={list.meta.totalPages} onPageChange={setPage} />
        ) : null}
      </section>

      <FooterDisclaimer lastUpdatedAt={summary?.lastUpdatedAt} />
    </main>
  );
}
