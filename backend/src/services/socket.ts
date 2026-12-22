import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { JwtPayload } from '../types';

// ─── Real-time layer (Socket.IO) ───────────────────────────────────────────
// Single shared io instance — reused by controllers to broadcast SOS events.
// Rooms:
//   role:<role>   -> all sockets of that role (ngo / ngo_volunteer / admin / user)
//   user:<userId> -> private room for a single authenticated user
//   responders    -> convenience room = ngo + ngo_volunteer + admin

let io: Server | null = null;

interface AuthedSocket extends Socket {
  data: { user?: { id: string; role: string } };
}

export const initSocket = (server: HttpServer): Server => {
  const allowedOrigins = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map((s) => s.trim())
    : [];

  io = new Server(server, {
    cors: {
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (process.env.NODE_ENV !== 'production') return callback(null, true);
        if (allowedOrigins.length === 0 || allowedOrigins.includes(origin)) return callback(null, true);
        callback(new Error('Socket.IO CORS: origin not allowed'));
      },
      credentials: true,
    },
  });

  // Authenticate every socket connection using the same JWT used for REST calls.
  io.use((socket: AuthedSocket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
      if (!token) return next(new Error('Authentication required'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as JwtPayload;
      socket.data.user = { id: decoded.id, role: decoded.role };
      next();
    } catch {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket: AuthedSocket) => {
    const user = socket.data.user;
    if (!user) {
      socket.disconnect(true);
      return;
    }

    socket.join(`role:${user.role}`);
    socket.join(`user:${user.id}`);
    if (['ngo', 'ngo_volunteer', 'admin'].includes(user.role)) {
      socket.join('responders');
    }
  });

  return io;
};

export const getIO = (): Server => {
  if (!io) throw new Error('Socket.IO has not been initialized yet');
  return io;
};

// Broadcast a new SOS alert to every NGO, Volunteer, and Admin connection.
export const emitSosNew = (payload: unknown): void => {
  if (!io) return;
  io.to('role:ngo').to('role:ngo_volunteer').to('role:admin').emit('sos:new', payload);
};

// Broadcast an acknowledgement update to responders and to the affected user.
export const emitSosAcknowledged = (payload: { userId: string } & Record<string, unknown>): void => {
  if (!io) return;
  io.to('role:ngo').to('role:ngo_volunteer').to('role:admin').emit('sos:acknowledged', payload);
  io.to(`user:${payload.userId}`).emit('sos:acknowledged', payload);
};
