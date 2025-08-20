/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, test, expect, beforeAll, beforeEach, jest } from '@jest/globals';
import type { DataSource, ObjectLiteral, Repository } from 'typeorm';

/**
 * IMPORTANT (ESM + Jest): mock modules that cause side effects BEFORE importing AuthService.
 * We stub TokenService so jwt.util.ts (TTL parsing) never runs.
 */

// Deterministic crypto
jest.unstable_mockModule('node:crypto', () => ({
  default: {},
  randomUUID: jest.fn(() => 'uuid-fixed-1111'),
  randomBytes: jest.fn(() => ({
    toString: (enc: string) => (enc === 'hex' ? 'hex-fixed-token' : 'bytes'),
  })),
}));

// Auth config
jest.unstable_mockModule(
  '../../../../src/modules/auth/config/auth.config.js',
  () => ({
    AuthCfg: { lockoutMaxAttempts: 3, lockoutCooldownMs: 300000 },
  })
);

// Mail adapter
jest.unstable_mockModule(
  '../../../../src/modules/auth/adapters/console-mail.adapter.js',
  () => ({ ConsoleMailAdapter: class {} })
);

// Entities (break circular decorators safely)
jest.unstable_mockModule(
  '../../../../src/modules/auth/models/user.model.js',
  () => ({ User: class User {} })
);
jest.unstable_mockModule(
  '../../../../src/modules/auth/models/credentials.model.js',
  () => ({ Credentials: class Credentials {} })
);
jest.unstable_mockModule(
  '../../../../src/modules/auth/models/activity-log.model.js',
  () => ({ ActivityLog: class ActivityLog {} })
);

// CRITICAL: Stub TokenService so it doesn't import jwt.util.ts
jest.unstable_mockModule(
  '../../../../src/modules/auth/services/token.service.js',
  () => ({
    TokenService: class TokenService {
      issueForLogin() {}
      rotateRefreshToken() {}
      revokeSession() {}
      revokeAll() {}
    },
  })
);

// Only import AuthService AFTER all mocks are set
let AuthService: any;
let hashPassword: (pwd: string) => Promise<string>;
beforeAll(async () => {
  ({ AuthService } = await import('../../../../src/modules/auth/services/auth.service.js'));
  // use the REAL password util (so verifyPassword works as in prod)
  ({ hashPassword } = await import('../../../../src/modules/auth/utils/password.util.js'));
});

// ---------- Helper: Repository mock that matches TypeORM signatures ----------
type RepoMock<T extends ObjectLiteral> = jest.Mocked<Repository<T>>;

function mockRepo<T extends ObjectLiteral>(): RepoMock<T> {
  const repo: Partial<Repository<T>> = {};

  // create(): T | T[]
  repo.create = (jest.fn(((entity?: any) => {
    if (Array.isArray(entity)) return entity as T[];
    if (entity !== undefined) return entity as T;
    return {} as T;
  })) as unknown) as Repository<T>['create'];

  // save(entity|entities): Promise<entity|entities>
  repo.save = (jest.fn(async (arg: any) => arg) as unknown) as Repository<T>['save'];

  // findOne(options): Promise<T | null>
  repo.findOne = (jest.fn(async (_opts?: any) => null) as unknown) as Repository<T>['findOne'];

  // findOneByOrFail(where): Promise<T>
  repo.findOneByOrFail = (jest.fn(async (_where: any) => ({} as T)) as unknown) as Repository<T>['findOneByOrFail'];

  return repo as RepoMock<T>;
}

