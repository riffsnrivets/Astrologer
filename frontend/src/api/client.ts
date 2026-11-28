import type {
  AskGeminiDesktopRequest,
  AskGeminiDesktopResponse,
  BirthDataInput,
  BrowserControlRequest,
  CityMatch,
  DesktopStateResponse,
  ExternalFolderScanResponse,
  LanguageCode,
  MarkdownExportRequest,
  MarkdownExportResponse,
  NatalChartResponse,
  ProgressionRequest,
  ProgressionResponse,
  QuickPreviewResponse,
  SaveReadingRequest,
  SavedProfile,
  SavedReadingDetail,
  SavedReadingItem,
  SynastryRequest,
  SynastryResponse,
  TimezoneResolutionRequest,
  TimezoneResolutionResponse,
  TransitScanRequest,
  TransitScanResponse,
  TransitSnapshotRequest,
  TransitSnapshotResponse,
} from '../types/astrology';

const API_BASE = import.meta.env.VITE_API_BASE || '';

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${API_BASE}${path}`;
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new ApiError(
      0,
      'Backend service unreachable / Sunucuya bağlanılamadı.',
    );
  }

  if (!response.ok) {
    let detail = `Server error (${response.status})`;
    try {
      const data = (await response.json()) as { detail?: unknown; message?: string };
      if (typeof data?.detail === 'string') {
        detail = data.detail;
      } else if (Array.isArray(data?.detail)) {
        detail = data.detail
          .map((item: { msg?: string }) => item?.msg || JSON.stringify(item))
          .join(' • ');
      } else if (typeof data?.message === 'string') {
        detail = data.message;
      }
    } catch {
      if (response.statusText) {
        detail = `${response.status}: ${response.statusText}`;
      }
    }
    throw new ApiError(response.status, detail);
  }

  return (await response.json()) as T;
}

export function searchCities(
  query: string,
  limit = 20,
  lang: LanguageCode = 'tr',
  signal?: AbortSignal,
): Promise<CityMatch[]> {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit),
    lang,
  });
  return requestJson<CityMatch[]>(`/api/cities?${params.toString()}`, {
    method: 'GET',
    signal,
  });
}

export function resolveTimezone(
  payload: TimezoneResolutionRequest,
  signal?: AbortSignal,
): Promise<TimezoneResolutionResponse> {
  return requestJson<TimezoneResolutionResponse>('/api/timezone/resolve', {
    method: 'POST',
    body: JSON.stringify(payload),
    signal,
  });
}

export function calculateNatalChart(
  payload: BirthDataInput,
  signal?: AbortSignal,
): Promise<NatalChartResponse> {
  return requestJson<NatalChartResponse>('/api/chart/natal', {
    method: 'POST',
    body: JSON.stringify(payload),
    signal,
  });
}

export function previewBirthChart(
  birth: BirthDataInput,
  signal?: AbortSignal,
): Promise<QuickPreviewResponse> {
  return requestJson<QuickPreviewResponse>('/api/chart/preview', {
    method: 'POST',
    body: JSON.stringify(birth),
    signal,
  });
}

export function calculateTransitSnapshot(
  payload: TransitSnapshotRequest,
  signal?: AbortSignal,
): Promise<TransitSnapshotResponse> {
  return requestJson<TransitSnapshotResponse>('/api/chart/transits/snapshot', {
    method: 'POST',
    body: JSON.stringify(payload),
    signal,
  });
}

export function scanTransits(
  payload: TransitScanRequest,
  signal?: AbortSignal,
): Promise<TransitScanResponse> {
  return requestJson<TransitScanResponse>('/api/chart/transits/scan', {
    method: 'POST',
    body: JSON.stringify(payload),
    signal,
  });
}

export function calculateProgressions(
  payload: ProgressionRequest,
  signal?: AbortSignal,
): Promise<ProgressionResponse> {
  return requestJson<ProgressionResponse>('/api/chart/progressions', {
    method: 'POST',
    body: JSON.stringify(payload),
    signal,
  });
}

export function calculateSynastry(
  payload: SynastryRequest,
  signal?: AbortSignal,
): Promise<SynastryResponse> {
  return requestJson<SynastryResponse>('/api/chart/synastry', {
    method: 'POST',
    body: JSON.stringify(payload),
    signal,
  });
}

export function exportMarkdown(
  payload: MarkdownExportRequest,
  signal?: AbortSignal,
): Promise<MarkdownExportResponse> {
  return requestJson<MarkdownExportResponse>('/api/export/markdown', {
    method: 'POST',
    body: JSON.stringify(payload),
    signal,
  });
}

export function listProfiles(signal?: AbortSignal): Promise<SavedProfile[]> {
  return requestJson<SavedProfile[]>('/api/profiles', {
    method: 'GET',
    signal,
  });
}

export function saveProfile(payload: {
  birth_data: BirthDataInput;
  notes?: string;
  id?: string;
}): Promise<SavedProfile> {
  return requestJson<SavedProfile>('/api/profiles', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deleteProfile(id: string): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>(
    `/api/profiles/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    },
  );
}

export function importAstrologFile(content: string): Promise<BirthDataInput> {
  return requestJson<BirthDataInput>('/api/astrolog/import', {
    method: 'POST',
    body: JSON.stringify({ content }),
  });
}

export function exportAstrologFile(
  birthData: BirthDataInput,
): Promise<{ filename: string; content: string }> {
  return requestJson<{ filename: string; content: string }>(
    '/api/astrolog/export',
    {
      method: 'POST',
      body: JSON.stringify(birthData),
    },
  );
}

// --- Phase 2: Explorer & Embedded Gemini Desktop Bridge ---

export function scanExternalFolder(
  folderPath?: string | null,
  signal?: AbortSignal,
): Promise<ExternalFolderScanResponse> {
  return requestJson<ExternalFolderScanResponse>('/api/explorer/scan-folder', {
    method: 'POST',
    body: JSON.stringify({ folder_path: folderPath ?? null }),
    signal,
  });
}

export function listSavedReadings(
  profileName?: string,
  signal?: AbortSignal,
): Promise<SavedReadingItem[]> {
  const query = profileName
    ? `?profile_name=${encodeURIComponent(profileName)}`
    : '';
  return requestJson<SavedReadingItem[]>(`/api/explorer/readings${query}`, {
    method: 'GET',
    signal,
  });
}

export function getSavedReading(
  id: string,
  signal?: AbortSignal,
): Promise<SavedReadingDetail> {
  return requestJson<SavedReadingDetail>(
    `/api/explorer/readings/${encodeURIComponent(id)}`,
    {
      method: 'GET',
      signal,
    },
  );
}

export function saveReading(
  payload: SaveReadingRequest,
): Promise<SavedReadingDetail> {
  return requestJson<SavedReadingDetail>('/api/explorer/readings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deleteReading(id: string): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>(
    `/api/explorer/readings/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    },
  );
}

export function getDesktopState(
  signal?: AbortSignal,
): Promise<DesktopStateResponse> {
  return requestJson<DesktopStateResponse>('/api/desktop/state', {
    method: 'GET',
    signal,
  });
}

export function askGeminiDesktop(
  payload: AskGeminiDesktopRequest,
): Promise<AskGeminiDesktopResponse> {
  return requestJson<AskGeminiDesktopResponse>('/api/desktop/ask-gemini', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function controlDesktopBrowser(
  payload: BrowserControlRequest,
): Promise<DesktopStateResponse> {
  return requestJson<DesktopStateResponse>('/api/desktop/browser', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
