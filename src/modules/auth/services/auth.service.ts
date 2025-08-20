// src/modules/auth/services/auth.service.ts
import { randomUUID, randomBytes } from 'node:crypto';
import type { DataSource, Repository } from 'typeorm';

import { User } from '../models/user.model.js';
import { Credentials } from '../models/credentials.model.js';
import { ActivityLog } from '../models/activity-log.model.js';

import { RbacService } from './rbac.service.js';
import { SessionService } from './session.service.js';
import { TokenService } from './token.service.js';

import { verifyPassword, hashPassword } from '../utils/password.util.js';
import type { LoginDto, RegisterDto, MeResponse } from '../types/auth.types.js';
import { AuthCfg } from '../config/auth.config.js';

import { ConsoleMailAdapter } from '../adapters/console-mail.adapter.js';
import type { MailPort } from '../ports/mail.port.js';

//// --- DEBUG LOGGING --- ////
const DEBUG_AUTH = process.env.DEBUG_AUTH === '1';
function dlog(...args: any[]) {
  if (DEBUG_AUTH) console.log('[auth:debug]', ...args);
}
function hashHead(h?: string) {
  return h ? `${h.slice(0, 12)}…` : '(nil)';
}

export class AuthService {
  private users: Repository<User>;
  private creds: Repository<Credentials>;
  private logs: Repository<ActivityLog>;
  private mailer: MailPort = new ConsoleMailAdapter();

  constructor(
    private ds: DataSource,
    private rbac: RbacService,
    private sessions: SessionService,
    private tokens: TokenService
  ) {
    this.users = ds.getRepository(User);
    this.creds = ds.getRepository(Credentials);
    this.logs = ds.getRepository(ActivityLog);
  }

  private async log(userId: string | undefined, action: string, message?: string) {
    const payload: Partial<ActivityLog> = {
      loggableType: 'User',
      ...(userId !== undefined ? { loggableId: userId } : {}),
      ...(action !== undefined ? { action } : {}),
      ...(message !== undefined ? { message } : {}),
    };
    const entry = this.logs.create(payload);
    await this.logs.save(entry);
  }

  /** Register a new user */
  async register(input: RegisterDto): Promise<MeResponse> {
    const user = this.users.create({
      user_id: randomUUID(),
      email: input.email,
      ...(input.firstName !== undefined ? { firstName: input.firstName } : {}),
      ...(input.middleName !== undefined ? { middleName: input.middleName } : {}),
      ...(input.lastName !== undefined ? { lastName: input.lastName } : {}),
      ...(input.phoneNumber !== undefined ? { phoneNumber: input.phoneNumber } : {}),
      ...(input.mobileNumber !== undefined ? { mobileNumber: input.mobileNumber } : {}),
      ...(input.profileImg !== undefined ? { profileImg: input.profileImg } : {}),
      ...(input.houseNumber !== undefined ? { houseNumber: input.houseNumber } : {}),
      ...(input.streetName !== undefined ? { streetName: input.streetName } : {}),
      ...(input.neighborhoodName !== undefined ? { neighborhoodName: input.neighborhoodName } : {}),
      ...(input.city !== undefined ? { city: input.city } : {}),
      ...(input.gpsAddress !== undefined ? { gpsAddress: input.gpsAddress } : {}),
      ...(input.postalAddress !== undefined ? { postalAddress: input.postalAddress } : {}),
      ...(input.country !== undefined ? { country: input.country } : {}),
      ...(input.accountType !== undefined ? { accountType: input.accountType } : {}),
      ...(input.idType !== undefined ? { idType: input.idType } : {}),
      ...(input.idNumber !== undefined ? { idNumber: input.idNumber } : {}),
      ...(input.idDocument !== undefined ? { idDocument: input.idDocument } : {}),
      ...(input.contactPersonFirstName !== undefined ? { contactPersonFirstName: input.contactPersonFirstName } : {}),
      ...(input.contactPersonLastName !== undefined ? { contactPersonLastName: input.contactPersonLastName } : {}),
      ...(input.contactPersonPhoneNumber !== undefined ? { contactPersonPhoneNumber: input.contactPersonPhoneNumber } : {}),
    });
    await this.users.save(user);

    const cred = this.creds.create({
      user,
      email: input.email,
      password: '', // legacy column if present
      passwordHash: await hashPassword(input.password),
      isVerified: true,
      isDisabled: false,
      isLocked: false,
      failedLoginAttempts: 0,
      lockoutDuration: 0,
    });
    await this.creds.save(cred);

    await this.log(user.user_id, 'REGISTER', `User registered: ${user.email}`);

    const roles = await this.rbac.getUserRoles(user.user_id);
    const registerResponse = this.toMe(user, roles);
    console.log("[Reg Response] ", registerResponse)
    return registerResponse
  }

