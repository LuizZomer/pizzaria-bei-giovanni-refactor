# Tarefa 6.0: Monolito Modular — Reorganização Vertical por Bounded Context

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Reorganizar a estrutura horizontal atual — onde as camadas `domain/`, `application/`, `infrastructure/` e `presentation/` são globais e compartilhadas por todos os domínios — para uma estrutura vertical onde cada domínio de negócio é um módulo autossuficiente em `src/modules/[dominio]/`, contendo suas próprias subcamadas. A infraestrutura compartilhada (PrismaService, NestJwtService, BcryptPasswordHasher) migra para `src/shared/infrastructure/` e é fornecida por um `SharedModule` global. Nenhum contrato de API, evento WebSocket ou schema de banco deve ser alterado.

**Dependência obrigatória:** A Tarefa 5.0 deve estar concluída antes de iniciar esta.

<skills>
### Conformidade com Skills Padrões

Pesquise as skills em `.claude/skills` que se encaixam antes de implementar. Skills relevantes para esta tarefa:

- `clean-architecture`: referência para a Dependency Rule entre as subcamadas de cada módulo
- `nestjs-best-practices`: para estrutura de módulos NestJS, exports e injeção de dependência
- `simplify`: usar após a reorganização para verificar padrões duplicados entre módulos
</skills>

<requirements>

- Cada módulo em `src/modules/[dominio]/` deve ser autossuficiente: conter seus próprios `domain/`, `application/`, `infrastructure/` e `presentation/` (quando aplicável)
- A Dependency Rule da Clean Architecture deve ser mantida dentro de cada módulo: `presentation` → `application` → `domain` ← `infrastructure`
- Módulos não devem importar arquivos internos uns dos outros diretamente — a comunicação entre módulos ocorre via imports de NestJS Module (o módulo filho exporta seus providers via `exports:[]`)
- `SharedModule` deve ser `@Global()` e exportar `PrismaService`, o provider `INJECTION_TOKENS.JWT_SERVICE` e o provider `INJECTION_TOKENS.PASSWORD_HASHER` — eliminando a necessidade de cada módulo importar `InfrastructureModule`
- Guards devem residir no módulo do domínio ao qual pertencem: `AuthUserGuard` e `RoleGuard` em `user/`, `AuthCustomerGuard` em `customer/`
- `src/shared/constants/`, `src/shared/decorators/` e `src/shared/enums/` não devem ser movidos
- `src/main.ts` e `prisma/schema.prisma` não devem ser alterados
- Nenhum arquivo da nova estrutura deve conter `forwardRef`
- Todos os arquivos da estrutura horizontal antiga (`src/domain/`, `src/application/`, `src/infrastructure/`, `src/presentation/`) devem ser removidos ao final

</requirements>

## Estrutura-alvo

