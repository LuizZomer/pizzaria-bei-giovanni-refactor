# Tarefa 1.0: Domain Layer — Entidades puras, interfaces de repositórios, interfaces de serviços e injection tokens

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Criar o núcleo da Clean Architecture: entidades de domínio puras (sem imports de NestJS, Prisma ou bibliotecas externas), interfaces de repositório para cada agregado, interfaces para serviços externos (JWT e bcrypt) e os tokens de injeção de dependência compartilhados. Esta etapa não altera nenhum comportamento existente — apenas cria novos arquivos.

<skills>
### Conformidade com Skills Padrões

Pesquise as skills em `.claude/skills` que se encaixam antes de implementar. Skills relevantes para esta tarefa:

- `simplify`: usar após criação das entidades para revisar qualidade e reuso
- `nestjs-best-practices`: para boas praticas de desenvolvimento com nest
  </skills>

<requirements>

- A camada de domínio (`src/domain/`) não deve conter nenhum import de `@nestjs/*`, `@prisma/client`, `bcrypt`, `jsonwebtoken` ou qualquer biblioteca de terceiros
- Cada entidade deve ser uma classe TypeScript pura (sem decoradores de ORM ou de framework)
- Os enums existentes devem ser movidos para `src/shared/enums/` e o decorator `role.decorator.ts` para `src/shared/decorators/`
- O arquivo `src/shared/constants/injection-tokens.ts` deve definir todos os tokens como `Symbol` constants dentro de `INJECTION_TOKENS`
- Nenhum arquivo existente deve ser deletado nesta etapa — apenas criar novos arquivos e atualizar imports onde necessário

</requirements>

## Subtarefas

- [ ] 1.1 Criar `src/shared/constants/injection-tokens.ts` com todos os `Symbol` tokens (`USER_REPOSITORY`, `CUSTOMER_REPOSITORY`, `ORDER_REPOSITORY`, `MENU_REPOSITORY`, `REVENUE_REPOSITORY`, `FINANCE_REPOSITORY`, `CONTACT_REPOSITORY`, `JWT_SERVICE`, `PASSWORD_HASHER`)
- [ ] 1.2 Mover enums para `src/shared/enums/`: `role.enum.ts`, `financeTypes.enum.ts`, `contactType.enum.ts` e `menu/enums.ts` (manter re-exports nos locais originais para não quebrar imports existentes)
- [ ] 1.3 Mover `src/decorators/role.decorator.ts` para `src/shared/decorators/role.decorator.ts` (manter re-export no local original)
- [ ] 1.4 Criar entidade `src/domain/entities/user.entity.ts` — espelha o modelo Prisma `User` com campos: `id`, `fullName`, `username`, `password`, `role`, `idnr`, `function`, `workload`, `status`, `lastAccess`, `createdAt`, `updateAt`
- [ ] 1.5 Criar entidade `src/domain/entities/customer.entity.ts` — campos: `id`, `fullName`, `email`, `password`, `loyalty_points`, `status`, `createdAt`; método `incrementLoyaltyPoints(points: number): void`
- [ ] 1.6 Criar entidade `src/domain/entities/order.entity.ts` — campos: `id`, `customerName`, `customerId`, `createdAt`; agrega `OrderItem[]`; método `calculateLoyaltyPoints(): number` (migra a lógica de `utils/function.ts > loyaltyPointsCheck`)
- [ ] 1.7 Criar entidade `src/domain/entities/order-item.entity.ts` — campos: `id`, `orderId`, `menuId`, `quantity`, `type`
- [ ] 1.8 Criar entidade `src/domain/entities/menu.entity.ts` — campos: `id`, `name`, `value`, `type`, `status`, `createdAt`
- [ ] 1.9 Criar entidade `src/domain/entities/revenue.entity.ts` — campos: `id`, `orderId`, `customerId`, `customerName`, `value`, `status`, `date`, `createdAt`; método `toggleStatus(): void`
- [ ] 1.10 Criar entidade `src/domain/entities/finance.entity.ts` — campos: `id`, `description`, `dueDate`, `status`, `type`, `value`, `revenueId`, `userId`, `createdAt`; método `isOverdue(): boolean` (verifica se `!status && dueDate < new Date()`)
- [ ] 1.11 Criar entidade `src/domain/entities/contact.entity.ts` — campos: `id`, `name`, `email`, `phone`, `type`, `message`, `status`, `createdAt`
- [ ] 1.12 Criar interfaces de repositório em `src/domain/repositories/`:
  - `user.repository.interface.ts` → `IUserRepository` (métodos: `create`, `findAll`, `findOne`, `findByUsername`, `update`, `delete`, `countByRole`, `countByUsername`)
  - `customer.repository.interface.ts` → `ICustomerRepository` (métodos: `findAll`, `findOne`, `findByEmail`, `update`, `delete`, `incrementLoyaltyPoints`)
  - `order.repository.interface.ts` → `IOrderRepository` (métodos: `create`, `findAll`)
  - `menu.repository.interface.ts` → `IMenuRepository` (métodos: `create`, `findAll`, `findOne`, `update`, `delete`, `count`)
  - `revenue.repository.interface.ts` → `IRevenueRepository` (métodos: `create`, `findAll`, `findOne`, `update`, `delete`, `count`)
  - `finance.repository.interface.ts` → `IFinanceRepository` (métodos: `create`, `findAll`, `count`, `update`, `delete`, `findByRevenueId`, `updateStatusByRevenueId`, `findAllForCalc`)
  - `contact.repository.interface.ts` → `IContactRepository` (métodos: `create`, `findAll`, `findOne`, `update`, `delete`)