  /** Login */
  async login(
    input: LoginDto,
    ctx: { ip?: string; userAgent?: string; device?: string }
  ): Promise<{
    tokens: { accessToken: string; refreshToken: string; accessExpiresIn: number; refreshExpiresIn: number };
    session: { sessionId: string; userId: string; createdAt: string; expiresAt: string; lastRotatedAt?: string; device?: string; ip?: string; userAgent?: string };
    me: MeResponse;
  }> {
    const rows = await this.ds.query<any[]>(
      `
      SELECT c.id,
             c.email,
             c.password_hash                AS passwordHash,
             c.is_disabled                  AS isDisabled,
             c.is_locked                    AS isLocked,
             c.failed_login_attempts        AS failedLoginAttempts,
             c.lockout_duration             AS lockoutDuration,
             c.last_failed_login_attempt    AS lastFailedLoginAttempt,
             c.current_login_time           AS currentLoginTime,
             c.last_login_time              AS lastLoginTime,
             u.user_id                      AS userId
        FROM credentials c
        JOIN users u ON u.user_id = c.user_id
       WHERE c.email = ?
       LIMIT 1
      `,
      [input.email]
    );

    const rec = rows[0];
    if (!rec) {
      await this.log(undefined, 'LOGIN_FAIL', `Unknown email: ${input.email}`);
      throw new Error('AUTH_INVALID_CREDENTIALS');
    }
    if (rec.isDisabled) {
      await this.log(rec.userId, 'LOGIN_FAIL', 'Account disabled');
      throw new Error('AUTH_DISABLED');
    }
    if (rec.isLocked) {
      await this.log(rec.userId, 'LOGIN_FAIL', 'Account locked');
      throw new Error('AUTH_ACCOUNT_LOCKED');
    }

    const ok = await verifyPassword(input.password, rec.passwordHash);
    if (!ok) {
      const attempts = (rec.failedLoginAttempts ?? 0) + 1;
      const toLock = attempts >= AuthCfg.lockoutMaxAttempts;
      const newLockout = toLock ? Math.max(AuthCfg.lockoutCooldownMs, rec.lockoutDuration ?? 0) : rec.lockoutDuration ?? 0;

      await this.ds.query(
        `
        UPDATE credentials
           SET failed_login_attempts = ?,
               last_failed_login_attempt = NOW(),
               is_locked = ?,
               lockout_duration = ?
         WHERE id = ?
        `,
        [attempts, toLock ? 1 : 0, newLockout, rec.id]
      );

      await this.log(rec.userId, 'LOGIN_FAIL', 'Bad password');
      throw new Error('AUTH_INVALID_CREDENTIALS');
    }

    await this.ds.query(
      `
      UPDATE credentials
         SET failed_login_attempts = 0,
             is_locked = 0,
             last_login_time = COALESCE(current_login_time, NOW()),
             current_login_time = NOW()
       WHERE id = ?
      `,
      [rec.id]
    );

    const roles = await this.rbac.getUserRoles(rec.userId);
    const sessionParams = { userId: rec.userId, ...ctx };
    const issue = await this.tokens.issueForLogin({ ...sessionParams, roles });

    await this.log(rec.userId, 'LOGIN_SUCCESS', `Session ${issue.session.sessionId}`);

    const user = await this.users.findOneByOrFail({ user_id: rec.userId as any });
    const loginResponse = { tokens: issue.tokens, session: issue.session, me: this.toMe(user, roles) };
    console.log("[Login Response] ", loginResponse)
    return loginResponse;
  }

  /** Forgot password */
  async forgotPassword(email: string): Promise<void> {
    const cred = await this.creds.findOne({ where: { email }, relations: ['user'] });
    if (!cred?.user) return; // no-op

    const token = randomBytes(32).toString('hex');
    const expiresMs = Number(process.env.PASSWORD_RESET_TOKEN_EXPIRY_MS ?? 3600000);
    cred.user.resetToken = token as any;
    cred.user.resetTokenExpires = new Date(Date.now() + expiresMs) as any;
    await this.users.save(cred.user);

    const resetUrl = `${process.env.FE_BASE_URL ?? 'http://localhost:3000'}/reset-password?token=${token}`;
    await this.mailer.send(
      cred.email,
      'Reset your password',
      `<p>You requested a password reset.</p><p><a href="${resetUrl}">Click here to reset</a> (valid for ${Math.round(expiresMs / 60000)} minutes).</p>`
    );

    await this.log(cred.user.user_id, 'FORGOT_PASSWORD', 'Reset token issued');
  }

  /** Reset password */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    const user = await this.users.findOne({ where: { resetToken: token as any } });
    if (!user || !user.resetTokenExpires || user.resetTokenExpires.getTime() < Date.now()) {
      throw new Error('RESET_TOKEN_INVALID');
    }

    const newHash = await hashPassword(newPassword);
    dlog('resetPassword: newHash=', hashHead(newHash));

    const queryRunner = this.ds.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.query(
        `
        UPDATE credentials
           SET password_hash = ?,
               password = '',
               is_locked = 0,
               failed_login_attempts = 0,
               lockout_duration = 0,
               last_failed_login_attempt = NULL,
               updated_at = NOW()
         WHERE user_id = ?
        `,
        [newHash, user.user_id]
      );

