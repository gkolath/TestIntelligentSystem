import express from 'express';
import cors from 'cors';
import http from 'http';
import dotenv from 'dotenv';
import { initDb } from './db/database';
import { initWebSocket } from './websocket';
import runsRouter from './routes/runs';
import testsRouter from './routes/tests';
import metricsRouter from './routes/metrics';
import aiRouter from './routes/ai';
import logsRouter from './routes/logs';

dotenv.config();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json());

// Request logger
app.use((req, _res, next) => {
  console.log(`[API] ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/runs', runsRouter);
app.use('/api/tests', testsRouter);
app.use('/api/metrics', metricsRouter);
app.use('/api/ai', aiRouter);
app.use('/api/logs', logsRouter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', version: '1.0.0', timestamp: new Date().toISOString() });
});

// Init DB + WebSocket
initDb();
initWebSocket(server);

server.listen(PORT, () => {
  console.log(`\n🚀 NQEF Backend running on http://localhost:${PORT}`);
  console.log(`📡 WebSocket on ws://localhost:${PORT}/ws`);
  console.log(`📊 API: http://localhost:${PORT}/api/health\n`);
});
