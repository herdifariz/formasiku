import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { FilterSidebar } from '../components/FilterSidebar';
import { FormationDetailDrawer } from '../components/FormationDetailDrawer';
import { FormationList } from '../components/FormationList';
import { Pagination } from '../components/Pagination';
import { FilterState, SearchFilterBar, SortPreset } from '../components/SearchFilterBar';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import {
  fetchAgencies,
  fetchFormation,
  fetchFormations,
  fetchSummary,
  getErrorMessage,
  type Agency,
  type DashboardSummary,
  type FormationDetail,
  type FormationListResponse,
} from '../lib/api';

const PAGE_SIZE = 20;

const INITIAL_FILTERS: FilterState = {
  positionName: '',
  educationName: '',
  placement: '',
  agencyIds: [],
  formationTypes: [],
  sort: 'name_asc',
};

function resolveSort(sort: SortPreset): { sortBy: 'positionName' | 'quantity' | 'maxIncome'; sortDir: 'asc' | 'desc' } {
  if (sort === 'quantity_desc') return { sortBy: 'quantity', sortDir: 'desc' };
  if (sort === 'salary_desc') return { sortBy: 'maxIncome', sortDir: 'desc' };
  return { sortBy: 'positionName', sortDir: 'asc' };
}

export function HomePage() {
  const { sourceId: routeSourceId } = useParams<{ sourceId?: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [list, setList] = useState<FormationListResponse | null>(null);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const [detail, setDetail] = useState<FormationDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [detailReloadKey, setDetailReloadKey] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const debouncedPositionName = useDebouncedValue(filters.positionName, 300);
  const debouncedEducationName = useDebouncedValue(filters.educationName, 300);
  const debouncedPlacement = useDebouncedValue(filters.placement, 300);
  const { sortBy, sortDir } = resolveSort(filters.sort);

  useEffect(() => {
    const controller = new AbortController();

    fetchSummary(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setSummary(data);
      })
      .catch(() => undefined);

    fetchAgencies(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setAgencies(data);
      })
      .catch(() => undefined);

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    setListLoading(true);
    setListError(null);

    fetchFormations({
      positionName: debouncedPositionName,
      educationName: debouncedEducationName,
      placement: debouncedPlacement,
      agencyIds: filters.agencyIds,
      formationTypes: filters.formationTypes,
      sortBy,
      sortDir,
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
    debouncedPositionName,
    debouncedEducationName,
    debouncedPlacement,
    filters.agencyIds,
    filters.formationTypes,
    sortBy,
    sortDir,
    page,
    reloadKey,
  ]);

  useEffect(() => {
    if (!routeSourceId) return;
    setSelectedSourceId(routeSourceId);
  }, [routeSourceId]);

  useEffect(() => {
    if (!selectedSourceId) {
      setDetail(null);
      setDetailError(null);
      setDetailLoading(false);
      return;
    }

    const controller = new AbortController();
    setDetailLoading(true);
    setDetailError(null);
    setDetail(null);

    fetchFormation(selectedSourceId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setDetail(data);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setDetailError(getErrorMessage(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setDetailLoading(false);
      });

    return () => controller.abort();
  }, [selectedSourceId, detailReloadKey]);

  const handleFilterChange = (patch: Partial<FilterState>): void => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };

  const handleReset = (): void => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
    setReloadKey((value) => value + 1);
  };

  const handleSelectFormation = (sourceId: string): void => {
    setSelectedSourceId(sourceId);
  };

  const handleCloseDetail = useCallback((): void => {
    setSelectedSourceId(null);
    if (location.pathname.startsWith('/formasi/')) {
      navigate('/', { replace: true });
    }
  }, [location.pathname, navigate]);

  const totalLabel = list
    ? `${new Intl.NumberFormat('id-ID').format(list.meta.total)} formasi ditemukan`
    : '';

  return (
    <main className="app-shell">
      <div className="app-sticky">
        <AppHeader lastUpdatedAt={summary?.lastUpdatedAt} />

        <SearchFilterBar value={filters} onChange={handleFilterChange} />
      </div>

      <div className="content-layout">
        <FilterSidebar
          value={filters}
          agencies={agencies}
          onChange={handleFilterChange}
          onReset={handleReset}
          open={sidebarOpen}
          onToggle={() => setSidebarOpen((value) => !value)}
        />

        <section className="results-section" aria-labelledby="formation-list-title">
          <div className="results-heading">
            <h2 id="formation-list-title">Daftar formasi</h2>
            <p>{totalLabel}</p>
          </div>

          <div className="formation-scroll" tabIndex={0}>
            <FormationList
              items={list?.data ?? []}
              loading={listLoading}
              error={listError}
              onRetry={() => setReloadKey((value) => value + 1)}
              onSelect={handleSelectFormation}
              selectedSourceId={selectedSourceId}
            />
          </div>

          {list ? (
            <Pagination page={list.meta.page} totalPages={list.meta.totalPages} onPageChange={setPage} />
          ) : null}
        </section>
      </div>

      {selectedSourceId ? (
        <FormationDetailDrawer
          detail={detail}
          loading={detailLoading}
          error={detailError}
          onClose={handleCloseDetail}
          onRetry={() => setDetailReloadKey((value) => value + 1)}
        />
      ) : null}
    </main>
  );
}
