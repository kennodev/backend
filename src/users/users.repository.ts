import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';

export interface UserRow {
  id: string;
  last_name: string;
  first_names: string;
  phone: string;
  email: string;
  profession: string;
  password_hash: string;
  role: 'delegator' | 'collaborator' | 'admin';
  status: 'active' | 'suspended';
  failed_login_count: number;
  last_failed_at: Date | null;
  locked_until: Date | null;
}

export interface NewUser {
  lastName: string;
  firstNames: string;
  phone: string;
  email: string;
  profession: string;
  passwordHash: string;
  role: 'delegator' | 'collaborator';
}

@Injectable()
export class UsersRepository {
  constructor(private readonly db: DatabaseService) {}

  async create(user: NewUser): Promise<UserRow> {
    const { rows } = await this.db.query<UserRow>(
      `INSERT INTO identity.users
         (last_name, first_names, phone, email, profession, password_hash, role, terms_accepted_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, now())
       RETURNING *`,
      [
        user.lastName,
        user.firstNames,
        user.phone,
        user.email,
        user.profession,
        user.passwordHash,
        user.role,
      ],
    );
    return rows[0];
  }

  async findByEmail(email: string): Promise<UserRow | null> {
    const { rows } = await this.db.query<UserRow>(
      'SELECT * FROM identity.users WHERE lower(email) = $1',
      [email],
    );
    return rows[0] ?? null;
  }

  async saveFailedLogin(id: string, count: number, at: Date, lockedUntil: Date | null) {
    await this.db.query(
      `UPDATE identity.users
       SET failed_login_count = $2, last_failed_at = $3, locked_until = $4, updated_at = now()
       WHERE id = $1`,
      [id, count, at, lockedUntil],
    );
  }

  async resetFailedLogins(id: string) {
    await this.db.query(
      `UPDATE identity.users
       SET failed_login_count = 0, last_failed_at = NULL, locked_until = NULL, updated_at = now()
       WHERE id = $1`,
      [id],
    );
  }
}