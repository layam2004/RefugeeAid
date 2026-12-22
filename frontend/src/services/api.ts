import axios, { AxiosError } from 'axios';
import type { AuthResponse, ChatResponse, Emergency, Resource, AdminStats, User, JobSearchResponse, EmergencyAnalysis, NeedAnalysis, RankedResource, GooglePlaceResult } from '../types';

// ISSUE 4: Reads from .env — set VITE_API_URL=http://<LOCAL_IP>:5000 for mobile testing
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ISSUE 4: Only redirect to /login for protected routes, NOT for public resource fetches
api.interceptors.response.use(
  res => res,
  (err: AxiosError) => {
    const url = err.config?.url ?? '';
    const isPublicEndpoint =
      url.includes('/api/resources') ||
      url.includes('/api/emergency') ||
      url.includes('/api/location');

    if (err.response?.status === 401 && !isPublicEndpoint) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }

    // A deliberately cancelled request (e.g. user switched category) passes through untouched.
    if (axios.isCancel(err)) return Promise.reject(err);

    // A request that ran out of time is NOT "server unreachable" — say so.
    if (!err.response && (err.code === 'ECONNABORTED' || /timeout/i.test(err.message))) {
      return Promise.reject(new Error(
        'The search took too long to finish (the free map-data service may be busy). Please try again in a moment.'
      ));
    }

    // ISSUE 4: Surface a readable message instead of raw "Network Error"
    if (!err.response) {
      const networkMsg = `Cannot reach server at ${BASE_URL}. ` +
        'Check that the backend is running and VITE_API_URL is correct. ' +
        'For mobile testing, replace localhost with your PC\'s local IP address.';
      return Promise.reject(new Error(networkMsg));
    }

    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data: { name: string; email: string; password: string; role?: string; organization?: string; [key: string]: unknown }) =>
    api.post<AuthResponse>('/api/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>('/api/auth/login', data),
  getMe: () => api.get<User>('/api/auth/me'),
};

export const chatAPI = {
  sendMessage: (message: string, sessionId?: string, language?: string) =>
    api.post<ChatResponse>('/api/chat/send', { message, sessionId, language }),
  getHistory: () => api.get('/api/chat/history'),
};

export const emergencyAPI = {
  // SOS creation — User/Refugee role only (enforced server-side).
  create: (data: {
    message?: string;
    emergencyType?: string;
    priority?: string;
    location?: { latitude: number; longitude: number };
    groupSize?: number;
    description?: string;
  }) => api.post<Emergency>('/api/emergency', data),
  getAll: () => api.get<Emergency[]>('/api/emergency'),
  // AI preview — predicts category/severity/recommendation from free text
  // before the SOS is sent. Does not create or send anything by itself.
  analyze: (text: string) => api.post<EmergencyAnalysis>('/api/emergency/analyze', { text }),
  // NGO / NGO Volunteer acknowledge an active SOS.
  acknowledge: (id: string) => api.patch<Emergency>(`/api/emergency/${id}/acknowledge`, {}),
  // Admin — update/resolve status.
  updateStatus: (id: string, status: string) =>
    api.patch<Emergency>(`/api/emergency/${id}/status`, { status }),
};

