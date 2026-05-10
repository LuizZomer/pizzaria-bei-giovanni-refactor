---
name: Key Patterns
description: Recurring patterns for NestJS module wiring, DI tokens, guards, and service conventions
type: project
---

## Module Wiring Pattern

```typescript
// In module providers array:
{ provide: INJECTION_TOKENS.X_REPOSITORY, useClass: PrismaXRepository }
// Then use case class directly (no token needed — injected by class type):
XUseCase
```

## Use Case Pattern

```typescript
@Injectable()
export class XUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.X_REPOSITORY)
    private readonly repo: IXRepository,
  ) {}
  async execute(...) { ... }
}
```

## Circular Dependency Handling

- `AuthModule` and `UserModule` use `forwardRef()` in CustomerModule and FinanceModule
- No circular deps in RevenueModule, OrderModule, ContactModule (they don't import feature modules)

## Guard Patterns

- Employee routes: `@UseGuards(AuthGuard, RoleGuard)` + `@Roles(Role.X)` — AuthGuard = authUser.guard.ts
- Customer routes: `@UseGuards(AuthCustomerGuard)` — from authCustomer.guard.ts
- `AuthCustomerGuard` injects both `AuthService` and `CustomerService`

## DTO → Use Case Type Alignment

- `CreateOrderDTO.OrderItems` (capital O) maps to `CreateOrderInput.OrderItems` — must match exactly for gateway
- `PayRevenueDTO` (customerId + orderInfo[]) maps to `PayRevenueInput.orderInfo` as the whole DTO object

## utils/function.ts

- No longer imports from revenue.service.ts (was broken circular dep)
- Only exports `messageGenerator` now; `loyaltyPointsCheck` was removed (logic moved to Order entity)
