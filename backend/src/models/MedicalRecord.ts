import mongoose, { Schema, Document } from 'mongoose';

// ── Medical History (extends the existing healthcare/Resources section) ────
// Access is restricted at the controller level to: the owning user, and
// ngo/ngo_volunteer/admin roles (never public, never returned by any
// unauthenticated endpoint). No AI diagnosis or prescription is ever stored
// here — only extracted/organized text the user or a document provided.
export interface IMedicalRecordDocument extends Document {
  userId: mongoose.Types.ObjectId;
  source: 'text' | 'document';
  originalFileName?: string;
  rawExtractedText?: string; // raw OCR output, kept for audit/re-processing
  structured: {
    conditions?: string[];
    medications?: string[];
    allergies?: string[];
    notes?: string;
  };
  createdAt: Date;
  accessLog: Array<{ userId: mongoose.Types.ObjectId; role: string; accessedAt: Date }>;
}

const MedicalRecordSchema = new Schema<IMedicalRecordDocument>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  source: { type: String, enum: ['text', 'document'], required: true },
  originalFileName: String,
  rawExtractedText: String,
  structured: {
    conditions : [String],
    medications: [String],
    allergies  : [String],
    notes      : String,
  },
  createdAt: { type: Date, default: Date.now },
  // Access logging (privacy requirement: log access to sensitive information).
  accessLog: [{
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    role: String,
    accessedAt: { type: Date, default: Date.now },
  }],
});

export default mongoose.model<IMedicalRecordDocument>('MedicalRecord', MedicalRecordSchema);