      await queryRunner.query(
        `
        UPDATE users
           SET reset_token = NULL,
               reset_token_expires = NULL,
               updated_at = NOW()
         WHERE user_id = ?
        `,
        [user.user_id]
      );

      await this.log(user.user_id, 'RESET_PASSWORD', 'Password changed, sessions revoked');
      await queryRunner.commitTransaction();

      const [updatedCreds] = await this.ds.query(
        `SELECT is_locked, failed_login_attempts, password_hash FROM credentials WHERE user_id = ?`,
        [user.user_id]
      );
      dlog('resetPassword: post-update state', updatedCreds);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      console.error('[resetPassword] Error:', err);
      throw new Error('PASSWORD_RESET_FAILED');
    } finally {
      await queryRunner.release();
    }

    try {
      await this.tokens.revokeAll(user.user_id);
    } catch (err) {
      console.error('[resetPassword] revokeAll failed:', err);
    }
  }

  /** Email verification */
  async sendVerification(userId: string): Promise<void> {
    const cred = await this.creds.findOne({ where: { user: { user_id: userId } }, relations: ['user'] });
    if (!cred?.user) throw new Error('USER_NOT_FOUND');
    if (cred.isVerified) return;

    cred.verificationToken = randomBytes(24).toString('hex') as any;
    await this.creds.save(cred);

    const verifyUrl = `${process.env.FE_BASE_URL ?? 'http://localhost:3000'}/verify-email?token=${cred.verificationToken}`;
    await this.mailer.send(cred.email, 'Verify your email', `<p>Click <a href="${verifyUrl}">here</a> to verify your email.</p>`);
    await this.log(userId, 'SEND_VERIFICATION', 'Verification token issued');
  }

  async verifyEmail(token: string): Promise<void> {
    const cred = await this.creds.findOne({ where: { verificationToken: token as any }, relations: ['user'] });
    if (!cred?.user) throw new Error('VERIFY_TOKEN_INVALID');

    cred.isVerified = true;
    cred.verificationToken = null as any;
    await this.creds.save(cred);
    await this.log(cred.user.user_id, 'VERIFY_EMAIL', 'Email verified');
  }

  /** Token/session helpers */
  async refresh(refreshToken: string, userId: string) {
    const roles = await this.rbac.getUserRoles(userId);
    const rotated = await this.tokens.rotateRefreshToken(refreshToken, roles);
    await this.log(userId, 'TOKEN_REFRESH', `Session ${rotated.sessionId}`);
    return rotated;
  }

  async logout(sessionId: string, userId: string) {
    await this.tokens.revokeSession(sessionId);
    await this.log(userId, 'LOGOUT', `Session ${sessionId}`);
  }

  async logoutAll(userId: string) {
    await this.tokens.revokeAll(userId);
    await this.log(userId, 'LOGOUT_ALL', 'All sessions revoked');
  }

  async me(userId: string): Promise<MeResponse> {
    const user = await this.users.findOne({ where: { user_id: userId as any }, relations: ['roles', 'roles.permissions'] });
    if (!user) throw new Error('USER_NOT_FOUND');
    const roles = await this.rbac.getUserRoles(user.user_id);
    return this.toMe(user, roles);
  }

  private toMe(u: User, roles: string[]): MeResponse {
    return {
      userId: u.user_id,
      email: u.email,
      roles, // Required
      accountType: u.accountType, // Required
      idType: u.idType, // Required
      jobsCreated: u.jobsCreated ?? 0, // Required, default to 0 if undefined
      
      // Optional fields with undefined checks
      ...(u.firstName && { firstName: u.firstName }),
      ...(u.middleName && { middleName: u.middleName }),
      ...(u.lastName && { lastName: u.lastName }),
      ...(u.phoneNumber && { phoneNumber: u.phoneNumber }),
      ...(u.mobileNumber && { mobileNumber: u.mobileNumber }),
      ...(u.profileImg && { profileImg: u.profileImg }),
      ...(u.houseNumber && { houseNumber: u.houseNumber }),
      ...(u.streetName && { streetName: u.streetName }),
      ...(u.neighborhoodName && { neighborhoodName: u.neighborhoodName }),
      ...(u.city && { city: u.city }),
      ...(u.gpsAddress && { gpsAddress: u.gpsAddress }),
      ...(u.postalAddress && { postalAddress: u.postalAddress }),
      ...(u.country && { country: u.country }),
      ...(u.idNumber && { idNumber: u.idNumber }),
      ...(u.idDocument && { idDocument: u.idDocument }),
      ...(u.contactPersonFirstName && { contactPersonFirstName: u.contactPersonFirstName }),
      ...(u.contactPersonLastName && { contactPersonLastName: u.contactPersonLastName }),
      ...(u.contactPersonPhoneNumber && { contactPersonPhoneNumber: u.contactPersonPhoneNumber }),
      ...(u.lastLogin !== undefined ? { lastLogin: u.lastLogin as any } : {}),
    };
  }
}