// -------------------------- Tests --------------------------
describe('AuthService', () => {
  let authService: InstanceType<typeof AuthService>;
  let mockDataSource: jest.Mocked<DataSource>;
  let userRepo: RepoMock<any>;
  let credsRepo: RepoMock<any>;
  let logsRepo: RepoMock<any>;

  // Simple collaborator mocks (we don't need their classes)
  const rbac = { getUserRoles: jest.fn() } as any;
  const sessions = {} as any;
  const tokens = {
    issueForLogin: jest.fn(),
    rotateRefreshToken: jest.fn(),
    revokeSession: jest.fn(),
    revokeAll: jest.fn(),
  } as any;
  const mailer = { send: jest.fn() };

  beforeEach(() => {
    jest.resetAllMocks();

    userRepo  = mockRepo<any>();
    credsRepo = mockRepo<any>();
    logsRepo  = mockRepo<any>();

    mockDataSource = {
      getRepository: jest.fn().mockImplementation((entity: any) => {
        switch (entity?.name) {
          case 'User': return userRepo;
          case 'Credentials': return credsRepo;
          case 'ActivityLog': return logsRepo;
          default: throw new Error(`Unknown repository for ${entity?.name}`);
        }
      }),
      query: jest.fn(),
      createQueryRunner: jest.fn(() => ({
        connect: jest.fn(),
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        rollbackTransaction: jest.fn(),
        release: jest.fn(),
        query: jest.fn(),
      })),
    } as any;

    authService = new AuthService(
      mockDataSource,
      rbac,
      sessions,
      tokens
    );
    (authService as any).mailer = mailer;
  });

  describe('register', () => {
    test('should successfully register a new user', async () => {
      const registerDto = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      };

      const user = {
        user_id: 'uuid-fixed-1111',
        email: registerDto.email,
        firstName: registerDto.firstName,
        lastName: registerDto.lastName,
        accountType: 'PERSONAL',
        idType: 'NATIONAL_ID',
        jobsCreated: 0,
      };

      (userRepo.create as any).mockReturnValue(user);
      (userRepo.save as any).mockResolvedValue(user);

      (credsRepo.create as any).mockImplementation((p?: any) => (Array.isArray(p) ? p : (p ?? {})));
      (credsRepo.save as any).mockResolvedValue({});

      (logsRepo.create as any).mockImplementation((p?: any) => (Array.isArray(p) ? p : (p ?? {})));
      (logsRepo.save as any).mockResolvedValue({});

      rbac.getUserRoles.mockResolvedValue(['user']);

      const result = await authService.register(registerDto as any);

      // Don't assert user_id in the create() payload (service sets it internally;
      // our mock return supplies it for downstream use).
      expect(userRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
        })
      );

      // The passwordHash is real (bcrypt). Just assert it's a string.
      expect(credsRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'test@example.com',
          passwordHash: expect.any(String),
          isVerified: true,
        })
      );

      // Response includes the uuid we fixed
      expect(result).toEqual(
        expect.objectContaining({
          userId: 'uuid-fixed-1111',
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
          roles: ['user'],
        })
      );
    });
  });

  describe('login', () => {
    test('should successfully log in with valid credentials', async () => {
      const loginDto = { email: 'test@example.com', password: 'password123' };

      // Make a REAL bcrypt hash so verifyPassword (real) returns true
      const realHash = await hashPassword(loginDto.password);

      // SELECT ... JOIN ...
      mockDataSource.query.mockResolvedValueOnce([
        {
          id: 7,
          email: loginDto.email,
          passwordHash: realHash,
          isDisabled: 0,
          isLocked: 0,
          failedLoginAttempts: 0,
          lockoutDuration: 0,
          userId: 'uuid-fixed-1111',
        },
      ]);

      // UPDATE credentials (reset counters)
      mockDataSource.query.mockResolvedValueOnce(undefined);

      rbac.getUserRoles.mockResolvedValue(['user']);
      tokens.issueForLogin.mockResolvedValue({
        tokens: {
          accessToken: 'acc',
          refreshToken: 'ref',
          accessExpiresIn: 900,
          refreshExpiresIn: 2592000,
        },
        session: {
          sessionId: 'sess-1',
          userId: 'uuid-fixed-1111',
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      });

      (userRepo.findOneByOrFail as any).mockResolvedValue({
        user_id: 'uuid-fixed-1111',
        email: loginDto.email,
        accountType: 'PERSONAL',
        idType: 'NATIONAL_ID',
        jobsCreated: 0,
      });

      const result = await authService.login(loginDto as any, {});

      expect(mockDataSource.query).toHaveBeenCalledWith(expect.stringContaining('SELECT'), [loginDto.email]);
      expect(tokens.issueForLogin).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 'uuid-fixed-1111', roles: ['user'] })
      );
      expect(result).toEqual(
        expect.objectContaining({
          tokens: expect.objectContaining({ accessToken: 'acc', refreshToken: 'ref' }),
          session: expect.objectContaining({ sessionId: 'sess-1' }),
          me: expect.objectContaining({
            userId: 'uuid-fixed-1111',
            email: 'test@example.com',
            roles: ['user'],
          }),
        })
      );
    });
  });
});
