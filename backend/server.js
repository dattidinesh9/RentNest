import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import authRoutes from './routes/auth.js';
import propertyRoutes from './routes/properties.js';
import userRoutes from './routes/users.js';
import enquiryRoutes from './routes/enquiries.js';
import favouriteRoutes from './routes/favourites.js';
import messageRoutes from './routes/messages.js';
import adminRoutes from './routes/admin.js';
import analyticsRoutes from './routes/analytics.js';
import { User } from './models/index.js';

const app = express();
const port = process.env.PORT || 5002;
const dirname = path.dirname(fileURLToPath(import.meta.url));
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be configured with at least 32 characters.');
}

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(dirname, 'uploads')));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/users', userRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/favourites', favouriteRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use((req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` }));
app.use((err, _req, res, _next) => {
  const isUploadError = err.name === 'MulterError';
  const status = err.status || (isUploadError || ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500);
  const message = isUploadError
    ? err.code === 'LIMIT_FILE_SIZE' ? 'Each image must be 5 MB or smaller.' : 'The uploaded files could not be accepted.'
    : err.message;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 && !err.expose ? 'An unexpected server error occurred.' : message });
});

async function ensureAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;
  const email = ADMIN_EMAIL.toLowerCase();
  if (await User.exists({ email })) return;
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await User.create({ name: ADMIN_NAME || 'RentNest Admin', email, passwordHash, role: 'admin' });
  console.log(`Initial admin account created: ${email}`);
}

async function connectDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/rentnest');
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error;
    console.warn(`MongoDB at ${process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/rentnest'} is unavailable; starting an isolated local database.`);
    const memoryServer = await MongoMemoryServer.create();
    await mongoose.connect(memoryServer.getUri('rentnest'));
  }
}

connectDatabase()
  .then(ensureAdmin)
  .then(() => app.listen(port, () => console.log(`RentNest API listening on ${port}`)))
  .catch((error) => {
    console.error('Unable to connect to MongoDB:', error.message);
    process.exit(1);
  });