```
src/
├── modules/
│   ├── auth/
│   │   ├── application/
│   │   │   └── use-cases/
│   │   │       ├── login-user.use-case.ts
│   │   │       ├── login-customer.use-case.ts
│   │   │       └── register-customer.use-case.ts
│   │   ├── presentation/
│   │   │   └── controllers/
│   │   │       ├── auth.controller.ts
│   │   │       └── dto/
│   │   └── auth.module.ts
│   ├── user/
│   │   ├── domain/
│   │   │   ├── entities/user.entity.ts
│   │   │   └── repositories/user.repository.interface.ts
│   │   ├── application/use-cases/
│   │   ├── infrastructure/repositories/prisma-user.repository.ts
│   │   ├── presentation/
│   │   │   ├── controllers/
│   │   │   │   ├── user.controller.ts
│   │   │   │   └── dto/
│   │   │   └── guards/
│   │   │       ├── auth-user.guard.ts
│   │   │       └── role.guard.ts
│   │   └── user.module.ts
│   ├── customer/
│   │   ├── domain/
│   │   │   ├── entities/customer.entity.ts
│   │   │   └── repositories/customer.repository.interface.ts
│   │   ├── application/use-cases/
│   │   ├── infrastructure/repositories/prisma-customer.repository.ts
│   │   ├── presentation/
│   │   │   ├── controllers/
│   │   │   │   ├── customer.controller.ts
│   │   │   │   └── dto/
│   │   │   └── guards/
│   │   │       └── auth-customer.guard.ts
│   │   └── customer.module.ts
│   ├── menu/
│   │   ├── domain/
│   │   │   ├── entities/menu.entity.ts
│   │   │   └── repositories/menu.repository.interface.ts
│   │   ├── application/use-cases/
│   │   ├── infrastructure/repositories/prisma-menu.repository.ts
│   │   ├── presentation/controllers/
│   │   │   ├── menu.controller.ts
│   │   │   └── dto/
│   │   └── menu.module.ts
│   ├── contact/
│   │   ├── domain/
│   │   │   ├── entities/contact.entity.ts
│   │   │   └── repositories/contact.repository.interface.ts
│   │   ├── application/use-cases/
│   │   ├── infrastructure/repositories/prisma-contact.repository.ts
│   │   ├── presentation/controllers/
│   │   │   ├── contact.controller.ts
│   │   │   └── dto/
│   │   └── contact.module.ts
│   ├── finance/
│   │   ├── domain/
│   │   │   ├── entities/finance.entity.ts
│   │   │   └── repositories/finance.repository.interface.ts
│   │   ├── application/use-cases/
│   │   ├── infrastructure/repositories/prisma-finance.repository.ts
│   │   ├── presentation/controllers/
│   │   │   ├── finance.controller.ts
│   │   │   └── dto/
│   │   └── finance.module.ts
│   ├── revenue/
│   │   ├── domain/
│   │   │   ├── entities/revenue.entity.ts
│   │   │   └── repositories/revenue.repository.interface.ts
│   │   ├── application/use-cases/
│   │   ├── infrastructure/repositories/prisma-revenue.repository.ts
│   │   ├── presentation/controllers/
│   │   │   ├── revenue.controller.ts
│   │   │   └── dto/
│   │   └── revenue.module.ts
│   └── order/
│       ├── domain/
│       │   ├── entities/
│       │   │   ├── order.entity.ts
│       │   │   └── order-item.entity.ts
│       │   └── repositories/order.repository.interface.ts
│       ├── application/use-cases/
│       ├── infrastructure/repositories/prisma-order.repository.ts
│       ├── presentation/
│       │   ├── controllers/
│       │   │   ├── order.controller.ts
│       │   │   └── dto/
│       │   └── gateways/
│       │       └── order.gateway.ts
│       └── order.module.ts
└── shared/
    ├── constants/injection-tokens.ts       ← não mover
    ├── decorators/role.decorator.ts        ← não mover
    ├── enums/                              ← não mover
    └── infrastructure/
        ├── prisma/
        │   ├── prisma.service.ts
        │   └── prisma.module.ts
        └── services/
            ├── bcrypt-password-hasher.ts
            └── nest-jwt.service.ts
```

## Subtarefas

### 6.1 — Criar SharedModule com infraestrutura compartilhada

- [ ] 6.1.1 Mover `src/infrastructure/prisma/prisma.service.ts` e `prisma.module.ts` para `src/shared/infrastructure/prisma/`
- [ ] 6.1.2 Mover `src/infrastructure/services/bcrypt-password-hasher.ts` e `nest-jwt.service.ts` para `src/shared/infrastructure/services/`
- [ ] 6.1.3 Criar `src/shared/infrastructure/shared.module.ts` como `@Global()`, registrando `PrismaService`, `{ provide: INJECTION_TOKENS.JWT_SERVICE, useClass: NestJwtService }`, `{ provide: INJECTION_TOKENS.PASSWORD_HASHER, useClass: BcryptPasswordHasher }` e exportando todos os três

### 6.2 — Criar módulo vertical `user`

- [ ] 6.2.1 Mover `src/domain/entities/user.entity.ts` → `src/modules/user/domain/entities/user.entity.ts`
- [ ] 6.2.2 Mover `src/domain/repositories/user.repository.interface.ts` → `src/modules/user/domain/repositories/user.repository.interface.ts`
- [ ] 6.2.3 Mover os 5 use-cases de `src/application/use-cases/user/` → `src/modules/user/application/use-cases/`
- [ ] 6.2.4 Mover `src/infrastructure/prisma/repositories/prisma-user.repository.ts` → `src/modules/user/infrastructure/repositories/`
- [ ] 6.2.5 Mover `src/presentation/controllers/user/` (controller + DTOs) → `src/modules/user/presentation/controllers/`
- [ ] 6.2.6 Mover `src/presentation/guards/auth-user.guard.ts` e `role.guard.ts` → `src/modules/user/presentation/guards/`
- [ ] 6.2.7 Criar `src/modules/user/user.module.ts`:
  ```typescript
  imports:   [SharedModule]
  providers: [
    { provide: INJECTION_TOKENS.USER_REPOSITORY, useClass: PrismaUserRepository },
    CreateUserUseCase, FindAllUsersUseCase, FindOneUserUseCase, UpdateUserUseCase, DeleteUserUseCase,
    AuthUserGuard, RoleGuard,
  ]
  controllers: [UserController]
  exports: [{ provide: INJECTION_TOKENS.USER_REPOSITORY, useClass: PrismaUserRepository }, AuthUserGuard, RoleGuard]
  ```

### 6.3 — Criar módulo vertical `customer`

- [ ] 6.3.1 Mover `src/domain/entities/customer.entity.ts` → `src/modules/customer/domain/entities/`
- [ ] 6.3.2 Mover `src/domain/repositories/customer.repository.interface.ts` → `src/modules/customer/domain/repositories/`
- [ ] 6.3.3 Mover os use-cases de `src/application/use-cases/customer/` → `src/modules/customer/application/use-cases/`
- [ ] 6.3.4 Mover `src/infrastructure/prisma/repositories/prisma-customer.repository.ts` → `src/modules/customer/infrastructure/repositories/`
- [ ] 6.3.5 Mover `src/presentation/controllers/customer/` (controller + DTOs) → `src/modules/customer/presentation/controllers/`
- [ ] 6.3.6 Mover `src/presentation/guards/auth-customer.guard.ts` → `src/modules/customer/presentation/guards/`
- [ ] 6.3.7 Criar `src/modules/customer/customer.module.ts` exportando `INJECTION_TOKENS.CUSTOMER_REPOSITORY` e `AuthCustomerGuard`

### 6.4 — Criar módulo vertical `menu`

- [ ] 6.4.1 Mover `src/domain/entities/menu.entity.ts` → `src/modules/menu/domain/entities/`
- [ ] 6.4.2 Mover `src/domain/repositories/menu.repository.interface.ts` → `src/modules/menu/domain/repositories/`
- [ ] 6.4.3 Mover use-cases de `src/application/use-cases/menu/` → `src/modules/menu/application/use-cases/`
- [ ] 6.4.4 Mover `src/infrastructure/prisma/repositories/prisma-menu.repository.ts` → `src/modules/menu/infrastructure/repositories/`
- [ ] 6.4.5 Mover `src/presentation/controllers/menu/` (controller + DTOs) → `src/modules/menu/presentation/controllers/`
- [ ] 6.4.6 Criar `src/modules/menu/menu.module.ts`

### 6.5 — Criar módulo vertical `contact`

- [ ] 6.5.1 Mover `src/domain/entities/contact.entity.ts` → `src/modules/contact/domain/entities/`
- [ ] 6.5.2 Mover `src/domain/repositories/contact.repository.interface.ts` → `src/modules/contact/domain/repositories/`
- [ ] 6.5.3 Mover use-cases de `src/application/use-cases/contact/` → `src/modules/contact/application/use-cases/`
- [ ] 6.5.4 Mover `src/infrastructure/prisma/repositories/prisma-contact.repository.ts` → `src/modules/contact/infrastructure/repositories/`
- [ ] 6.5.5 Mover `src/presentation/controllers/contact/` (controller + DTOs) → `src/modules/contact/presentation/controllers/`
- [ ] 6.5.6 Criar `src/modules/contact/contact.module.ts`

### 6.6 — Criar módulo vertical `finance`

- [ ] 6.6.1 Mover `src/domain/entities/finance.entity.ts` → `src/modules/finance/domain/entities/`
- [ ] 6.6.2 Mover `src/domain/repositories/finance.repository.interface.ts` → `src/modules/finance/domain/repositories/`
- [ ] 6.6.3 Mover use-cases de `src/application/use-cases/finance/` → `src/modules/finance/application/use-cases/`
- [ ] 6.6.4 Mover `src/infrastructure/prisma/repositories/prisma-finance.repository.ts` → `src/modules/finance/infrastructure/repositories/`
- [ ] 6.6.5 Mover `src/presentation/controllers/finance/` (controller + DTOs) → `src/modules/finance/presentation/controllers/`
- [ ] 6.6.6 Criar `src/modules/finance/finance.module.ts` exportando `INJECTION_TOKENS.FINANCE_REPOSITORY`

