---
name: Clean Architecture Refactoring — Backend Layer Structure
description: Layer structure, module wiring, token injection, and circular dependency resolution for the NestJS Clean Architecture refactor (Tasks 1–2)
type: project
---

## Completed Tasks

**Task 1.0 (done):** Domain layer — entities, repository interfaces, service interfaces, INJECTION_TOKENS.

**Task 2.0 (done):** Application layer (use cases) + Infrastructure layer (Prisma repos, service adapters).

## Layer Structure (backend/src/)

- `domain/` — pure interfaces and entities (no NestJS decorators except classes)
- `application/use-cases/` — use cases decorated @Injectable, inject via INJECTION_TOKENS symbols
- `infrastructure/services/` — NestJwtService, BcryptPasswordHasher
- `infrastructure/prisma/repositories/` — PrismaUserRepository, PrismaCustomerRepository

## INJECTION_TOKENS (shared/constants/injection-tokens.ts)

Symbols: USER_REPOSITORY, CUSTOMER_REPOSITORY, ORDER_REPOSITORY, MENU_REPOSITORY, REVENUE_REPOSITORY, FINANCE_REPOSITORY, CONTACT_REPOSITORY, JWT_SERVICE, PASSWORD_HASHER

## Module Wiring Pattern

Each module that uses use cases must:
1. Import PrismaModule
2. Register concrete class as provider (e.g. `PrismaUserRepository`)
3. Register token binding: `{ provide: INJECTION_TOKENS.USER_REPOSITORY, useClass: PrismaUserRepository }`
4. List all use cases as providers

AuthModule: provides all four tokens (JWT_SERVICE, PASSWORD_HASHER, USER_REPOSITORY, CUSTOMER_REPOSITORY) + auth use cases + NestJwtService + BcryptPasswordHasher.
UserModule: provides USER_REPOSITORY + PASSWORD_HASHER tokens + user use cases. Imports AuthModule (not forwardRef — one-way dependency now).

## Circular Dependency Resolution

Old: AuthModule ↔ UserModule (forwardRef both ways) because AuthService used UserService and AuthGuard needed both.
New: UserModule imports AuthModule (one-way). AuthModule no longer needs UserModule because LoginUserUseCase injects IUserRepository directly, not UserService.

## Guard Dependencies

AuthGuard (authUser.guard.ts) injects AuthService + UserService — both still provided as thin wrappers.
AuthCustomerGuard injects AuthService + CustomerService.
AuthService thin wrapper: delegates login/register to use cases, keeps checkUserToken/checkCustomerToken/isValidUserToken/isValidCustomerToken (JWT-only, no use case).
UserService thin wrapper: delegates all CRUD to use cases.

## Key Design Decisions

- `findByUsername` in PrismaUserRepository uses `findFirst` (not findUnique) to match original behavior.
- `findOne` in PrismaUserRepository uses a field-limited select (no password, Finance, Revenue) to match original service behavior.
- `UpdateUserData` has `lastAccess?: Date` added to support LoginUserUseCase updating last access on login.
- `CreateCustomerData` added to ICustomerRepository interface (was missing from Task 1.0).
- NestJwtService and BcryptPasswordHasher are listed twice in AuthModule providers (once as class, once as token binding) — this is intentional; NestJS deduplicates by class reference.

**Why:** Preserving the behavior of the existing controllers/guards while introducing the clean architecture boundaries. No controller or guard was modified.
