// Shared auth contracts: tokens, sessions, and core DTOs
import type { AccountType, IdType } from '../models/user.model.js'; // enum re-use (NodeNext ESM path)

/** JWT payloads kept minimal for token size & reusability */
export type AccessTokenClaims = {
    sub: string;
    sid: string;
    roles?: string[];   // <-- optional
    permsVer?: number;  // <-- optional
    iat: number;
    exp: number;
    iss?: string;
    aud?: string;
  };
  

export type RefreshTokenClaims = {
  sub: string;            // user_id
  sid: string;            // session id (same as access token)
  rot?: string;           // rotation id (to enforce single-use)
  iat: number;
  exp: number;
  iss?: string;
  aud?: string;
};

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  accessExpiresIn: number;   // seconds
  refreshExpiresIn: number;  // seconds
};

export type SessionInfo = {
  sessionId: string;
  userId: string;
  device?: string;
  ip?: string;
  userAgent?: string;
  createdAt: string;     // ISO
  expiresAt: string;     // ISO
  lastRotatedAt?: string;// ISO
};

/** Core Auth DTOs */
export type LoginDto = {
  email: string;
  password: string;
  device?: string;
};

export type RegisterDto = {
  email: string;
  password: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  phoneNumber?: string;
  mobileNumber?: string;
  profileImg?: string;
  houseNumber?: string;
  streetName?: string;
  neighborhoodName?: string;
  city?: string;
  gpsAddress?: string;
  postalAddress?: string;
  country?: string;
  accountType?: AccountType;
  idType?: IdType;
  idNumber?: string;
  idDocument?: string;
  // Contact person for company/institution accounts:
  contactPersonFirstName?: string;
  contactPersonLastName?: string;
  contactPersonPhoneNumber?: string;
};

export type RefreshDto = {
  refreshToken: string;
};

export type ChangePasswordDto = {
  currentPassword: string;
  newPassword: string;
};

export type ForgotPasswordDto = {
  email: string;
};

export type ResetPasswordDto = {
  token: string;
  newPassword: string;
};

/** Standard response envelope (portable across modules) */
export type ApiSuccess<T> = {
  success: true;
  data: T;
};

export type ApiError = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

/** Auth error codes for consistent client handling */
export const AuthErrorCodes = {
  INVALID_CREDENTIALS: 'AUTH_INVALID_CREDENTIALS',
  ACCOUNT_LOCKED: 'AUTH_ACCOUNT_LOCKED',
  TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
  TOKEN_REVOKED: 'AUTH_TOKEN_REVOKED',
  RATE_LIMITED: 'AUTH_RATE_LIMITED',
  NOT_VERIFIED: 'AUTH_NOT_VERIFIED',
  DISABLED: 'AUTH_DISABLED',
} as const;

export type AuthErrorCode = typeof AuthErrorCodes[keyof typeof AuthErrorCodes];

/** Me/Profile response (server → client) */
export type MeResponse = {
  userId: string;          // user.user_id
  email: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  phoneNumber?: string;
  mobileNumber?: string;
  profileImg?: string;
  houseNumber?: string;
  streetName?: string;
  neighborhoodName?: string;
  city?: string;
  gpsAddress?: string;
  postalAddress?: string;
  country?: string;
  accountType: AccountType;
  idType: IdType;
  idNumber?: string;
  idDocument?: string;
  contactPersonFirstName?: string;
  contactPersonLastName?: string;
  contactPersonPhoneNumber?: string;
  jobsCreated: number;
  lastLogin?: string;      // ISO
  roles: string[];         // role names
  // Optionally include permission names for convenience (toggle in controller)
  permissions?: string[];
};