export const jobsAPI = {
  // Skills are required; resume is entirely optional.
  search: (skills: string[], resume?: File | null) => {
    const form = new FormData();
    form.append('skills', skills.join(','));
    if (resume) form.append('resume', resume);
    return api.post<JobSearchResponse>('/api/jobs/search', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  // AI skill extraction (item 8) — turns free text into structured skills.
  extractSkills: (text: string) =>
    api.post<{ skills: string[]; expandedSkills: string[]; experienceYears?: number; method: string }>(
      '/api/jobs/extract-skills', { text }
    ),
};

export const medicalAPI = {
  submitText: (text: string) => api.post('/api/medical/text', { text }),
  submitDocument: (file: File) => {
    const form = new FormData();
    form.append('document', file);
    return api.post('/api/medical/document', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  getMine: () => api.get('/api/medical/mine'),
};

export const supplyPredictionAPI = {
  getMine: () => api.get<{
    estimateLabel: string; foodKg: number; waterLitres: number;
    essentialSuppliesUnits: number; healthcareSupplyUnits: number; basis: string;
  }>('/api/auth/supply-prediction'),
};

// Nearby searches can legitimately take longer than other calls: the backend
// retries Overpass mirrors within a 32 s total deadline, so the browser must
// wait longer than that (and never less) before giving up.
const NEARBY_TIMEOUT_MS = 40000;

export const resourceAPI = {
  getAll: (params?: { lat?: number; lon?: number; lng?: number; type?: string; limit?: number }) =>
    api.get<Resource[]>('/api/resources', { params }),
  create: (data: Partial<Resource>) => api.post<Resource>('/api/resources', data),
  update: (id: string, data: Partial<Resource>) =>
    api.put<Resource>(`/api/resources/${id}`, data),
  delete: (id: string) => api.delete(`/api/resources/${id}`),
  // ISSUE 3: Nearby endpoint — sends precise lat/lng
  // `limit` = max number of results; `options.radius` = search radius in metres.
  getNearby: (lat: number, lng: number, type?: string, limit?: number, options?: { radius?: number; signal?: AbortSignal }) => {
    if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) {
      return Promise.reject(new Error('Invalid coordinates passed to getNearby'));
    }
    return api.get<Resource[]>('/api/resources/nearby', {
      params: { lat, lng, type, limit, radius: options?.radius },
      timeout: NEARBY_TIMEOUT_MS,
      signal: options?.signal,
    });
  },
  // AI-powered: describes what the refugee needs in free text; the backend
  // classifies it (same trained model as SOS) and ranks nearby resources by
  // a real recommendation score instead of distance alone. Additive — the
  // plain getNearby() above is completely unaffected.
  getNearbyForNeed: (lat: number, lng: number, need: string, limit?: number) => {
    if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) {
      return Promise.reject(new Error('Invalid coordinates passed to getNearbyForNeed'));
    }
    return api.get<{ analysis: NeedAnalysis; results: RankedResource[] }>('/api/resources/nearby', {
      params: { lat, lng, need, limit },
      timeout: NEARBY_TIMEOUT_MS,
    });
  },
};

export const locationAPI = {
  // ISSUE 1: Sends precise lat/lng — caller must ensure values are valid numbers
  update: (latitude: number, longitude: number) => {
    if (typeof latitude !== 'number' || typeof longitude !== 'number' ||
        isNaN(latitude) || isNaN(longitude)) {
      return Promise.reject(new Error('Invalid coordinates'));
    }
    return api.post('/api/location/update', { latitude, longitude });
  },
  getAll: () => api.get('/api/location/all'),
};

export const adminAPI = {
  getStats: () => api.get<AdminStats>('/api/admin/stats'),
  getUsers: () => api.get<User[]>('/api/admin/users'),
  getEmergencies: () => api.get<Emergency[]>('/api/admin/emergencies'),
  // AI-Powered NGO Analytics (item 17) + Duplicate Profile Detection (item 15).
  getAnalytics: () => api.get<{
    trendingCategories: { category: string; requestsLast30Days: number; changeVsPrevious30Days: number }[];
    suspiciousSosCount: number;
    highPriorityActiveCount: number;
    demandForecastByLocation: { location: string; predictedFoodKg: number; predictedWaterLitres: number; requestCounts: Record<string, number> }[];
    note: string;
  }>('/api/admin/analytics'),
};

// "Find Me" — Google Maps Platform feature (Resources section). Completely
// independent of the SOS system and of resourceAPI's OSM/Overpass-based
// methods above. The Google API key never touches the frontend — these
// calls go through the backend, which holds the key server-side only.
export const googlePlacesAPI = {
  reverseGeocode: (lat: number, lng: number) => {
    if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) {
      return Promise.reject(new Error('Invalid coordinates'));
    }
    return api.get<{ address: string }>('/api/resources/geocode', { params: { lat, lng } });
  },
  searchNearby: (lat: number, lng: number, category: string, radius?: number) => {
    if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) {
      return Promise.reject(new Error('Invalid coordinates'));
    }
    return api.get<GooglePlaceResult[]>('/api/resources/nearby-google', {
      params: { lat, lng, category, radius },
    });
  },
};

export default api;