### 6.7 — Criar módulo vertical `revenue` (depende de `CustomerModule`)

- [ ] 6.7.1 Mover `src/domain/entities/revenue.entity.ts` → `src/modules/revenue/domain/entities/`
- [ ] 6.7.2 Mover `src/domain/repositories/revenue.repository.interface.ts` → `src/modules/revenue/domain/repositories/`
- [ ] 6.7.3 Mover use-cases de `src/application/use-cases/revenue/` → `src/modules/revenue/application/use-cases/`
- [ ] 6.7.4 Mover `src/infrastructure/prisma/repositories/prisma-revenue.repository.ts` → `src/modules/revenue/infrastructure/repositories/`
- [ ] 6.7.5 Mover `src/presentation/controllers/revenue/` (controller + DTOs) → `src/modules/revenue/presentation/controllers/`
- [ ] 6.7.6 Criar `src/modules/revenue/revenue.module.ts`:
  ```typescript
  imports:   [SharedModule, CustomerModule]   // CustomerModule fornece ICustomerRepository
  providers: [
    { provide: INJECTION_TOKENS.REVENUE_REPOSITORY, useClass: PrismaRevenueRepository },
    FindAllRevenueUseCase, PayRevenueUseCase, DeleteRevenueUseCase,
  ]
  controllers: [RevenueController]
  exports: [{ provide: INJECTION_TOKENS.REVENUE_REPOSITORY, useClass: PrismaRevenueRepository }]
  ```

### 6.8 — Criar módulo vertical `order` (depende de `RevenueModule` e `FinanceModule`)

- [ ] 6.8.1 Mover `src/domain/entities/order.entity.ts` e `order-item.entity.ts` → `src/modules/order/domain/entities/`
- [ ] 6.8.2 Mover `src/domain/repositories/order.repository.interface.ts` → `src/modules/order/domain/repositories/`
- [ ] 6.8.3 Mover use-cases de `src/application/use-cases/order/` → `src/modules/order/application/use-cases/`
- [ ] 6.8.4 Mover `src/infrastructure/prisma/repositories/prisma-order.repository.ts` → `src/modules/order/infrastructure/repositories/`
- [ ] 6.8.5 Mover `src/presentation/controllers/order/` (controller + DTOs) → `src/modules/order/presentation/controllers/`
- [ ] 6.8.6 Mover `src/presentation/gateways/order.gateway.ts` → `src/modules/order/presentation/gateways/`
- [ ] 6.8.7 Criar `src/modules/order/order.module.ts`:
  ```typescript
  imports:   [SharedModule, RevenueModule, FinanceModule]
  providers: [
    { provide: INJECTION_TOKENS.ORDER_REPOSITORY, useClass: PrismaOrderRepository },
    CreateOrderUseCase, FindAllOrdersUseCase,
    OrderGateway,
  ]
  controllers: [OrderController]
  ```

### 6.9 — Criar módulo vertical `auth` (depende de `UserModule` e `CustomerModule`)

- [ ] 6.9.1 Mover use-cases de `src/application/use-cases/auth/` → `src/modules/auth/application/use-cases/`
- [ ] 6.9.2 Mover `src/presentation/controllers/auth/` (controller + DTOs) → `src/modules/auth/presentation/controllers/`
- [ ] 6.9.3 Criar `src/modules/auth/auth.module.ts`:
  ```typescript
  imports:     [SharedModule, UserModule, CustomerModule]
  providers:   [LoginUserUseCase, LoginCustomerUseCase, RegisterCustomerUseCase]
  controllers: [AuthController]
  ```
  > `AuthModule` não registra repositórios próprios — obtém `IUserRepository` via `UserModule` e `ICustomerRepository` via `CustomerModule`.

### 6.10 — Atualizar `app.module.ts` e validar compilação intermediária

