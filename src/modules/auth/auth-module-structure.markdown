# Authentication Module Folder Structure

The Authentication Module is designed to be scalable, reusable, and compatible with the enterprise Node.js starter project. It supports JWT authentication, role-based access control (RBAC), permission management, password hashing, session management, user profile management, and social authentication support. Below is the folder structure for the `src/modules/auth/` directory, with descriptions of each file's purpose.

## Folder Structure

```
src/modules/auth/
├── controllers/                     # Route handlers for API endpoints
│   ├── auth.controller.ts           # Handles authentication-related endpoints (login, logout, refresh token)
│   ├── user.controller.ts           # Handles user management endpoints (create, update, delete, profile)
│   └── social-auth.controller.ts    # Handles social authentication endpoints (OAuth callbacks)
├── services/                        # Business logic for authentication and user management
│   ├── auth.service.ts              # Core authentication logic (JWT, login, session management)
│   ├── user.service.ts              # User management logic (CRUD, profile updates)
│   ├── role.service.ts              # Role management logic (CRUD for roles)
│   ├── permission.service.ts        # Permission management logic (CRUD for permissions)
│   └── social-auth.service.ts       # Social authentication logic (OAuth providers)
├── models/                          # TypeORM entities (already provided)
│   ├── user.model.ts                # User entity (existing)
│   ├── role.model.ts                # Role entity (existing)
│   ├── permission.model.ts          # Permission entity (existing)
│   ├── credentials.model.ts         # Credentials entity (existing)
│   ├── group.model.ts               # Group entity (existing)
│   ├── user-group.model.ts          # User-Group relationship entity (existing)
│   ├── user-group-permission.model.ts # User-Group-Permission relationship entity (existing)
│   └── activity-log.model.ts        # Activity log entity (existing)
├── middleware/                      # Authentication and authorization middleware
│   ├── jwt-auth.middleware.ts       # Verifies JWT tokens
│   ├── rbac.middleware.ts           # Enforces role-based access control
│   ├── session.middleware.ts        # Manages session validation
│   └── rate-limit.middleware.ts     # Applies rate limiting for security
├── types/                           # TypeScript types, interfaces, and DTOs
│   ├── auth.types.ts                # DTOs for authentication (e.g., LoginDto, RegisterDto)
│   ├── user.types.ts                # DTOs for user management (e.g., UserCreateDto, UserUpdateDto)
│   ├── role.types.ts                # DTOs for role management
│   ├── permission.types.ts          # DTOs for permission management
│   └── social-auth.types.ts         # Types for social authentication
├── routes/                          # Express route definitions
│   ├── auth.routes.ts               # Authentication routes (login, logout, refresh)
│   ├── user.routes.ts               # User management routes (CRUD, profile)
│   └── social-auth.routes.ts        # Social authentication routes (OAuth endpoints)
├── utils/                           # Utility functions specific to auth module
│   ├── jwt.utils.ts                 # JWT token generation and validation
│   ├── password.utils.ts            # Password hashing and verification
│   └── oauth.utils.ts               # OAuth helper functions for social auth
├── index.ts                         # Module entry point (exports routes, services, etc.)
└── auth.config.ts                   # Module-specific configuration (e.g., OAuth providers, JWT settings)
```

## File Descriptions

### Controllers
- **auth.controller.ts**: Handles HTTP requests for authentication endpoints (e.g., `/login`, `/logout`, `/refresh-token`). Uses `auth.service.ts` for business logic.
- **user.controller.ts**: Manages user-related endpoints (e.g., `/users`, `/users/:id`, `/profile`). Handles CRUD operations and profile updates.
- **social-auth.controller.ts**: Manages social authentication callbacks (e.g., `/auth/google/callback`, `/auth/facebook/callback`).

