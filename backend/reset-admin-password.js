import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from './models/index.js';

async function resetAdminPassword() {
  const email = (
    process.env.ADMIN_EMAIL || 'admin@rentnest.local'
  ).toLowerCase();

  const password = process.env.ADMIN_PASSWORD;

  if (!password || password.length < 8) {
    throw new Error('Set ADMIN_PASSWORD with at least 8 characters in .env');
  }

  await mongoose.connect(
    process.env.MONGODB_URI ||
    'mongodb://127.0.0.1:27017/rentnest'
  );

  const passwordHash = await bcrypt.hash(password, 12);

  await User.findOneAndUpdate(
    { email },
    {
      $set: {
        name: process.env.ADMIN_NAME || 'RentNest Admin',
        email,
        passwordHash,
        role: 'admin',
        active: true
      }
    },
    {
      upsert: true,
      new: true,
      runValidators: true
    }
  );

  console.log('Admin password reset successful!');
}

resetAdminPassword()
  .catch((error) => {
    console.error('Password reset failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });