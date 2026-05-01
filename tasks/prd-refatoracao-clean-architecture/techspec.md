# Especificação Técnica: Refatoração para Clean Architecture

## Resumo Executivo

O backend NestJS da Pizzaria Bei Giovanni será reorganizado em quatro camadas explícitas — Domain, Application, Infrastructure e Presentation — usando o padrão Repository com inversão de dependência via tokens `Symbol` do NestJS. A estratégia é **por camada**: cada etapa produz um artefato compilável e funcionalmente idêntico ao anterior, garantindo zero regressão nas APIs REST e nos eventos WebSocket. As dependências circulares atuais (`forwardRef` entre Auth, User, Finance e Customer) serão eliminadas ao centralizar serviços compartilhados (JWT, bcrypt) em módulos de infraestrutura injetados por token, rompendo o acoplamento direto entre módulos de negócio.

---

## Arquitetura do Sistema

### Visão Geral dos Componentes

**Camadas e responsabilidades:**

| Camada | Pasta | Responsabilidade |
|---|---|---|
| Domain | `src/domain/` | Entidades puras, interfaces de repositório e de serviços externos. Zero imports de frameworks. |
| Application | `src/application/use-cases/` | Use Cases com responsabilidade única. Dependem apenas de interfaces do Domain. |
| Infrastructure | `src/infrastructure/` | Implementações concretas: repositórios Prisma, `BcryptPasswordHasher`, `NestJwtService`. |
| Presentation | `src/presentation/` | Controllers NestJS, `OrderGateway`, Guards, módulos NestJS. Faz o wiring via DI. |
| Shared | `src/shared/` | Tokens de injeção, enums, decorators. Sem lógica de negócio. |

**Fluxo de dependência (unidirecional):**
```
Presentation → Application → Domain ← Infrastructure
```
Infrastructure implementa contratos do Domain mas não é importada por Application ou Domain.

**Estrutura de pastas final:**
```
src/
├── domain/
│   ├── entities/          # User, Customer, Order, OrderItem, Menu, Revenue, Finance, Contact
│   ├── repositories/      # IUserRepository, IOrderRepository, ... (interfaces)
│   └── services/          # IJwtService, IPasswordHasher (interfaces)
├── application/
│   └── use-cases/
│       ├── auth/
│       ├── user/
│       ├── customer/
│       ├── order/
│       ├── menu/
│       ├── revenue/
│       ├── finance/
│       └── contact/
├── infrastructure/
│   ├── prisma/
│   │   └── repositories/  # PrismaUserRepository, PrismaOrderRepository, ...
│   └── services/          # BcryptPasswordHasher, NestJwtService
├── presentation/
│   ├── controllers/       # Migração dos *.controller.ts existentes
│   ├── gateways/          # OrderGateway
│   ├── guards/            # AuthGuard, AuthCustomerGuard, RoleGuard
│   └── modules/           # Módulos NestJS (wiring DI)
└── shared/
    ├── constants/         # injection-tokens.ts
    ├── decorators/        # role.decorator.ts
    └── enums/             # role.enum.ts, financeTypes.enum.ts, contactType.enum.ts
```

---

## Design de Implementação

### Interfaces Principais

**Injection Tokens (`shared/constants/injection-tokens.ts`):**
```typescript
export const INJECTION_TOKENS = {
  USER_REPOSITORY:     Symbol('IUserRepository'),
  CUSTOMER_REPOSITORY: Symbol('ICustomerRepository'),
  ORDER_REPOSITORY:    Symbol('IOrderRepository'),
  MENU_REPOSITORY:     Symbol('IMenuRepository'),
  REVENUE_REPOSITORY:  Symbol('IRevenueRepository'),
  FINANCE_REPOSITORY:  Symbol('IFinanceRepository'),
  CONTACT_REPOSITORY:  Symbol('IContactRepository'),
  JWT_SERVICE:         Symbol('IJwtService'),
  PASSWORD_HASHER:     Symbol('IPasswordHasher'),
} as const;
```

