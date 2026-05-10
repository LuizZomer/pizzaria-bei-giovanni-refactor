---
name: Project Architecture
description: Clean architecture structure for PizzariaBeiGiovanni backend - layers, directories, and module relationships
type: project
---

## Backend Architecture (Task 5 / Final state)

### Layer structure under `backend/src/`:
- `domain/` — Entities + repository interfaces (pure TypeScript, no framework deps)
- `application/use-cases/` — One use case per operation, NestJS @Injectable with @Inject tokens
- `infrastructure/prisma/` — PrismaService + repository implementations of domain interfaces
- `presentation/` — Guards, controllers, gateways, modules (NestJS HTTP layer)
- `shared/constants/injection-tokens.ts` — Symbol tokens for all DI bindings
- `shared/enums/` — Canonical enum location
- `shared/decorators/` — role.decorator.ts

### Presentation layer structure:
- `presentation/guards/` — AuthUserGuard, AuthCustomerGuard, RoleGuard
- `presentation/controllers/[module]/` — Controller + `dto/` subdirectory
- `presentation/gateways/` — OrderGateway
- `presentation/modules/` — InfrastructureModule (@Global) + 8 feature modules

### Module wiring:
- `InfrastructureModule` is @Global, provides and exports: PrismaService, JWT_SERVICE, PASSWORD_HASHER, USER_REPOSITORY, CUSTOMER_REPOSITORY, AuthUserGuard, AuthCustomerGuard, RoleGuard
- Feature modules re-declare repository providers they need that aren't in InfrastructureModule (ORDER_REPOSITORY, MENU_REPOSITORY, REVENUE_REPOSITORY, FINANCE_REPOSITORY, CONTACT_REPOSITORY)
- AuthModule and UserModule both re-declare USER_REPOSITORY and PASSWORD_HASHER because modules declare their own providers
- AuthModule needs JwtModule.register() even though InfrastructureModule is global — NestJwtService requires JwtService from @nestjs/jwt

### Guard dependencies (presentation layer):
- AuthUserGuard: injects JWT_SERVICE (verifyUser) + USER_REPOSITORY (findOne)
- AuthCustomerGuard: injects JWT_SERVICE (verifyCustomer) + CUSTOMER_REPOSITORY (findOne)
- RoleGuard: injects Reflector (NestJS global) — no explicit provide needed

### Password hashing convention:
- PrismaCustomerRepository.update() still hashes passwords internally when `password` field is present
- UpdateCustomerInfoUseCase passes plain password to repo (let repo hash it — no double hashing)
- All other creation paths: use case hashes via IPasswordHasher, passes hash to repo.create()

### Old files still present (legacy, not loaded by AppModule):
- `src/auth/dto/` — kept for reference
- `src/user/dto/` — kept for reference
- `src/customer/dto/`, `src/menu/dto/`, `src/order/dto/`, `src/finance/dto/`, etc.
- `src/enums/` — old enums re-exporting from shared/enums
- `src/decorators/` — old decorator

**Why:** Only .service.ts, .module.ts, .controller.ts, and `src/guards/`, `src/prisma/` were removed. DTOs remain as they don't participate in module wiring.
