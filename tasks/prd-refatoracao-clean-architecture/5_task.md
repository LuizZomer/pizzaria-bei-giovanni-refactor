# Tarefa 5.0: Presentation Layer + Cleanup — Controllers, Gateway, Guards, módulos NestJS e remoção de dependências obsoletas

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Etapa final da refatoração: mover todos os controllers para `src/presentation/controllers/`, mover o `OrderGateway` para `src/presentation/gateways/`, refatorar os Guards para usar `IJwtService` e `IXxxRepository` via tokens (eliminando `forwardRef`), criar os módulos NestJS definitivos em `src/presentation/modules/` com o wiring de DI completo, e remover todos os `*.service.ts` thin wrappers e `forwardRef` remanescentes.

Ao final desta tarefa, o sistema deve compilar, rodar e passar em todos os smoke tests sem nenhuma menção a `forwardRef` no código.

**Dependência obrigatória:** As Tarefas 2.0, 3.0 e 4.0 devem estar concluídas antes de iniciar esta.

<skills>
### Conformidade com Skills Padrões

Pesquise as skills em `.claude/skills` que se encaixam antes de implementar. Skills relevantes para esta tarefa:
- `simplify`: usar após a reorganização para verificar se há padrões duplicados entre módulos
</skills>

<requirements>

- Controllers em `src/presentation/controllers/` não devem conter lógica de negócio — apenas mapeiam DTO → input do Use Case e retornam o resultado
- DTOs dos controllers devem ser mantidos nos mesmos formatos (sem alterar contratos de API)
- Os Guards devem injetar `IJwtService` via `INJECTION_TOKENS.JWT_SERVICE` e os repositórios necessários via `INJECTION_TOKENS.XXX_REPOSITORY` — sem importar `AuthService`, `UserService` ou `CustomerService`
- O `OrderGateway` deve injetar `IJwtService` via token para validar o token no handshake — sem importar `AuthModule` ou `AuthService`
- Nenhum arquivo no projeto deve conter `forwardRef` após esta tarefa
- Todos os `*.service.ts` dos módulos de negócio devem ser removidos (não mais necessários após as Tarefas 2.0 e 3.0)
- O `app.module.ts` deve ser atualizado para importar os novos módulos de `src/presentation/modules/`
- `src/main.ts` **não deve ser alterado**

</requirements>

## Subtarefas

### Mover controllers para Presentation Layer

- [x] 5.1 Criar `src/presentation/controllers/auth/auth.controller.ts` — mover conteúdo de `src/auth/auth.controller.ts` (mantendo DTOs e decoradores exatamente como estão)
- [x] 5.2 Criar `src/presentation/controllers/user/user.controller.ts` — mover conteúdo de `src/user/user.controller.ts`
- [x] 5.3 Criar `src/presentation/controllers/customer/customer.controller.ts` — mover conteúdo de `src/customer/customer.controller.ts`
- [x] 5.4 Criar `src/presentation/controllers/order/order.controller.ts` — mover conteúdo de `src/order/order.controller.ts`
- [x] 5.5 Criar `src/presentation/controllers/menu/menu.controller.ts` — mover conteúdo de `src/menu/menu.controller.ts`
- [x] 5.6 Criar `src/presentation/controllers/revenue/revenue.controller.ts` — mover conteúdo de `src/revenue/revenue.controller.ts`
- [x] 5.7 Criar `src/presentation/controllers/finance/finance.controller.ts` — mover conteúdo de `src/finance/finance.controller.ts`
- [x] 5.8 Criar `src/presentation/controllers/contact/contact.controller.ts` — mover conteúdo de `src/contact/contact.controller.ts`
- [x] 5.9 Copiar os DTOs para os subdiretórios correspondentes em `src/presentation/controllers/[módulo]/dto/`

### Mover Gateway para Presentation Layer

- [x] 5.10 Criar `src/presentation/gateways/order.gateway.ts` — mover conteúdo de `src/order/order.gateway.ts`
  - Substituir import direto de `AuthService` por injeção de `IJwtService` via `@Inject(INJECTION_TOKENS.JWT_SERVICE)`
  - A validação do token no handshake passa a usar `this.jwtService.verifyUser(token)` em vez de `authService.checkUserToken(token)`
  - Todos os eventos WebSocket (`newOrder`, etc.) e o comportamento de broadcast devem permanecer idênticos

### Refatorar Guards

- [x] 5.11 Criar `src/presentation/guards/auth-user.guard.ts` — baseado em `src/guards/authUser.guard.ts`
  - Substituir injeção de `AuthService` + `UserService` por:
    - `@Inject(INJECTION_TOKENS.JWT_SERVICE) private jwtService: IJwtService`
    - `@Inject(INJECTION_TOKENS.USER_REPOSITORY) private userRepo: IUserRepository`
  - Fluxo: extrai token do header → `jwtService.verifyUser(token)` → `userRepo.findOne(payload.id)` → lança `UnauthorizedException` se falhar
  - **Elimina forwardRef com AuthModule**