- [ ] 1.13 Criar interfaces de serviços externos em `src/domain/services/`:
  - `jwt.service.interface.ts` → `IJwtService` (métodos: `signUser(payload)`, `signCustomer(payload)`, `verifyUser(token)`, `verifyCustomer(token)`)
  - `password-hasher.interface.ts` → `IPasswordHasher` (métodos: `hash(plain)`, `compare(plain, hash)`)
- [ ] 1.14 Rodar `tsc --noEmit` dentro de `backend/` e garantir que compila sem erros

## Detalhes de Implementação

Consulte a `techspec.md` desta pasta para os detalhes completos. Pontos-chave:

- Interfaces de repositório devem usar tipos de domínio (entidades locais), não tipos do `@prisma/client`
- `IJwtService` precisa suportar dois contextos distintos: usuário interno (`user`) e cliente (`customer`), cada um com seu próprio `issuer`/`audience` — ver `auth.service.ts:19-28` para referência
- `loyaltyPointsCheck` em `src/utils/function.ts` deve ser migrada como método `calculateLoyaltyPoints()` na entidade `Order` — ver `utils/function.ts:16-31`
- A lógica de `isOverdue` está inline em `finance.service.ts:99` e deve virar método da entidade `Finance`
- Os `Symbol` tokens em `injection-tokens.ts` devem ser `as const` para garantir type safety no NestJS DI

**Estrutura de arquivos a criar:**

```
src/
├── shared/
│   ├── constants/injection-tokens.ts
│   ├── decorators/role.decorator.ts
│   └── enums/
│       ├── role.enum.ts
│       ├── financeTypes.enum.ts
│       ├── contactType.enum.ts
│       └── menu.enum.ts
└── domain/
    ├── entities/
    │   ├── user.entity.ts
    │   ├── customer.entity.ts
    │   ├── order.entity.ts
    │   ├── order-item.entity.ts
    │   ├── menu.entity.ts
    │   ├── revenue.entity.ts
    │   ├── finance.entity.ts
    │   └── contact.entity.ts
    ├── repositories/
    │   ├── user.repository.interface.ts
    │   ├── customer.repository.interface.ts
    │   ├── order.repository.interface.ts
    │   ├── menu.repository.interface.ts
    │   ├── revenue.repository.interface.ts
    │   ├── finance.repository.interface.ts
    │   └── contact.repository.interface.ts
    └── services/
        ├── jwt.service.interface.ts
        └── password-hasher.interface.ts
```

## Critérios de Sucesso

- `tsc --noEmit` executado dentro de `backend/` passa sem nenhum erro
- Nenhum arquivo em `src/domain/` contém imports de `@nestjs/*`, `@prisma/client` ou qualquer biblioteca de terceiros
- As entidades `Order`, `Customer` e `Finance` possuem os métodos de invariante (`calculateLoyaltyPoints`, `incrementLoyaltyPoints`, `isOverdue`)
- Todos os 9 `Symbol` tokens estão definidos em `INJECTION_TOKENS`
- Os 7 repositórios e 2 serviços de interface estão criados em `src/domain/`
- Os enums antigos (`src/enums/`, `src/menu/enums.ts`) ainda exportam os mesmos valores (via re-export ou cópia) para não quebrar os arquivos existentes

## Testes da Tarefa

> **Nota:** Testes automatizados estão fora do escopo desta refatoração conforme definido no PRD. A verificação é feita via compilação TypeScript e smoke test manual.

- [ ] `cd backend && tsc --noEmit` — deve completar sem erros
- [ ] Verificar manualmente que nenhum arquivo em `src/domain/` importa `@nestjs/*` ou `@prisma/client` (use `grep -r "@nestjs\|@prisma" src/domain/`)
- [ ] Verificar que `src/shared/constants/injection-tokens.ts` exporta todos os 9 tokens como `Symbol`

## Arquivos relevantes

**Criados nesta tarefa:**

- `backend/src/shared/constants/injection-tokens.ts`
- `backend/src/shared/enums/*.ts`
- `backend/src/shared/decorators/role.decorator.ts`
- `backend/src/domain/entities/*.entity.ts` (8 arquivos)
- `backend/src/domain/repositories/*.repository.interface.ts` (7 arquivos)
- `backend/src/domain/services/*.interface.ts` (2 arquivos)

**Referência (não alterar):**

- `backend/src/utils/function.ts` — lógica de `loyaltyPointsCheck` que será migrada para `Order.calculateLoyaltyPoints()`
- `backend/src/auth/auth.service.ts` — referência para estrutura do `IJwtService`
- `backend/src/finance/finance.service.ts:99` — referência para `Finance.isOverdue()`
- `backend/src/enums/*.ts` — enums originais a serem movidos
- `backend/src/menu/enums.ts` — enum de tipo de menu a ser movido
