export interface DashboardSummary {
  totalFormations: number;
  totalQuantity: number;
  totalAgencies: number;
  lastUpdatedAt: string | null;
}

export interface Agency {
  id: number;
  name: string;
}

export interface FormationListItem {
  sourceId: string;
  positionCode: string | null;
  positionName: string;
  formationType: string;
  educationName: string | null;
  placement: string | null;
  quantity: number | null;
  agency: Agency;
}

export interface FormationListMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface FormationListResponse {
  data: FormationListItem[];
  meta: FormationListMeta;
}

export interface FormationRequirement {
  id: string | null;
  nama: string;
  mandatory: number | null;
}

export interface FormationDetail {
  sourceId: string;
  agency: Agency;
  procurementType: string;
  formationType: string;
  positionCode: string | null;
  positionName: string;
  educationGroup: string | null;
  educationName: string | null;
  placement: string | null;
  quantity: number | null;
  minAge: number | null;
  maxAge: number | null;
  minIncome: number | null;
  maxIncome: number | null;
  jobDescription: string | null;
  isDisability: boolean;
  needStr: unknown;
  requirements: FormationRequirement[];
}

export interface FormationQuery {
  positionName?: string;
  educationName?: string;
  placement?: string;
  agencyIds?: number[];
  formationTypes?: string[];
  sortBy?: 'positionName' | 'quantity' | 'maxIncome';
  sortDir?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

const BASE_URL = (import.meta.env.VITE_API_BASE_URL?.trim() || '/api/v1').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 404) return 'Data formasi tidak ditemukan.';
    if (error.status === 400) return `Filter tidak valid: ${error.message}`;
    if (error.status >= 500) return 'Server sedang bermasalah. Silakan coba lagi.';
    return error.message;
  }

  if (error instanceof TypeError) {
    return 'Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.';
  }

  return error instanceof Error ? error.message : String(error);
}

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, { signal });

  if (!response.ok) {
    let message = `Permintaan gagal (${response.status})`;

    try {
      const body: unknown = await response.json();

      if (typeof body === 'object' && body !== null && 'message' in body) {
        const value = (body as { message: unknown }).message;

        if (typeof value === 'string') {
          message = value;
        } else if (Array.isArray(value)) {
          const messages = value.filter((item): item is string => typeof item === 'string');
          if (messages.length > 0) message = messages.join(', ');
        }
      }
    } catch {
      message = `Permintaan gagal (${response.status})`;
    }

    throw new ApiError(message, response.status);
  }

  return response.json() as Promise<T>;
}

function buildQuery(params: FormationQuery): string {
  const query = new URLSearchParams();

  const append = (key: string, value: string | number | undefined): void => {
    if (value === undefined || value === '') return;
    query.set(key, String(value));
  };

  const appendArray = (key: string, values: Array<string | number> | undefined): void => {
    values?.forEach((value) => {
      if (value === '') return;
      query.append(key, String(value));
    });
  };

  append('positionName', params.positionName?.trim());
  append('educationName', params.educationName?.trim());
  append('placement', params.placement?.trim());
  appendArray('agencyIds', params.agencyIds);
  appendArray('formationTypes', params.formationTypes?.map((value) => value.trim()));
  append('sortBy', params.sortBy);
  append('sortDir', params.sortDir);
  append('page', params.page);
  append('limit', params.limit);

  const queryString = query.toString();
  return queryString ? `?${queryString}` : '';
}

export function fetchSummary(signal?: AbortSignal): Promise<DashboardSummary> {
  return request<DashboardSummary>('/dashboard/summary', signal);
}

export function fetchAgencies(signal?: AbortSignal): Promise<Agency[]> {
  return request<Agency[]>('/agencies', signal);
}

export function fetchFormations(params: FormationQuery, signal?: AbortSignal): Promise<FormationListResponse> {
  return request<FormationListResponse>(`/formations${buildQuery(params)}`, signal);
}

export function fetchFormation(sourceId: string, signal?: AbortSignal): Promise<FormationDetail> {
  return request<FormationDetail>(`/formations/${encodeURIComponent(sourceId)}`, signal);
}