- [x] 5.12 Criar `src/presentation/guards/auth-customer.guard.ts` — baseado em `src/guards/authCustomer.guard.ts`
  - Substitui injeção de `AuthService` + `CustomerService` por:
    - `@Inject(INJECTION_TOKENS.JWT_SERVICE) private jwtService: IJwtService`
    - `@Inject(INJECTION_TOKENS.CUSTOMER_REPOSITORY) private customerRepo: ICustomerRepository`
  - **Elimina forwardRef com AuthModule**

- [x] 5.13 Mover `src/guards/role.guard.ts` para `src/presentation/guards/role.guard.ts` sem alterações de lógica

### Criar módulos NestJS definitivos

- [x] 5.14 Criar `src/presentation/modules/auth.module.ts`
  ```
  providers: [
    { provide: INJECTION_TOKENS.USER_REPOSITORY,     useClass: PrismaUserRepository },
    { provide: INJECTION_TOKENS.CUSTOMER_REPOSITORY, useClass: PrismaCustomerRepository },
    { provide: INJECTION_TOKENS.JWT_SERVICE,         useClass: NestJwtService },
    { provide: INJECTION_TOKENS.PASSWORD_HASHER,     useClass: BcryptPasswordHasher },
    LoginUserUseCase, LoginCustomerUseCase, RegisterCustomerUseCase,
  ]
  controllers: [AuthController]
  ```

- [x] 5.15 Criar `src/presentation/modules/user.module.ts`
  ```
  providers: [
    { provide: INJECTION_TOKENS.USER_REPOSITORY,  useClass: PrismaUserRepository },
    { provide: INJECTION_TOKENS.PASSWORD_HASHER,  useClass: BcryptPasswordHasher },
    CreateUserUseCase, FindAllUsersUseCase, FindOneUserUseCase, UpdateUserUseCase, DeleteUserUseCase,
  ]
  controllers: [UserController]
  ```

- [x] 5.16 Criar `src/presentation/modules/customer.module.ts` com repositório e Use Cases correspondentes

- [x] 5.17 Criar `src/presentation/modules/order.module.ts`
  ```
  providers: [
    { provide: INJECTION_TOKENS.ORDER_REPOSITORY,   useClass: PrismaOrderRepository },
    { provide: INJECTION_TOKENS.REVENUE_REPOSITORY, useClass: PrismaRevenueRepository },
    { provide: INJECTION_TOKENS.FINANCE_REPOSITORY, useClass: PrismaFinanceRepository },
    CreateOrderUseCase, FindAllOrdersUseCase,
    OrderGateway,
  ]
  controllers: [OrderController]
  ```

- [x] 5.18 Criar `src/presentation/modules/menu.module.ts` com repositório e Use Cases correspondentes

- [x] 5.19 Criar `src/presentation/modules/revenue.module.ts`
  - Inclui `ICustomerRepository` pois `PayRevenueUseCase` precisa incrementar loyalty points

- [x] 5.20 Criar `src/presentation/modules/finance.module.ts` com repositório e Use Cases correspondentes

- [x] 5.21 Criar `src/presentation/modules/contact.module.ts` com repositório e Use Cases correspondentes

- [x] 5.22 Criar `src/presentation/modules/infrastructure.module.ts` — módulo global que registra `PrismaService`, `JwtModule` do NestJS e exporta os providers de infraestrutura compartilhados (JWT_SERVICE, PASSWORD_HASHER)

### Atualizar app.module.ts e remover módulos antigos

- [x] 5.23 Atualizar `src/app.module.ts` para importar os módulos de `src/presentation/modules/` em vez dos módulos antigos por domínio
- [x] 5.24 Garantir que os Guards `AuthUserGuard`, `AuthCustomerGuard` e `RoleGuard` do novo `src/presentation/guards/` estão disponíveis como providers nos módulos ou globalmente

### Cleanup — remover arquivos obsoletos

- [x] 5.25 Remover `src/auth/auth.service.ts` (thin wrapper — não mais necessário)
- [x] 5.26 Remover `src/user/user.service.ts` (thin wrapper)
- [x] 5.27 Remover `src/order/order.service.ts` (thin wrapper)
- [x] 5.28 Remover `src/revenue/revenue.service.ts` (thin wrapper)
- [x] 5.29 Remover `src/finance/finance.service.ts` (thin wrapper)
- [x] 5.30 Remover `src/customer/customer.service.ts` (thin wrapper)
- [x] 5.31 Remover `src/menu/menu.service.ts` (thin wrapper)
- [x] 5.32 Remover `src/contact/contact.service.ts` (thin wrapper)
- [x] 5.33 Remover os módulos antigos por domínio (`src/auth/auth.module.ts`, `src/user/user.module.ts`, etc.) após garantir que `app.module.ts` já aponta para os novos
- [x] 5.34 Remover `src/utils/function.ts` (lógica migrada para entidades de domínio)
- [x] 5.35 Remover `src/prisma/prisma.module.ts` e `src/prisma/prisma.service.ts` originais (substituídos por `src/infrastructure/prisma/`)
- [x] 5.36 Confirmar que `grep -r "forwardRef" src/` não retorna nenhum resultado

### Validação final

