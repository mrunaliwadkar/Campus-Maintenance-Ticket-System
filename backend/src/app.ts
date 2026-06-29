import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { json, urlencoded } from 'express';
import mongoose from 'mongoose';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import authRouter from './routes/auth';
import ticketsRouter from './routes/tickets';
import { initSocket } from './socket';

dotenv.config();

const app = express();
app.use(cors());
app.use(json());
app.use(urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRouter);
app.use('/api/tickets', ticketsRouter);
import analyticsRouter from './routes/analytics';
app.use('/api/analytics', analyticsRouter);

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

const PORT = 5000;

const server = http.createServer(app);
const io = new SocketIOServer(server, { cors: { origin: '*', methods: ['GET', 'POST'] } });
initSocket(io);

async function start() {
  try {
    if (process.env.NODE_ENV !== 'production') {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      await mongoose.connect(uri);
      console.log('In‑memory MongoDB connected');
    } else {
      const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/campus-maintenance';
      await mongoose.connect(mongoUri);
      console.log('MongoDB connected');
    }
    server.listen(PORT, () => console.log(`🚀 Server listening on port ${PORT}`));
  } catch (err) {
    console.error('Startup error:', err);
    process.exit(1);
  }
}

start();

export default server;
