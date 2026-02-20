import db from '../db/index.js';

export type UserRow = {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  avatar_url: string | null;
  role: string;
  stripe_customer_id: string | null;
  stripe_account_id: string | null;
  created_at: string;
  updated_at: string;
};

export type UserInsert = {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  avatar_url?: string | null;
  role?: string;
  stripe_customer_id?: string | null;
  stripe_account_id?: string | null;
};

export const userRepository = {
  async create(data: UserInsert): Promise<UserRow> {
    const [row] = await db('users')
      .insert({
        id: data.id,
        email: data.email,
        password_hash: data.password_hash,
        name: data.name,
        avatar_url: data.avatar_url ?? null,
        role: data.role ?? 'student',
        stripe_customer_id: data.stripe_customer_id ?? null,
        stripe_account_id: data.stripe_account_id ?? null,
      })
      .returning('*');
    return row as UserRow;
  },

  async findById(id: string): Promise<UserRow | undefined> {
    return db('users').where({ id }).first();
  },

  async findByEmail(email: string): Promise<UserRow | undefined> {
    return db('users').where({ email: email.toLowerCase() }).first();
  },

  async update(id: string, data: Partial<Omit<UserInsert, 'id'>>): Promise<UserRow | undefined> {
    const [row] = await db('users').where({ id }).update(data).returning('*');
    return row as UserRow | undefined;
  },
};