- [x] 5.37 Rodar `tsc --noEmit` dentro de `backend/` — sem erros
- [x] 5.38 Rodar `npm run build` dentro de `backend/` — deve completar com sucesso
- [x] 5.39 Subir o servidor com `npm run start:dev` — sem erros de DI ou circulares

## Detalhes de Implementação

Consulte a `techspec.md` desta pasta para os detalhes completos. Pontos-chave:

- **Guards sem forwardRef**: hoje `authUser.guard.ts` importa `AuthService` que está em `AuthModule`, criando uma circular. O novo guard injeta `IJwtService` (do `InfrastructureModule`) e `IUserRepository` (do `UserModule`) diretamente via tokens — sem depender de `AuthModule`. Ver tabela de circulares na `techspec.md` seção "Resolução das dependências circulares".
- **OrderGateway e JWT**: hoje o gateway importa `AuthService` para validar o token no handshake. O novo gateway injeta `IJwtService` via token e chama `jwtService.verifyUser(token)` diretamente.
- **Módulos sem `imports` cruzados entre negócio**: cada módulo importa apenas `InfrastructureModule` para obter `PrismaService` e `JwtModule`. Os repositórios são registrados localmente no módulo com seus tokens.
- **Ordem de remoção**: primeiro criar todos os novos arquivos e atualizar `app.module.ts`, confirmar que o sistema compila e roda, só então remover os arquivos antigos (subtarefas 5.25–5.36).

**Exemplo de Guard sem forwardRef:**
```typescript
@Injectable()
export class AuthUserGuard implements CanActivate {
  constructor(
    @Inject(INJECTION_TOKENS.JWT_SERVICE)     private jwtService: IJwtService,
    @Inject(INJECTION_TOKENS.USER_REPOSITORY) private userRepo: IUserRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const token = // extrai do header Authorization
    const payload = this.jwtService.verifyUser(token);
    if (!payload) throw new UnauthorizedException();
    const user = await this.userRepo.findOne(payload.id);
    if (!user || !user.status) throw new UnauthorizedException();
    // injeta user no request para uso nos controllers
    return true;
  }
}
```

## Critérios de Sucesso

- `tsc --noEmit` dentro de `backend/` passa sem erros
- `npm run build` dentro de `backend/` completa com sucesso
- `grep -r "forwardRef" src/` não retorna nenhum resultado
- `npm run start:dev` sobe sem erros ou avisos de dependência circular no console
- Todos os endpoints REST respondem corretamente (mesmos paths, métodos e status codes de antes)
- `OrderGateway` aceita conexões WebSocket com token válido e rejeita com token inválido
- Estrutura de pastas final corresponde exatamente ao diagrama na `techspec.md`

## Testes da Tarefa

> **Nota:** Testes automatizados estão fora do escopo desta refatoração conforme definido no PRD. A verificação é feita via compilação TypeScript e smoke tests manuais abrangentes.

- [x] `cd backend && tsc --noEmit` — sem erros
- [x] `cd backend && npm run build` — build completo sem erros
- [x] `grep -r "forwardRef" src/` — sem resultados
- [x] `grep -r "from.*service" src/application/ src/domain/` — sem resultados (Use Cases não importam Services)
- [x] Smoke test Auth: `POST /auth/login` com credenciais válidas → 200 com `accessToken`
- [x] Smoke test Auth: `POST /auth/login` com credenciais inválidas → 401 ou 404
- [x] Smoke test User: `GET /user` com token válido → 200 com lista paginada
- [x] Smoke test User: `GET /user` sem token → 401
- [x] Smoke test Order: `POST /order` com body válido → order + revenue + finance criados
- [x] Smoke test Order: WebSocket conecta com token válido e recebe evento `newOrder` após criar pedido
- [x] Smoke test Finance: `GET /finance?page=1&take=10` → 200 com dados paginados
- [x] Smoke test Revenue: `PATCH /revenue/:id/pay` → atualiza status e loyalty points

## Arquivos relevantes

**Criados nesta tarefa:**
- `backend/src/presentation/controllers/[módulo]/*.controller.ts` (8 arquivos)
- `backend/src/presentation/controllers/[módulo]/dto/*.ts` (DTOs copiados)
- `backend/src/presentation/gateways/order.gateway.ts`
- `backend/src/presentation/guards/auth-user.guard.ts`
- `backend/src/presentation/guards/auth-customer.guard.ts`
- `backend/src/presentation/guards/role.guard.ts`
- `backend/src/presentation/modules/*.module.ts` (9 arquivos)

**Modificados nesta tarefa:**
- `backend/src/app.module.ts`

**Removidos nesta tarefa (após validação):**
- `backend/src/[módulo]/[módulo].service.ts` (8 thin wrappers)
- `backend/src/[módulo]/[módulo].module.ts` (8 módulos antigos)
- `backend/src/[módulo]/[módulo].controller.ts` (8 controllers antigos)
- `backend/src/guards/` (pasta inteira — movida para presentation)
- `backend/src/utils/function.ts`
- `backend/src/prisma/` (pasta inteira — movida para infrastructure)

**Não alterar:**
- `backend/src/main.ts`
- `backend/prisma/schema.prisma`
