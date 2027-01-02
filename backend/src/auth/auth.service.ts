import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import { DB } from '../db/db.module.js';
import type { Db } from '../db/db.module.js';
import { users } from '../db/schema.js';
import type { LoginInput, SignupInput } from './auth.schemas.js';
import { hashPassword, verifyPassword } from './password.js';

// Everything about a user that may leave the backend. Never the password hash.
const publicUser = { id: users.id, name: users.name, email: users.email };

@Injectable()
export class AuthService {
  // Checked when the email is unknown, so both failures take equally long.
  private readonly dummyHash = hashPassword('no such user');

  constructor(@Inject(DB) private readonly db: Db) {}

  async signup({ name, email, password }: SignupInput) {
    const passwordHash = await hashPassword(password);
    // The unique index decides, so two sign-ups at the same moment can't both win.
    const [user] = await this.db
      .insert(users)
      .values({ name, email, passwordHash })
      .onConflictDoNothing()
      .returning(publicUser);
    if (!user) {
      throw new ConflictException('An account with this email already exists');
    }
    return user;
  }

  async login({ email, password }: LoginInput) {
    const [found] = await this.db
      .select({ ...publicUser, passwordHash: users.passwordHash })
      .from(users)
      .where(eq(sql`lower(${users.email})`, email));
    const ok = await verifyPassword(
      password,
      found?.passwordHash ?? (await this.dummyHash),
    );
    if (!found || !ok) {
      throw new UnauthorizedException('Email or password is incorrect');
    }
    return { id: found.id, name: found.name, email: found.email };
  }

  async getUser(id: string) {
    const [user] = await this.db
      .select(publicUser)
      .from(users)
      .where(eq(users.id, id));
    if (!user) throw new UnauthorizedException('Please log in');
    return user;
  }
}
