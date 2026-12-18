import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import type { UserRow } from '../users/users.repository.js';

@Injectable()
export class SessionsRepository {
  constructor(private readonly db: DatabaseService) {}

  async create(userId: string, tokenHash: string, ttlDays: number) {
    await this.db.query(
      `INSERT INTO identity.sessions (user_id, token_hash, expires_at)
       VALUES ($1, $2, now() + make_interval(days => $3))`,
      [userId, tokenHash, ttlDays],
    );
  }

  async touchAndFindUser(tokenHash: string, ttlDays: number): Promise<UserRow | null> {
    const { rows } = await this.db.query<UserRow>(
      `WITH s AS (
         UPDATE identity.sessions
         SET expires_at = now() + make_interval(days => $2), updated_at = now()
         WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > now()
         RETURNING user_id
       )
       SELECT u.* FROM identity.users u JOIN s ON s.user_id = u.id
       WHERE u.status = 'active'`,
      [tokenHash, ttlDays],
    );
    return rows[0] ?? null;
  }

  async revoke(tokenHash: string) {
    await this.db.query(
      'UPDATE identity.sessions SET revoked_at = now(), updated_at = now() WHERE token_hash = $1',
      [tokenHash],
    );
  }
}