- [ ] 6.10.1 Atualizar `src/app.module.ts` para importar `SharedModule` e todos os módulos de `src/modules/`:
  ```typescript
  imports: [
    SharedModule,
    UserModule, CustomerModule, AuthModule,
    MenuModule, ContactModule, FinanceModule,
    RevenueModule, OrderModule,
  ]
  ```
- [ ] 6.10.2 Rodar `cd backend && tsc --noEmit` — sistema deve compilar sem erros antes de remover os arquivos antigos
- [ ] 6.10.3 Rodar `npm run start:dev` — servidor deve subir e responder requests

### 6.11 — Remover estrutura horizontal antiga

> **Executar apenas após 6.10.2 e 6.10.3 passarem.**

- [ ] 6.11.1 Remover `src/domain/` (entidades e interfaces migradas para `src/modules/`)
- [ ] 6.11.2 Remover `src/application/` (use-cases migrados para `src/modules/`)
- [ ] 6.11.3 Remover `src/infrastructure/` (repositórios e services migrados para `src/modules/` e `src/shared/infrastructure/`)
- [ ] 6.11.4 Remover `src/presentation/` (controllers, gateway, guards e modules migrados para `src/modules/`)
- [ ] 6.11.5 Confirmar que `grep -r "from.*src/domain\|from.*src/application\|from.*src/infrastructure\|from.*src/presentation" src/` não retorna resultados

### 6.12 — Validação final

- [ ] 6.12.1 Rodar `cd backend && tsc --noEmit` — sem erros
- [ ] 6.12.2 Rodar `cd backend && npm run build` — build completo sem erros
- [ ] 6.12.3 Rodar `grep -r "forwardRef" src/` — sem resultados
- [ ] 6.12.4 Smoke test Auth: `POST /auth/login` com credenciais válidas → 200 com `accessToken`
- [ ] 6.12.5 Smoke test User: `GET /user` com token válido → 200 com lista paginada
- [ ] 6.12.6 Smoke test Order: `POST /order` com body válido → order + revenue + finance criados
- [ ] 6.12.7 Smoke test Order: WebSocket conecta com token válido e recebe evento `newOrder`
- [ ] 6.12.8 Smoke test Revenue: `PATCH /revenue/:id/pay` → atualiza status e loyalty points do customer
- [ ] 6.12.9 Smoke test Finance: `GET /finance?page=1&take=10` → 200 com dados paginados

## Detalhes de Implementação

Consulte a `techspec.md` e o `prd.md` desta pasta para contexto. Pontos-chave desta tarefa:

### Comunicação entre módulos via NestJS exports

Módulos que precisam de providers de outros módulos devem obter esses providers via import do módulo NestJS, não via import direto de arquivo TypeScript. O módulo fornecedor precisa listar o provider em `exports: []`:

```typescript
// customer.module.ts
@Module({
  providers: [
    { provide: INJECTION_TOKENS.CUSTOMER_REPOSITORY, useClass: PrismaCustomerRepository },
    AuthCustomerGuard,
    // use-cases...
  ],
  exports: [
    { provide: INJECTION_TOKENS.CUSTOMER_REPOSITORY, useClass: PrismaCustomerRepository },
    AuthCustomerGuard,
  ],
})
export class CustomerModule {}

// revenue.module.ts — importa CustomerModule para acessar ICustomerRepository
@Module({
  imports: [CustomerModule],
  providers: [PayRevenueUseCase, ...],
})
export class RevenueModule {}
```

### SharedModule global elimina imports repetidos

Com `@Global()`, o `SharedModule` disponibiliza `PrismaService`, `IJwtService` e `IPasswordHasher` para todos os módulos sem que cada um precise importá-lo explicitamente. Os módulos de domínio não precisam declarar `imports: [SharedModule]` — mas é boa prática declarar para deixar as dependências explícitas.

### Atualização de imports TypeScript ao mover arquivos

Ao mover cada arquivo para seu novo caminho, todos os imports relativos dentro dele devem ser atualizados. Por exemplo, um use-case em `src/modules/user/application/use-cases/create-user.use-case.ts` que antes importava:
```typescript
import { IUserRepository } from '../../domain/repositories/user.repository.interface';
```
passa a importar:
```typescript
import { IUserRepository } from '../../domain/repositories/user.repository.interface';
// (o caminho relativo é o mesmo, pois a estrutura interna do módulo replica a hierarquia anterior)
```

