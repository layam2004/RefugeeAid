import mongoose, { Schema, Document } from 'mongoose';

export interface IResourceDocument extends Document {
  name       : string;
  type       : 'hospital' | 'shelter' | 'food' | 'support';
  address    : string;
  latitude   : number;
  longitude  : number;
  phone?     : string;
  description?: string;
  available  : boolean;
  // GeoJSON point — required for $near / 2dsphere queries
  location   : {
    type       : 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
}

const ResourceSchema = new Schema<IResourceDocument>({
  name       : { type: String, required: true },
  type       : { type: String, enum: ['hospital', 'shelter', 'food', 'support'], required: true },
  address    : { type: String, required: true },
  latitude   : { type: Number, required: true },
  longitude  : { type: Number, required: true },
  phone      : String,
  description: String,
  available  : { type: Boolean, default: true },
  // GeoJSON field — stores [longitude, latitude] for MongoDB geospatial queries
  location   : {
    type: {
      type   : String,
      enum   : ['Point'],
      default: 'Point',
    },
    coordinates: { type: [Number], required: true }, // [longitude, latitude]
  },
});

// 2dsphere index — required for $near queries
ResourceSchema.index({ location: '2dsphere' });

export default mongoose.model<IResourceDocument>('Resource', ResourceSchema);
