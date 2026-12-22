import mongoose, { Schema, Document } from 'mongoose';

interface IMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface IChatDocument extends Document {
  userId: mongoose.Types.ObjectId;
  messages: IMessage[];
  emergencyLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: Date;
}

const MessageSchema = new Schema<IMessage>({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const ChatSchema = new Schema<IChatDocument>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  messages: [MessageSchema],
  emergencyLevel: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'] },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IChatDocument>('Chat', ChatSchema);
