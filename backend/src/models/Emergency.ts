import mongoose, { Schema, Document } from 'mongoose';

export type EmergencyType =
  | 'Medical Emergency'
  | 'Safety / Danger'
  | 'Shelter Emergency'
  | 'Food Emergency'
  | 'Other';

export type SosStatus = 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED';

export interface IEmergencyDocument extends Document {
  userId: mongoose.Types.ObjectId;
  userName: string;
  message: string;
  emergencyType: EmergencyType;
  groupSize?: number;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  location?: {
    latitude: number;
    longitude: number;
    city?: string;
    fullAddress?: string;
  };
  status: SosStatus;
  responderId?: mongoose.Types.ObjectId;
  responderName?: string;
  responderRole?: string;
  acknowledgedAt?: Date;
  // ── AI analysis (additive, optional) — filled in when the refugee's SOS
  // includes a free-text description, via ml/training's trained classifier.
  aiAnalysis?: {
    category: string;
    categoryConfidence: number;
    severity: string;
    severityConfidence: number;
    recommendedAssistance: string;
  };
  // Fake/suspicious SOS detection (additive) — informational only, never
  // blocks or auto-rejects the SOS; always routed to human review.
  suspicion?: {
    level: 'normal' | 'needs_review' | 'potentially_suspicious';
    score: number;
    reasons: string[];
  };
  createdAt: Date;
}

const EmergencySchema = new Schema<IEmergencyDocument>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true },
  message: { type: String, required: true },
  emergencyType: {
    type: String,
    enum: ['Medical Emergency', 'Safety / Danger', 'Shelter Emergency', 'Food Emergency', 'Other'],
    default: 'Other',
  },
  priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'HIGH' },
  groupSize: { type: Number, min: 1, default: 1 },
  location: {
    latitude: Number,
    longitude: Number,
    city: String,
    fullAddress: String,
  },
  // ACTIVE (just sent) -> ACKNOWLEDGED (NGO/Volunteer responded) -> RESOLVED (Admin closes)
  status: { type: String, enum: ['ACTIVE', 'ACKNOWLEDGED', 'RESOLVED'], default: 'ACTIVE' },
  responderId: { type: Schema.Types.ObjectId, ref: 'User' },
  responderName: { type: String },
  responderRole: { type: String },
  acknowledgedAt: { type: Date },
  aiAnalysis: {
    category: String,
    categoryConfidence: Number,
    severity: String,
    severityConfidence: Number,
    recommendedAssistance: String,
  },
  suspicion: {
    level: { type: String, enum: ['normal', 'needs_review', 'potentially_suspicious'] },
    score: Number,
    reasons: [String],
  },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IEmergencyDocument>('Emergency', EmergencySchema);
