---
name: Project Architecture
description: Clean architecture structure for PizzariaBeiGiovanni backend - layers, directories, and module relationships
type: project
---

## Backend Architecture (as of Task 3.0 completion)

### Layer structure under `backend/src/`:
- `domain/` — Entities + repository interfaces (pure TypeScript, no framework deps)
- `application/use-cases/` — One use case per operation, NestJS @Injectable with @Inject tokens
- `infrastructure/prisma/repositories/` — Prisma implementations of domain repository interfaces
- `shared/constants/injection-tokens.ts` — Symbol tokens for all repository DI bindings
- `shared/enums/` — Canonical enum location (enums in `enums/` re-export from `shared/enums/`)

### Key relationships:
- `AuthCustomerGuard` injects `CustomerService` and calls `.findOne()` — must remain in CustomerService
- `OrderGateway` injects `OrderService` and `AuthService` — OrderService is thin wrapper over CreateOrderUseCase
- `ContactModule` no longer imports CustomerModule — uses PrismaCustomerRepository directly
- `RevenueModule` no longer imports FinanceModule or CustomerModule — all deps via repositories
- `FinanceModule` still exports FinanceService for backward compatibility (but service is now thin wrapper)
- `CustomerModule` still exports CustomerService (needed by AuthCustomerGuard via AuthModule)

### Services retained after refactoring:
- `CustomerService.findOne()` — needed by AuthCustomerGuard
- `CustomerService.create()` — handles bcrypt, email uniqueness check
- `CustomerService.switchStatus()` — not covered by use case
- `CustomerService.updateCustomerInfo()` — not covered by use case
- `MenuService.switchStatus()` — not covered by use case

### Password hashing location:
- Customer creation: in CustomerService.create() (not yet in use case)
- Customer update: in PrismaCustomerRepository.update() (detects if password field present)

**Why:** The guard dependency on CustomerService.findOne() was the key constraint that prevented full removal of CustomerService.
