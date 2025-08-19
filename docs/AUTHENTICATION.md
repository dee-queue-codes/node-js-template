# Auth Module — Implementation Guide & cURL Cookbook

This document describes the implemented authentication & authorization flows and provides **ready-to-run cURL examples** for both **macOS/Linux (bash/zsh)** and **Windows PowerShell**.

---

## Contents

1. [Environment & Conventions](#1-environment--conventions)
2. [User Registration (with full profile)](#2-user-registration-full-profile)
3. [Login (lockout policy, audit, roles)](#3-login)
4. [Session + Token Management (refresh, /me, logout, logout-all)](#4-session--token-management)
5. [Forgot / Reset Password (atomic + lockout reset)](#5-forgot--reset-password)
6. [Email Verification (send + verify)](#6-email-verification)
7. [RBAC Admin (roles, permissions, mapping)](#7-rbac-admin)

---

## 1) Environment & Conventions

### Base URL & Common Headers

**macOS/Linux (bash/zsh):**

```bash
# Base API URL
export BASE=${BASE:-http://localhost:3000}

# Reusable header
CT_JSON='Content-Type: application/json'
```

**Windows PowerShell:**

```powershell
# Base API URL
$BASE = $env:BASE; if (-not $BASE) { $BASE = "http://localhost:3000" }

# Reusable header
$CT_JSON = "Content-Type: application/json"
```

---

## 2) User Registration (Full Profile)

### Endpoint

`POST /api/v1/auth/register`

### What it does

* Creates a `users` row (full profile fields supported).
* Creates a `credentials` row with **bcrypt** `password_hash`.
* Logs `"REGISTER"` in `activity_log`.

### Sample payload

```json
{
  "email": "alice@example.com",
  "password": "P@ssw0rd123",
  "firstName": "Alice",
  "lastName": "Admin",
  "accountType": "Individual",
  "idType": "Ghana_Card"
}
```

**macOS/Linux (bash/zsh):**

```bash
curl -s -X POST "$BASE/api/v1/auth/register" \
  -H "$CT_JSON" \
  -d '{
    "email":"alice@example.com",
    "password":"P@ssw0rd123",
    "firstName":"Alice",
    "lastName":"Admin",
    "accountType":"Individual",
    "idType":"Ghana_Card"
  }'
```

**Windows PowerShell:**

```powershell
$body = @{
  email = "alice@example.com"
  password = "P@ssw0rd123"
  firstName = "Alice"
  lastName = "Admin"
  accountType = "Individual"
  idType = "Ghana_Card"
} | ConvertTo-Json

curl.exe -s -X POST "$BASE/api/v1/auth/register" `
  -H $CT_JSON `
  -d $body
```

---

## 3) Login

### Endpoint

`POST /api/v1/auth/login`

### What it does

* Reads credentials **fresh from DB** (raw SQL) to avoid stale entity cache.
* Enforces `is_disabled` + `is_locked`.
* Verifies with bcrypt (`password_hash`).
* On failure: increments `failed_login_attempts`, sets `last_failed_login_attempt`, may set `is_locked` after threshold (per `AuthCfg.lockoutMaxAttempts`).
* On success: resets failure counters, updates `current_login_time` & `last_login_time`.
* Issues **access** & **refresh** tokens + creates **session** (userId, device/ip/UA).
* Resolves user roles via `RbacService`.

**macOS/Linux (bash/zsh):**

```bash
EMAIL='alice@example.com'
PASSWORD='P@ssw0rd123'

LOGIN=$(curl -s -X POST "$BASE/api/v1/auth/login" \
  -H "$CT_JSON" \
  -d '{"email":"'"$EMAIL"'","password":"'"$PASSWORD"'"}')

echo "$LOGIN" | node -p "let o=JSON.parse(fs.readFileSync(0,'utf8')); o.data.tokens.accessToken"
```

**Windows PowerShell:**

```powershell
$EMAIL = "alice@example.com"
$PASSWORD = "P@ssw0rd123"

$login = curl.exe -s -X POST "$BASE/api/v1/auth/login" `
  -H $CT_JSON `
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}"

($login | ConvertFrom-Json).data.tokens.accessToken
```

*Save tokens for later steps:*

**macOS/Linux (bash/zsh):**

```bash
ACCESS=$(echo "$LOGIN"   | node -p "JSON.parse(fs.readFileSync(0,'utf8')).data.tokens.accessToken")
REFRESH=$(echo "$LOGIN"  | node -p "JSON.parse(fs.readFileSync(0,'utf8')).data.tokens.refreshToken")
USER_ID=$(echo "$LOGIN"  | node -p "JSON.parse(fs.readFileSync(0,'utf8')).data.me.userId")
```

**Windows PowerShell:**

```powershell
$loginObj = $login | ConvertFrom-Json
$ACCESS  = $loginObj.data.tokens.accessToken
$REFRESH = $loginObj.data.tokens.refreshToken
$USER_ID = $loginObj.data.me.userId
```

---

## 4) Session + Token Management

### 4.1 Refresh Tokens (rotate refresh, issue new access)

**Endpoint:** `POST /api/v1/auth/refresh`  
**Body:** `{ "refreshToken": "..." }`

**macOS/Linux (bash/zsh):**

```bash
curl -s -X POST "$BASE/api/v1/auth/refresh" \
  -H "$CT_JSON" \
  -d '{"refreshToken":"'"$REFRESH"'"}'
```

**Windows PowerShell:**

```powershell
curl.exe -s -X POST "$BASE/api/v1/auth/refresh" `
  -H $CT_JSON `
  -d "{\"refreshToken\":\"$REFRESH\"}"
```

### 4.2 Get Current User (/me)

**Endpoint:** `GET /api/v1/auth/me` (JWT required)

**macOS/Linux (bash/zsh):**

```bash
curl -s "$BASE/api/v1/auth/me" \
  -H "Authorization: Bearer $ACCESS"
```

**Windows PowerShell:**

```powershell
curl.exe -s "$BASE/api/v1/auth/me" `
  -H "Authorization: Bearer $ACCESS"
```

### 4.3 Logout (current session)

**Endpoint:** `POST /api/v1/auth/logout` (JWT required)

**macOS/Linux (bash/zsh):**

```bash
curl -s -X POST "$BASE/api/v1/auth/logout" \
  -H "Authorization: Bearer $ACCESS"
```

**Windows PowerShell:**

```powershell
curl.exe -s -X POST "$BASE/api/v1/auth/logout" `
  -H "Authorization: Bearer $ACCESS"
```

### 4.4 Logout All Sessions

**Endpoint:** `POST /api/v1/auth/logout-all` (JWT required)

**macOS/Linux (bash/zsh):**

```bash
curl -s -X POST "$BASE/api/v1/auth/logout-all" \
  -H "Authorization: Bearer $ACCESS"
```

**Windows PowerShell:**

```powershell
curl.exe -s -X POST "$BASE/api/v1/auth/logout-all" `
  -H "Authorization: Bearer $ACCESS"
```

---

## 5) Forgot / Reset Password

### 5.1 Forgot Password (issue token via email)

**Endpoint:** `POST /api/v1/auth/forgot-password`  
**Body:** `{ "email": "..." }`  
(Always returns success to avoid email enumeration.)

**macOS/Linux (bash/zsh):**

```bash
curl -s -X POST "$BASE/api/v1/auth/forgot-password" \
  -H "$CT_JSON" \
  -d '{"email":"alice@example.com"}'
```

**Windows PowerShell:**

```powershell
curl.exe -s -X POST "$BASE/api/v1/auth/forgot-password" `
  -H $CT_JSON `
  -d "{\"email\":\"alice@example.com\"}"
```

> The token is stored on the `users` row: `reset_token`, `reset_token_expires` and emailed via the configured mail adapter.

### 5.2 Reset Password (atomic credentials + lockout reset)

**Endpoint:** `POST /api/v1/auth/reset-password`  
**Body:** `{ "token": "<token-from-email>", "newPassword": "..." }`

* Wraps updates in a **transaction**.
* Updates `credentials.password_hash`, clears legacy `password`, and **resets lockout state** (`is_locked=0`, `failed_login_attempts=0`, `lockout_duration=0`, `last_failed_login_attempt=NULL`).
* Clears `users.reset_token` & `users.reset_token_expires`.
* Revokes **all sessions**.

**macOS/Linux (bash/zsh):**

```bash
RESET_TOKEN='PASTE_TOKEN_HERE'
NEWPW="NewP@ssw0rd_$(date +%s)"

curl -s -X POST "$BASE/api/v1/auth/reset-password" \
  -H "$CT_JSON" \
  -d '{"token":"'"$RESET_TOKEN"'","newPassword":"'"$NEWPW""}'
```

**Windows PowerShell:**

```powershell
$RESET_TOKEN = "PASTE_TOKEN_HERE"
$NEWPW = "NewP@ssw0rd_$((Get-Date).ToFileTime())"

curl.exe -s -X POST "$BASE/api/v1/auth/reset-password" `
  -H $CT_JSON `
  -d "{\"token\":\"$RESET_TOKEN\",\"newPassword\":\"$NEWPW\"}"
```

**Verify new login (old password should fail, new should pass):**

**macOS/Linux (bash/zsh):**

```bash
# Old should fail
curl -s -X POST "$BASE/api/v1/auth/login" \
  -H "$CT_JSON" \
  -d '{"email":"alice@example.com","password":"P@ssw0rd123"}'

# New should succeed
curl -s -X POST "$BASE/api/v1/auth/login" \
  -H "$CT_JSON" \
  -d '{"email":"alice@example.com","password":"'"$NEWPW"'"}'
```

**Windows PowerShell:**

```powershell
# Old should fail
curl.exe -s -X POST "$BASE/api/v1/auth/login" `
  -H $CT_JSON `
  -d "{\"email\":\"alice@example.com\",\"password\":\"P@ssw0rd123\"}"

# New should succeed
curl.exe -s -X POST "$BASE/api/v1/auth/login" `
  -H $CT_JSON `
  -d "{\"email\":\"alice@example.com\",\"password\":\"$NEWPW\"}"
```

---

## 6) Email Verification

### 6.1 Send Verification (for logged-in user)

**Endpoint:** `POST /api/v1/auth/send-verification` (JWT required)

* Issues `credentials.verification_token` and sends email.

**macOS/Linux (bash/zsh):**

```bash
curl -s -X POST "$BASE/api/v1/auth/send-verification" \
  -H "Authorization: Bearer $ACCESS"
```

**Windows PowerShell:**

```powershell
curl.exe -s -X POST "$BASE/api/v1/auth/send-verification" `
  -H "Authorization: Bearer $ACCESS"
```

### 6.2 Verify Email

**Endpoint:** `POST /api/v1/auth/verify-email`  
**Body:** `{ "token": "<verification-token>" }`

* Sets `is_verified = true`, clears `verification_token`.

**macOS/Linux (bash/zsh):**

```bash
VERIFY_TOKEN='PASTE_VERIFICATION_TOKEN_HERE'

curl -s -X POST "$BASE/api/v1/auth/verify-email" \
  -H "$CT_JSON" \
  -d '{"token":"'"$VERIFY_TOKEN"'"}'
```

**Windows PowerShell:**

```powershell
$VERIFY_TOKEN = "PASTE_VERIFICATION_TOKEN_HERE"

curl.exe -s -X POST "$BASE/api/v1/auth/verify-email" `
  -H $CT_JSON `
  -d "{\"token\":\"$VERIFY_TOKEN\"}"
```

---

## 7) RBAC Admin

Admin endpoints require the `users:manage` permission; use an **admin** bearer token.

### 7.1 Create Role

**Endpoint:** `POST /api/v1/auth/rbac/roles`  
**Body:** `{ "name": "editor", "description": "..." }`

**macOS/Linux (bash/zsh):**

```bash
curl -s -X POST "$BASE/api/v1/auth/rbac/roles" \
  -H "$CT_JSON" -H "Authorization: Bearer $ADMIN_ACCESS" \
  -d '{"name":"editor","description":""}'
```

**Windows PowerShell:**

```powershell
curl.exe -s -X POST "$BASE/api/v1/auth/rbac/roles" `
  -H $CT_JSON -H "Authorization: Bearer $ADMIN_ACCESS" `
  -d "{\"name\":\"editor\",\"description\":\"\"}"
```

### 7.2 Create Permission

**Endpoint:** `POST /api/v1/auth/rbac/permissions`  
**Body:** `{ "name": "articles:write", "resource":"articles", "action":"write" }`

**macOS/Linux (bash/zsh):**

```bash
curl -s -X POST "$BASE/api/v1/auth/rbac/permissions" \
  -H "$CT_JSON" -H "Authorization: Bearer $ADMIN_ACCESS" \
  -d '{"name":"articles:write","resource":"articles","action":"write"}'
```

**Windows PowerShell:**

```powershell
curl.exe -s -X POST "$BASE/api/v1/auth/rbac/permissions" `
  -H $CT_JSON -H "Authorization: Bearer $ADMIN_ACCESS" `
  -d "{\"name\":\"articles:write\",\"resource\":\"articles\",\"action\":\"write\"}"
```

### 7.3 Map Permission → Role

**Endpoint:** `POST /api/v1/auth/rbac/roles/{roleName}/permissions`  
**Body:** `{ "permissionNames": ["articles:write"] }`

**macOS/Linux (bash/zsh):**

```bash
curl -s -X POST "$BASE/api/v1/auth/rbac/roles/editor/permissions" \
  -H "$CT_JSON" -H "Authorization: Bearer $ADMIN_ACCESS" \
  -d '{"permissionNames":["articles:write"]}'
```

**Windows PowerShell:**

```powershell
curl.exe -s -X POST "$BASE/api/v1/auth/rbac/roles/editor/permissions" `
  -H $CT_JSON -H "Authorization: Bearer $ADMIN_ACCESS" `
  -d "{\"permissionNames\":[\"articles:write\"]}"
```

### 7.4 Map Role → User

**Endpoint:** `POST /api/v1/auth/rbac/users/{userId}/roles`  
**Body:** `{ "roleNames": ["editor"] }`

**macOS/Linux (bash/zsh):**

```bash
curl -s -X POST "$BASE/api/v1/auth/rbac/users/$USER_ID/roles" \
  -H "$CT_JSON" -H "Authorization: Bearer $ADMIN_ACCESS" \
  -d '{"roleNames":["editor"]}'
```

**Windows PowerShell:**

```powershell
curl.exe -s -X POST "$BASE/api/v1/auth/rbac/users/$USER_ID/roles" `
  -H $CT_JSON -H "Authorization: Bearer $ADMIN_ACCESS" `
  -d "{\"roleNames\":[\"editor\"]}"
```

### 7.5 List Roles / Permissions

**macOS/Linux (bash/zsh):**

```bash
# List all roles
curl -s "$BASE/api/v1/auth/rbac/roles" \
  -H "Authorization: Bearer $ADMIN_ACCESS"

# List all permissions
curl -s "$BASE/api/v1/auth/rbac/permissions" \
  -H "Authorization: Bearer $ADMIN_ACCESS"
```

**Windows PowerShell:**

```powershell
# List all roles
curl.exe -s "$BASE/api/v1/auth/rbac/roles" `
  -H "Authorization: Bearer $ADMIN_ACCESS"

# List all permissions
curl.exe -s "$BASE/api/v1/auth/rbac/permissions" `
  -H "Authorization: Bearer $ADMIN_ACCESS"
```

### 7.6 Get User Roles

**Endpoint:** `GET /api/v1/auth/rbac/users/{userId}/roles`

**macOS/Linux (bash/zsh):**

```bash
curl -s "$BASE/api/v1/auth/rbac/users/$USER_ID/roles" \
  -H "Authorization: Bearer $ADMIN_ACCESS"
```

**Windows PowerShell:**

```powershell
curl.exe -s "$BASE/api/v1/auth/rbac/users/$USER_ID/roles" `
  -H "Authorization: Bearer $ADMIN_ACCESS"
```

### 7.7 Get Role Permissions

**Endpoint:** `GET /api/v1/auth/rbac/roles/{name}/permissions`

**macOS/Linux (bash/zsh):**

```bash
curl -s "$BASE/api/v1/auth/rbac/roles/editor/permissions" \
  -H "Authorization: Bearer $ADMIN_ACCESS"
```

**Windows PowerShell:**

```powershell
curl.exe -s "$BASE/api/v1/auth/rbac/roles/editor/permissions" `
  -H "Authorization: Bearer $ADMIN_ACCESS"
```

### 7.8 Delete Role

**Endpoint:** `DELETE /api/v1/auth/rbac/roles/{name}`

**macOS/Linux (bash/zsh):**

```bash
curl -X DELETE "$BASE/api/v1/auth/rbac/roles/editor" \
  -H "Authorization: Bearer $ADMIN_ACCESS"
```

**Windows PowerShell:**

```powershell
curl.exe -X DELETE "$BASE/api/v1/auth/rbac/roles/editor" `
  -H "Authorization: Bearer $ADMIN_ACCESS"
```

### 7.9 Delete Permission

**Endpoint:** `DELETE /api/v1/auth/rbac/permissions/{name}`

**macOS/Linux (bash/zsh):**

```bash
curl -X DELETE "$BASE/api/v1/auth/rbac/permissions/articles:write" \
  -H "Authorization: Bearer $ADMIN_ACCESS"
```

**Windows PowerShell:**

```powershell
curl.exe -X DELETE "$BASE/api/v1/auth/rbac/permissions/articles:write" `
  -H "Authorization: Bearer $ADMIN_ACCESS"
```

### 7.10 Remove User Roles

**Endpoint:** `DELETE /api/v1/auth/rbac/users/{userId}/roles`  
**Body:** `{ "roleNames": ["editor"] }`

**macOS/Linux (bash/zsh):**

```bash
curl -X DELETE "$BASE/api/v1/auth/rbac/users/$USER_ID/roles" \
  -H "$CT_JSON" -H "Authorization: Bearer $ADMIN_ACCESS" \
  -d '{"roleNames":["editor"]}'
```

**Windows PowerShell:**

```powershell
curl.exe -X DELETE "$BASE/api/v1/auth/rbac/users/$USER_ID/roles" `
  -H $CT_JSON -H "Authorization: Bearer $ADMIN_ACCESS" `
  -d "{\"roleNames\":[\"editor\"]}"
```

### 7.11 Remove Role Permissions

**Endpoint:** `DELETE /api/v1/auth/rbac/roles/{name}/permissions`  
**Body:** `{ "permissionNames": ["articles:write"] }`

**macOS/Linux (bash/zsh):**

```bash
curl -X DELETE "$BASE/api/v1/auth/rbac/roles/editor/permissions" \
  -H "$CT_JSON" -H "Authorization: Bearer $ADMIN_ACCESS" \
  -d '{"permissionNames":["articles:write"]}'
```

**Windows PowerShell:**

```powershell
curl.exe -X DELETE "$BASE/api/v1/auth/rbac/roles/editor/permissions" `
  -H $CT_JSON -H "Authorization: Bearer $ADMIN_ACCESS" `
  -d "{\"permissionNames\":[\"articles:write\"]}"
```

---

## Notes & Guarantees

* **Password hashing** uses bcrypt; compare is always against `credentials.password_hash`.
* **Lockout policy**: controlled by `AuthCfg.lockoutMaxAttempts` and cooldown; reset flow clears lockout state.
* **Sessions**: stored in Redis through `SessionService` (per-user set + session hash with TTL tied to refresh token TTL).
* **Tokens**: access/refresh JWTs; refresh rotation on `/refresh`; session revocation on logout/reset.
* **Audit logs**: critical actions recorded in `activity_log`.
* **RBAC**: role & permission mapping tables are maintained; checks are performed via `RbacService`.

---

## Error Responses

All endpoints follow a consistent error response format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      // Additional error-specific details
    }
  }
}
```

Common error codes:
- `AUTH_INVALID_CREDENTIALS`: Invalid email or password
- `AUTH_ACCOUNT_LOCKED`: Account is locked due to too many failed attempts
- `AUTH_ACCOUNT_DISABLED`: Account has been disabled by an administrator
- `AUTH_INVALID_TOKEN`: Invalid or expired token
- `AUTH_INSUFFICIENT_PERMISSIONS`: User lacks required permissions
- `VALIDATION_ERROR`: Request validation failed (check `details` for field-specific errors)

---

## Security Considerations

1. **Password Requirements**:
   - Minimum length: 8 characters
   - Requires at least one uppercase letter, one lowercase letter, one number, and one special character
   - Common passwords are rejected
   - Passwords are never logged or returned in responses

2. **Rate Limiting**:
   - Login attempts are rate-limited to prevent brute force attacks
   - Password reset requests are rate-limited to prevent abuse

3. **Session Management**:
   - Sessions are stored server-side in Redis
   - Each login creates a new session
   - Sessions can be invalidated individually or all at once
   - Inactive sessions expire automatically

4. **Token Security**:
   - Access tokens have a short expiration time (15 minutes by default)
   - Refresh tokens have a longer expiration time (7 days by default) but can be revoked
   - Tokens are signed with a secure secret key

5. **CORS**:
   - Configured to only allow requests from trusted origins
   - Credentials (cookies, authorization headers) are only sent to same-origin by default

---

## Configuration

The authentication module can be configured using environment variables:

```env
# JWT Configuration
JWT_SECRET=your-secret-key
JWT_ACCESS_EXPIRATION_MINUTES=15
JWT_REFRESH_EXPIRATION_DAYS=7
JWT_RESET_PASSWORD_EXPIRATION_MINUTES=10
JWT_VERIFY_EMAIL_EXPIRATION_DAYS=1

# Authentication
AUTH_BCRYPT_SALT_ROUNDS=10
AUTH_LOCKOUT_MAX_ATTEMPTS=5
AUTH_LOCKOUT_DURATION_MINUTES=15

# Session
SESSION_SECRET=your-session-secret
SESSION_TTL_DAYS=7

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Email (for password reset and verification)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USERNAME=user@example.com
SMTP_PASSWORD=your-password
SMTP_FROM=noreply@example.com
```

---

## Database Schema

The authentication module uses the following database tables:

### users
- `id`: UUID (primary key)
- `email`: string (unique)
- `first_name`: string
- `last_name`: string
- `is_verified`: boolean
- `is_disabled`: boolean
- `reset_token`: string (nullable)
- `reset_token_expires`: timestamp (nullable)
- `created_at`: timestamp
- `updated_at`: timestamp

### credentials
- `id`: UUID (primary key)
- `user_id`: UUID (foreign key to users.id)
- `password_hash`: string
- `is_locked`: boolean
- `failed_login_attempts`: integer
- `last_failed_login_attempt`: timestamp (nullable)
- `lockout_duration`: integer (minutes, nullable)
- `current_login_time`: timestamp (nullable)
- `last_login_time`: timestamp (nullable)
- `created_at`: timestamp
- `updated_at`: timestamp

### sessions
- `id`: UUID (primary key)
- `user_id`: UUID (foreign key to users.id)
- `refresh_token`: string
- `user_agent`: string (nullable)
- `ip_address`: string (nullable)
- `is_revoked`: boolean
- `created_at`: timestamp
- `updated_at`: timestamp
- `expires_at`: timestamp

### roles
- `id`: UUID (primary key)
- `name`: string (unique)
- `description`: string (nullable)
- `created_at`: timestamp
- `updated_at`: timestamp

### permissions
- `id`: UUID (primary key)
- `name`: string (unique)
- `resource`: string
- `action`: string
- `created_at`: timestamp
- `updated_at`: timestamp

### user_roles
- `user_id`: UUID (foreign key to users.id)
- `role_id`: UUID (foreign key to roles.id)

### role_permissions
- `role_id`: UUID (foreign key to roles.id)
- `permission_id`: UUID (foreign key to permissions.id)

### activity_log
- `id`: UUID (primary key)
- `user_id`: UUID (foreign key to users.id, nullable)
- `action`: string
- `ip_address`: string (nullable)
- `user_agent`: string (nullable)
- `metadata`: jsonb
- `created_at`: timestamp

---

## Testing

The authentication module includes comprehensive tests. To run them:

```bash
# Run all tests
npm test

# Run only auth module tests
npm test -- src/modules/auth/**/*.test.ts

# Run with coverage
npm run test:cov
```

---

## Troubleshooting

### Common Issues

1. **Login Fails with Invalid Credentials**
   - Verify the email and password are correct
   - Check if the account is locked (`is_locked` in credentials table)
   - Check if the account is disabled (`is_disabled` in users table)

2. **Password Reset Email Not Received**
   - Check the spam/junk folder
   - Verify the email address is correct
   - Check the mail server logs for errors

3. **Session Expires Too Quickly**
   - Verify the JWT access token expiration time
   - Check if the refresh token is being used correctly
   - Verify the Redis TTL settings

4. **Permission Denied**
   - Verify the user has the required roles/permissions
   - Check the RBAC mappings in the database
   - Ensure the JWT token includes the correct claims

### Debugging

To enable debug logging, set the `DEBUG` environment variable:

```bash
DEBUG=auth:* npm start
```

This will log detailed information about authentication and authorization operations.

---

## Changelog

### 1.0.0 (2025-08-16)
- Initial release of the authentication module
- Includes user registration, login, session management, password reset, and RBAC

---

## License

MIT

---

## Support

For support, please open an issue in the repository or contact the development team.
