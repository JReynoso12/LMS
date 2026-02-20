import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { userRepository } from '../repositories/user.repository.js';
import { env } from '../config/env.js';
import type { JwtPayload } from '../middleware/auth.js';

const SALT_ROUNDS = 10;
const secret = () => env.JWT_SECRET || 'dev-secret-change-in-production-min-32-chars';

export const authService = {
  async register(params: { email: string; password: string; name: string; role?: 'student' | 'creator' }) {
    const existing = await userRepository.findByEmail(params.email);
    if (existing) throw new Error('Email already registered');

    const passwordHash = await bcrypt.hash(params.password, SALT_ROUNDS);
    const id = uuidv4();
    const role = params.role ?? 'student';
    await userRepository.create({
      id,
      email: params.email.toLowerCase(),
      password_hash: passwordHash,
      name: params.name,
      role,
    });
    const user = await userRepository.findById(id);
    if (!user) throw new Error('User not found after create');
    const token = this.createToken(user);
    return { user: this.toPublicUser(user), token };
  },

  async login(email: string, password: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new Error('Invalid email or password');
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) throw new Error('Invalid email or password');
    const token = this.createToken(user);
    return { user: this.toPublicUser(user), token };
  },

  createToken(user: { id: string; email: string; role: string }): string {
    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role as 'admin' | 'creator' | 'student',
    };
    const options: jwt.SignOptions = { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] };
    return jwt.sign(payload, secret(), options);
  },

  toPublicUser(row: { id: string; email: string; name: string; avatar_url: string | null; role: string }) {
    return {
      id: row.id,
      email: row.email,
      name: row.name,
      avatarUrl: row.avatar_url,
      role: row.role,
    };
  },
};
