import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export type UserRole = 'user' | 'ngo' | 'ngo_volunteer' | 'admin';

export interface IUserDocument extends Document {
  name      : string;
  email     : string;
  password  : string;
  role      : UserRole;
  organization?: string;
  lastLogin?: Date;
  loginCount: number;
  // WhatsApp NGO/Volunteer notifications (item: WhatsApp notifications) —
  // opt-in only, never populated without the user explicitly providing it.
  whatsappNumber?: string;
  whatsappOptIn?: boolean;
  // Family/group size, collected at registration (item: family/group size
  // collection) — used only for the supply-prediction baseline model below.
  groupInfo?: {
    totalSize?: number;
    adults?: number;
    children?: number;
    elderly?: number;
  };
  location? : {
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
    shortName?  : string;
    updatedAt?  : Date;
  };
  createdAt : Date;
  comparePassword(password: string): Promise<boolean>;
}

const UserSchema = new Schema<IUserDocument>({
  name      : { type: String, required: true, trim: true },
  email     : { type: String, required: true, unique: true, lowercase: true },
  password  : { type: String, required: true, minlength: 6 },
  role      : { type: String, enum: ['user', 'ngo', 'ngo_volunteer', 'admin'], default: 'user' },
  organization: { type: String, trim: true },
  lastLogin : { type: Date },
  loginCount: { type: Number, default: 0 },
  whatsappNumber: { type: String, trim: true },
  whatsappOptIn : { type: Boolean, default: false },
  groupInfo: {
    totalSize: Number,
    adults   : Number,
    children : Number,
    elderly  : Number,
  },
  location  : {
    latitude   : Number,
    longitude  : Number,
    city       : String,
    area       : String,
    street     : String,
    pincode    : String,
    state      : String,
    country    : String,
    fullAddress: String,
    displayName: String,
    shortName  : String,
    updatedAt  : Date,
  },
  createdAt : { type: Date, default: Date.now },
});

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
  return bcrypt.compare(password, this.password);
};

export default mongoose.model<IUserDocument>('User', UserSchema);
