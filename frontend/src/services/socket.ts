import { io, Socket } from 'socket.io-client';

// Reuses the same VITE_API_URL the REST client already uses.
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

let socket: Socket | null = null;

// One shared authenticated socket per session — joins role/user rooms
// server-side (see backend/src/services/socket.ts) so NGO/Volunteer/Admin
// receive SOS alerts in real time without refreshing the page.
export const getSocket = (token: string): Socket => {
  if (socket && socket.connected) return socket;
  if (socket) socket.disconnect();

  socket = io(BASE_URL, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
  });

  return socket;
};

export const disconnectSocket = (): void => {
  socket?.disconnect();
  socket = null;
};