Mas imports que cruzavam camadas globais (ex: `../../../shared/constants/injection-tokens`) devem ser ajustados para o novo caminho relativo a partir do local do arquivo.

## Critérios de Sucesso

- `tsc --noEmit` dentro de `backend/` passa sem erros
- `npm run build` dentro de `backend/` completa com sucesso
- `grep -r "forwardRef" src/` não retorna nenhum resultado
- `grep -r "from.*src/domain\|from.*src/application\|from.*src/infrastructure\|from.*src/presentation" src/` não retorna nenhum resultado
- As pastas `src/domain/`, `src/application/`, `src/infrastructure/` e `src/presentation/` não existem mais
- Todos os módulos de domínio residem em `src/modules/[dominio]/`
- `npm run start:dev` sobe sem erros ou avisos de dependência circular
- Todos os endpoints REST respondem nos mesmos paths, métodos e status codes de antes
- `OrderGateway` aceita WebSocket com token válido e rejeita com token inválido

## Testes da Tarefa

> **Nota:** Testes automatizados estão fora do escopo desta refatoração conforme definido no PRD. A verificação é feita via compilação TypeScript e smoke tests manuais.

- [ ] `cd backend && tsc --noEmit` — sem erros
- [ ] `cd backend && npm run build` — build completo sem erros
- [ ] `grep -r "forwardRef" src/` — sem resultados
- [ ] Smoke test Auth: `POST /auth/login` com credenciais válidas → 200 com `accessToken`
- [ ] Smoke test Auth: `POST /auth/login` com credenciais inválidas → 401
- [ ] Smoke test User: `GET /user` com token válido → 200 com lista paginada
- [ ] Smoke test User: `GET /user` sem token → 401
- [ ] Smoke test Order: `POST /order` com body válido → order + revenue + finance criados
- [ ] Smoke test Order: WebSocket conecta com token válido e recebe evento `newOrder` após criar pedido
- [ ] Smoke test Finance: `GET /finance?page=1&take=10` → 200 com dados paginados
- [ ] Smoke test Revenue: `PATCH /revenue/:id/pay` → atualiza status e incrementa loyalty points

## Arquivos relevantes

**Criados nesta tarefa:**
- `backend/src/shared/infrastructure/prisma/prisma.service.ts`
- `backend/src/shared/infrastructure/prisma/prisma.module.ts`
- `backend/src/shared/infrastructure/services/bcrypt-password-hasher.ts`
- `backend/src/shared/infrastructure/services/nest-jwt.service.ts`
- `backend/src/shared/infrastructure/shared.module.ts`
- `backend/src/modules/[dominio]/domain/entities/*.entity.ts` (8 entidades)
- `backend/src/modules/[dominio]/domain/repositories/*.repository.interface.ts` (7 interfaces)
- `backend/src/modules/[dominio]/application/use-cases/*.use-case.ts` (todos os use-cases)
- `backend/src/modules/[dominio]/infrastructure/repositories/prisma-*.repository.ts` (7 repositórios)
- `backend/src/modules/[dominio]/presentation/controllers/*.controller.ts` + DTOs (8 controllers)
- `backend/src/modules/order/presentation/gateways/order.gateway.ts`
- `backend/src/modules/user/presentation/guards/auth-user.guard.ts`
- `backend/src/modules/user/presentation/guards/role.guard.ts`
- `backend/src/modules/customer/presentation/guards/auth-customer.guard.ts`
- `backend/src/modules/[dominio]/[dominio].module.ts` (8 módulos)

**Modificados nesta tarefa:**
- `backend/src/app.module.ts`

**Removidos nesta tarefa (após validação em 6.10):**
- `backend/src/domain/` (pasta inteira)
- `backend/src/application/` (pasta inteira)
- `backend/src/infrastructure/` (pasta inteira)
- `backend/src/presentation/` (pasta inteira)

**Não alterar:**
- `backend/src/main.ts`
- `backend/prisma/schema.prisma`
- `backend/src/shared/constants/injection-tokens.ts`
- `backend/src/shared/decorators/`
- `backend/src/shared/enums/`