### Services
- **auth.service.ts**: Contains logic for JWT authentication, session management, and token refresh. Integrates with `credentials.model.ts` for password validation.
- **user.service.ts**: Manages user CRUD operations, profile updates, and user-related business logic. Uses `user.model.ts` and `credentials.model.ts`.
- **role.service.ts**: Handles role creation, updating, and assignment. Uses `role.model.ts`.
- **permission.service.ts**: Manages permission creation and assignment. Uses `permission.model.ts`.
- **social-auth.service.ts**: Implements OAuth flows for social authentication providers (e.g., Google, Facebook).

### Models
- **user.model.ts**: Defines the `User` entity with fields for user data and relationships (roles, credentials). Already provided.
- **role.model.ts**: Defines the `Role` entity with RBAC support. Already provided.
- **permission.model.ts**: Defines the `Permission` entity for permission management. Already provided.
- **credentials.model.ts**: Stores user credentials (email, password hash). Already provided.
- **group.model.ts**: Defines groups for user grouping. Already provided.
- **user-group.model.ts**: Manages user-group relationships. Already provided.
- **user-group-permission.model.ts**: Links groups to permissions. Already provided.
- **activity-log.model.ts**: Tracks user activities for auditing. Already provided.

### Middleware
- **jwt-auth.middleware.ts**: Verifies JWT tokens in incoming requests and attaches user data to the request object.
- **rbac.middleware.ts**: Enforces role-based access control by checking user roles and permissions.
- **session.middleware.ts**: Validates and manages user sessions (e.g., using Redis or database).
- **rate-limit.middleware.ts**: Applies rate limiting to prevent brute-force attacks on authentication endpoints.

### Types
- **auth.types.ts**: Defines DTOs for authentication (e.g., `LoginDto`, `RegisterDto`, `TokenResponse`).
- **user.types.ts**: Defines DTOs for user operations (e.g., `UserCreateDto`, `UserUpdateDto`).
- **role.types.ts**: Defines DTOs for role operations (e.g., `RoleCreateDto`).
- **permission.types.ts**: Defines DTOs for permission operations (e.g., `PermissionCreateDto`).
- **social-auth.types.ts**: Defines types for social authentication (e.g., OAuth provider configurations).

### Routes
- **auth.routes.ts**: Defines Express routes for authentication endpoints (e.g., POST `/login`, POST `/logout`).
- **user.routes.ts**: Defines routes for user management (e.g., GET `/users`, PATCH `/profile`).
- **social-auth.routes.ts**: Defines routes for social authentication (e.g., GET `/auth/google`).

### Utils
- **jwt.utils.ts**: Provides functions for generating and verifying JWT tokens.
- **password.utils.ts**: Handles password hashing and verification using `bcrypt`.
- **oauth.utils.ts**: Contains helper functions for OAuth flows (e.g., token exchange, user info retrieval).

### Other Files
- **index.ts**: Exports the module's router, services, and other public interfaces for use in the main application.
- **auth.config.ts**: Defines module-specific configurations (e.g., JWT secret, OAuth provider settings, session timeout).

## Notes
- **Scalability**: The modular structure allows the auth module to be extracted and reused in other Node.js projects by copying the `auth` folder and its dependencies.
- **TypeORM**: The existing models (`user.model.ts`, etc.) use TypeORM, ensuring database compatibility (MySQL, SQLite, etc.) as per `node-starter-markdown.md`.
- **Security**: Password hashing is handled in `credentials.model.ts` using `bcrypt`. JWT and session management will be implemented in services and middleware.
- **Social Authentication**: The `social-auth` components support OAuth providers like Google and Facebook, configurable via `auth.config.ts`.
- **RBAC**: Role and permission management is supported through the existing `role.model.ts` and `permission.model.ts`, with enforcement in `rbac.middleware.ts`.
    router.post(
        '/admin-action',
        jwtAuthMiddleware(authService),
        sessionMiddleware(),
        rbacMiddleware('admin:action')(authService),
        (req, res) => res.json({ message: 'Admin action performed' }),
    );
- **Conventions**: Database columns use snake_case (e.g., `user_id`, `created_at`) as per the project's naming convention.

This structure provides a complete foundation for the Authentication Module, covering all specified features. Each file is designed to be self-contained yet interoperable with other modules in the project.