**Interface de repositório (`domain/repositories/order.repository.interface.ts`):**
```typescript
export interface IOrderRepository {
  create(data: CreateOrderData): Promise<Order>;
  findAll(params: FindAllParams): Promise<{ data: Order[]; total: number }>;
  findById(id: string): Promise<Order | null>;
}
```

**Interface de serviço externo (`domain/services/jwt.service.interface.ts`):**
```typescript
export interface IJwtService {
  signUser(payload: UserPayload): string;
  signCustomer(payload: CustomerPayload): string;
  verifyUser(token: string): UserPayload | null;
  verifyCustomer(token: string): CustomerPayload | null;
}
```

**Interface de serviço externo (`domain/services/password-hasher.interface.ts`):**
```typescript
export interface IPasswordHasher {
  hash(plain: string): Promise<string>;
  compare(plain: string, hash: string): Promise<boolean>;
}
```

**Use Case (`application/use-cases/order/create-order.use-case.ts`):**
```typescript
@Injectable()
export class CreateOrderUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.ORDER_REPOSITORY)   private orderRepo: IOrderRepository,
    @Inject(INJECTION_TOKENS.REVENUE_REPOSITORY) private revenueRepo: IRevenueRepository,
    @Inject(INJECTION_TOKENS.FINANCE_REPOSITORY) private financeRepo: IFinanceRepository,
  ) {}

  async execute(input: CreateOrderInput): Promise<Order> {
    const order   = await this.orderRepo.create(input);
    const revenue = await this.revenueRepo.create({ orderId: order.id, value: input.total });
    await this.financeRepo.create({ revenueId: revenue.id, type: FinanceType.RECEIVABLE });
    return order;
  }
}
```

**Wiring no módulo NestJS (`presentation/modules/order.module.ts`):**
```typescript
@Module({
  providers: [
    { provide: INJECTION_TOKENS.ORDER_REPOSITORY,   useClass: PrismaOrderRepository },
    { provide: INJECTION_TOKENS.REVENUE_REPOSITORY, useClass: PrismaRevenueRepository },
    { provide: INJECTION_TOKENS.FINANCE_REPOSITORY, useClass: PrismaFinanceRepository },
    CreateOrderUseCase,
    FindAllOrdersUseCase,
  ],
  controllers: [OrderController],
})
export class OrderModule {}
```

### Modelos de Dados

As entidades de domínio são classes TypeScript puras (sem decoradores de ORM ou de framework). Mapeiam os modelos Prisma existentes mas encapsulam invariantes:

- **`Order`**: agrega `OrderItem[]`; método `calculateLoyaltyPoints()` move a lógica de `utils/function.ts`
- **`Customer`**: método `incrementLoyaltyPoints(points: number)` encapsula a regra de acumulação
- **`Finance`**: método `isOverdue(): boolean` move a verificação atualmente inline em `FinanceService.findAllFinance()`
- **`Revenue`**: encapsula o estado `paid/unpaid` e a lógica de transição de status

Os DTOs de request/response permanecem na camada Presentation (`presentation/controllers/[módulo]/dto/`), sem alteração de contrato.

### Endpoints de API

Todos os endpoints existentes são preservados sem alteração de path, método, formato de request/response ou status code. Não há novos endpoints. Referência completa nos controllers atuais em `backend/src/[módulo]/[módulo].controller.ts`.

---

## Pontos de Integração

**Prisma ORM**
- `PrismaService` migra para `infrastructure/prisma/prisma.service.ts`
- Cada `PrismaXxxRepository` injeta `PrismaService` e implementa a interface `IXxxRepository` correspondente
- Schema e migrations permanecem inalterados

**JWT (`@nestjs/jwt`)**
- `NestJwtService` em `infrastructure/services/nest-jwt.service.ts` implementa `IJwtService`
- Encapsula `JwtService` do NestJS e as duas chaves secretas (user/customer)
- Guards injetam `IJwtService` via token, eliminando a dependência direta de `AuthModule`

**Socket.io (`OrderGateway`)**
- Migra para `presentation/gateways/order.gateway.ts` sem alteração de comportamento
- Injeta `IJwtService` via token para validação do token no handshake (substitui import direto de `AuthService`)

**Resolução das dependências circulares:**

| Circular atual | Causa | Solução |
|---|---|---|
| Auth ↔ User | Guards importam `UserService`; `AuthService` importa `UserModule` | Guards injetam `IUserRepository` diretamente |
| Auth ↔ Customer | Mesmo padrão | Guards injetam `ICustomerRepository` diretamente |
| Auth ↔ Finance | `AuthModule` exporta para módulos de negócio | `IJwtService` exportado de `InfrastructureModule` |
| User ↔ Customer | `CustomerService` usa `UserService` para validação | Use Cases acessam repositórios individuais sem cruzar módulos |

---

## Abordagem de Testes

### Testes Unidade

**Fora de escopo nesta refatoração** (conforme PRD). A nova estrutura habilita testes futuros com injeção de repositórios mock via tokens, sem necessidade de alterar Use Cases.

### Testes de Integração

Fora de escopo.

### Testes de E2E

Fora de escopo.

---

## Sequenciamento de Desenvolvimento

### Ordem de Construção

**Etapa 1 — Domain Layer** *(sem quebra de comportamento)*
1. Criar `src/domain/entities/` com classes puras para todos os 8 agregados
2. Criar `src/domain/repositories/` com interfaces `IXxxRepository`
3. Criar `src/domain/services/` com `IJwtService` e `IPasswordHasher`
4. Criar `src/shared/constants/injection-tokens.ts`
5. Mover enums para `src/shared/enums/`

**Etapa 2 — Application Layer** *(Use Cases substituem serviços)*
1. Criar Use Cases em `src/application/use-cases/[módulo]/`
2. Migrar lógica de negócio dos `*.service.ts` para os Use Cases correspondentes
3. Atualizar controllers para injetar Use Cases em vez de Services
4. Manter `*.service.ts` temporariamente como thin wrappers para evitar quebra durante a transição

**Etapa 3 — Infrastructure Layer** *(repositórios Prisma e serviços concretos)*
1. Criar `PrismaXxxRepository` para cada entidade em `src/infrastructure/prisma/repositories/`
2. Criar `BcryptPasswordHasher` e `NestJwtService` em `src/infrastructure/services/`
3. Migrar `PrismaService` para `src/infrastructure/prisma/`

**Etapa 4 — Presentation + Cleanup** *(wiring final e resolução de circulares)*
1. Reorganizar controllers e gateway em `src/presentation/`
2. Atualizar módulos NestJS com providers via tokens (`{ provide: TOKEN, useClass: Impl }`)
3. Remover `forwardRef` e `*.service.ts` remanescentes
4. Atualizar Guards para injetar `IJwtService` e `IXxxRepository` via tokens
5. Validar compilação TypeScript sem erros e smoke test de endpoints

### Dependências Técnicas

- Nenhuma nova dependência npm necessária — todas as bibliotecas já estão disponíveis no `package.json`
- `@nestjs/jwt`, `bcrypt`, `@prisma/client` permanecem como dependências de infraestrutura
- TypeScript `paths` em `tsconfig.json` pode ser configurado para aliases de caminho (`@domain/*`, `@application/*`) para simplificar imports

---

## Monitoramento e Observabilidade

O projeto não possui infraestrutura de métricas (Prometheus/Grafana) no momento. Durante a refatoração:

- **Logs estruturados**: Substituir `console.log` existentes pelo `Logger` nativo do NestJS (`@nestjs/common`) nos Use Cases e repositórios, com níveis `log`, `warn` e `error`
- **Identificação de erros**: Use Cases lançam exceções de domínio tipadas (`NotFoundException`, `BadRequestException`) capturadas pelo filtro padrão do NestJS
- **Compilação como sinal de saúde**: Cada etapa termina com `npm run build` bem-sucedido como critério de aceitação

---

## Considerações Técnicas

### Decisões Principais

| Decisão | Escolha | Justificativa |
|---|---|---|
| Tokens de injeção | `Symbol` constants | Padrão oficial NestJS; type-safe; sem colisão de nomes |
| Orquestração cross-domain | Use Cases agregadores | Elimina `forwardRef` e acoplamento entre módulos; CreateOrderUseCase injeta repositórios de Order, Revenue e Finance diretamente |
| DTOs na Presentation layer | `presentation/controllers/[módulo]/dto/` | Controllers são o único ponto de entrada HTTP; DTOs não devem vazar para Application ou Domain |
| Entidades de domínio | Classes TypeScript puras | Sem `@Injectable` ou decoradores de ORM no Domain; compatível com NestJS DI quando instanciadas pela Application layer |
| Resolução de circulares | Substituir serviços por repositórios nos Guards | Guards precisam apenas de acesso a dados (repositório), não de lógica de negócio (serviço) |

### Riscos Conhecidos

| Risco | Probabilidade | Mitigação |
|---|---|---|
| Regressão na lógica de criação de pedido (Order→Revenue→Finance) | Alta | Smoke test manual do fluxo completo ao final da Etapa 2 e Etapa 4 |
| `OrderGateway` parar de autenticar após migração de `IJwtService` | Média | Testar conexão WebSocket com token válido e inválido após Etapa 3 |
| Import paths quebrados após reorganização de pastas | Alta | Usar `tsconfig paths` com aliases desde a Etapa 1 e rodar `tsc --noEmit` a cada etapa |
| Etapas acumularem `*.service.ts` obsoletos | Baixa | Remover thin wrappers ao final de cada etapa, não acumular para a Etapa 4 |

### Conformidade com Skills Padrões

Não foram encontrados arquivos em `.claude/rules`. As decisões seguem as convenções do NestJS oficial e os padrões identificados no código existente (nomenclatura, `class-validator`, estrutura de módulos).

### Arquivos Relevantes e Dependentes

**Arquivos que serão movidos/refatorados em todas as etapas:**
- `backend/src/app.module.ts` — atualizado com novos módulos por camada
- `backend/src/main.ts` — sem alteração
- `backend/src/prisma/prisma.service.ts` → `infrastructure/prisma/prisma.service.ts`
- `backend/src/guards/authUser.guard.ts` → `presentation/guards/auth-user.guard.ts`
- `backend/src/guards/authCustomer.guard.ts` → `presentation/guards/auth-customer.guard.ts`
- `backend/src/guards/role.guard.ts` → `presentation/guards/role.guard.ts`
- `backend/src/decorators/role.decorator.ts` → `shared/decorators/role.decorator.ts`
- `backend/src/enums/*.ts` → `shared/enums/*.ts`
- `backend/src/utils/function.ts` — lógica migrada para entidades de domínio; arquivo removido
- `backend/src/auth/auth.service.ts` → lógica split: `NestJwtService` (infra) + `LoginUserUseCase`/`LoginCustomerUseCase` (application)
- `backend/src/order/order.service.ts` → `CreateOrderUseCase`, `FindAllOrdersUseCase`
- `backend/src/order/order.gateway.ts` → `presentation/gateways/order.gateway.ts`
- `backend/src/[módulo]/[módulo].service.ts` (todos) → Use Cases correspondentes
- `backend/src/[módulo]/[módulo].controller.ts` (todos) → `presentation/controllers/[módulo].controller.ts`
- `backend/prisma/schema.prisma` — **sem alteração**
