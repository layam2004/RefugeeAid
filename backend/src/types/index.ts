export type UserRole = 'user' | 'ngo' | 'ngo_volunteer' | 'admin';

export type EmergencyType =
  | 'Medical Emergency'
  | 'Safety / Danger'
  | 'Shelter Emergency'
  | 'Food Emergency'
  | 'Other';

export type SosStatus = 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  organization?: string;
  location?: ILocation;
  createdAt: Date;
}

export interface ILocation {
  latitude: number;
  longitude: number;
  city?: string;
  country?: string;
  updatedAt?: Date;
}

export interface IMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface IChatSession {
  _id: string;
  userId: string;
  messages: IMessage[];
  emergencyLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: Date;
}

export interface IEmergency {
  _id: string;
  userId: string;
  userName: string;
  message: string;
  emergencyType?: EmergencyType;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  location?: ILocation;
  status: SosStatus;
  responderId?: string;
  responderName?: string;
  responderRole?: string;
  acknowledgedAt?: Date;
  createdAt: Date;
}

export interface IResource {
  _id: string;
  name: string;
  type: 'hospital' | 'shelter' | 'food' | 'support';
  address: string;
  latitude: number;
  longitude: number;
  phone?: string;
  description?: string;
  available: boolean;
}

export interface AuthRequest extends Request {
  user?: { id: string; role: UserRole };
}

export interface JwtPayload {
  id: string;
  role: UserRole;
}
