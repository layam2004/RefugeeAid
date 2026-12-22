export type UserRole = 'user' | 'ngo' | 'ngo_volunteer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization?: string;
  location?: Location;
}

export interface Location {
  latitude   : number;
  longitude  : number;
  city?      : string;
  area?      : string;
  street?    : string;
  pincode?   : string;
  state?     : string;
  country?   : string;
  fullAddress?: string;
  displayName?: string;
  shortName?: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ChatSession {
  _id: string;
  messages: Message[];
  emergencyLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: string;
}

export type EmergencyType =
  | 'Medical Emergency'
  | 'Safety / Danger'
  | 'Shelter Emergency'
  | 'Food Emergency'
  | 'Other';

export type SosStatus = 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED';

export interface Emergency {
  _id: string;
  userId: string;
  userName: string;
  message: string;
  emergencyType?: EmergencyType;
  groupSize?: number;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  location?: Location;
  status: SosStatus;
  responderId?: string;
  responderName?: string;
  responderRole?: string;
  acknowledgedAt?: string;
  // AI analysis (additive) — filled in when the SOS included a free-text
  // description, via the trained emergency classifier.
  aiAnalysis?: {
    category: string;
    categoryConfidence: number;
    severity: string;
    severityConfidence: number;
    recommendedAssistance: string;
  };
  // Fake/suspicious SOS detection (additive) — informational, never blocks the SOS.
  suspicion?: {
    level: 'normal' | 'needs_review' | 'potentially_suspicious';
    score: number;
    reasons: string[];
  };
  createdAt: string;
}

export interface Resource {
  _id: string;
  name: string;
  type: 'hospital' | 'shelter' | 'food' | 'support';
  address: string;
  latitude: number;
  longitude: number;
  phone?: string;
  description?: string;
  available: boolean;
  distance?: number;
  mapsUrl?: string;
  directionsUrl?: string;
}

export interface AdminStats {
  users: number;
  ngos: number;
  volunteers: number;
  emergencies: number;
  chats: number;
  resources: number;
  active: number;
  acknowledged: number;
  resolved: number;
  highPriority: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ChatResponse {
  sessionId: string;
  message: string;
  emergencyDetected: boolean;
  emergencyLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
  classification?: {
    category: string;
    categoryConfidence: number;
    severity: string;
    severityConfidence: number;
    recommendedAssistance: string;
  };
}

export interface JobResult {
  id: string;
  title: string;
  company: string;
  location: string;
  jobType: string;
  description: string;
  url: string;
  source: string;
  isExternalSearchLink?: boolean;
  matchScore?: number; // 0-100, AI-computed skill-to-job relevance
}

export interface JobSearchResponse {
  count: number;
  liveResultsCount?: number;
  resumeUploaded: boolean;
  resumeFileName?: string;
  jobs: JobResult[];
}

// AI Emergency Classification & Severity Prediction — see backend/src/ml
export interface EmergencyAnalysis {
  category: string;
  categoryConfidence: number;
  severity: string;
  severityConfidence: number;
  recommendedAssistance: string;
  categoryProbabilities: Record<string, number>;
  severityProbabilities: Record<string, number>;
}

// AI-Powered Resource Recommendation — see backend/src/ml/resourceRecommender.ts
export interface NeedAnalysis {
  category: string;
  categoryConfidence: number;
  resourceType: 'hospital' | 'shelter' | 'food' | 'support';
  severity: string;
  severityConfidence: number;
  recommendedAssistance: string;
}

export interface RankedResource extends Resource {
  matchScore: number;
  categoryMatchPercent: number;
  urgencySuitability: 'High' | 'Medium' | 'Low';
}

// "Find Me" — Google Maps Platform feature (Resources section). Independent
// of SOS and of the existing OSM/Overpass-based resource types above.
export type GoogleResourceCategory = 'shelter' | 'hospital' | 'food' | 'pharmacy' | 'police' | 'water' | 'ngo';

export interface GooglePlaceResult {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distance?: number; // km
  phone?: string;
  openNow?: boolean;
  rating?: number;
  mapsUrl: string;
  directionsUrl: string;
  category: string;
}
