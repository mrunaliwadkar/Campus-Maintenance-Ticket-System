import { Server as SocketIOServer } from 'socket.io';
import { setSocketIo } from './routes/tickets';

/**
 * Initialize Socket.io and pass the instance to route modules that need to emit events.
 */
export const initSocket = (io: SocketIOServer) => {
  // Provide the io instance to ticket routes for emitting events.
  setSocketIo(io);

  // Global listeners (if needed) can be added here.
  io.on('connection', (socket) => {
    console.log('✅ Client connected via Socket.io', socket.id);
    // You could add listeners for client events here.
  });
};
