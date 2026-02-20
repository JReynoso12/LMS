import db from './index.js';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

async function seed() {
  const adminId = uuidv4();
  const hash = await bcrypt.hash('admin123', 10);
  await db('users').insert({
    id: adminId,
    email: 'admin@lms.local',
    password_hash: hash,
    name: 'Admin',
    role: 'admin',
  }).onConflict('email').ignore();
  console.log('Seed: admin@lms.local / admin123');
}

seed()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
