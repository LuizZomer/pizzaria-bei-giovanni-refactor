# Tarefa 4.0: Infrastructure Layer — PrismaService, repositórios Prisma e serviços concretos

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Criar todas as implementações concretas da camada de infraestrutura: mover o `PrismaService` para o local definitivo, criar os 7 repositórios Prisma que implementam as interfaces do Domain Layer, e criar os serviços concretos `BcryptPasswordHasher` e `NestJwtService`. Esta camada implementa os contratos definidos na Tarefa 1.0 sem que nenhuma outra camada precise conhecê-la diretamente.

**Dependência obrigatória:** A Tarefa 1.0 deve estar concluída. As Tarefas 2.0 e 3.0 podem estar em progresso em paralelo.

<skills>
### Conformidade com Skills Padrões

Pesquise as skills em `.claude/skills` que se encaixam antes de implementar. Skills relevantes para esta tarefa:
- `simplify`: usar após criar os repositórios para verificar reuso de padrões entre implementações similares
</skills>

<requirements>

- Os repositórios Prisma devem implementar exatamente as interfaces definidas em `src/domain/repositories/` (Tarefa 1.0) — sem adicionar métodos extras
- `BcryptPasswordHasher` deve implementar `IPasswordHasher` encapsulando `bcrypt` — sem expor `bcrypt` para fora
- `NestJwtService` deve implementar `IJwtService` encapsulando o `JwtService` do `@nestjs/jwt` com as duas configurações de `issuer`/`audience` (user e customer)
- `PrismaService` deve ser movido de `src/prisma/` para `src/infrastructure/prisma/` e o módulo antigo deve re-exportar do novo local (para não quebrar imports existentes ainda nesta etapa)
- O `schema.prisma` e as migrations **não devem ser alterados**
- Os repositórios Prisma retornam dados que podem ser mapeados para as entidades de domínio — o mapeamento deve ocorrer dentro do repositório (ex: `prismaResult` → `new Order(...)`)

</requirements>

## Subtarefas

### PrismaService

- [ ] 4.1 Criar `src/infrastructure/prisma/prisma.service.ts` — copiar conteúdo de `src/prisma/prisma.service.ts`
- [ ] 4.2 Criar `src/infrastructure/prisma/prisma.module.ts` — módulo NestJS que exporta `PrismaService`
- [ ] 4.3 Atualizar `src/prisma/prisma.service.ts` para re-exportar de `src/infrastructure/prisma/prisma.service.ts` (manter retrocompatibilidade até Tarefa 5.0)

### Repositórios Prisma

- [ ] 4.4 Criar `src/infrastructure/prisma/repositories/prisma-user.repository.ts`
  - Implementa `IUserRepository`
  - Injeta `PrismaService`
  - Métodos: `create`, `findAll` (com paginação e filtros), `findOne`, `findByUsername`, `update`, `delete`, `countByRole`, `countByUsername`
  - Referência de queries: `user.service.ts`

- [ ] 4.5 Criar `src/infrastructure/prisma/repositories/prisma-customer.repository.ts`
  - Implementa `ICustomerRepository`
  - Métodos: `findAll`, `findOne`, `findByEmail`, `update`, `delete`, `incrementLoyaltyPoints`
  - Referência de queries: `customer.service.ts`

- [ ] 4.6 Criar `src/infrastructure/prisma/repositories/prisma-order.repository.ts`
  - Implementa `IOrderRepository`
  - Métodos: `create` (com `OrderItems` aninhados e include de `Menu`), `findAll` (com filtros de `revenue.status` e `sequence`), `createLog`
  - Referência de queries: `order.service.ts:29-76` e `order.service.ts:78-107`

- [ ] 4.7 Criar `src/infrastructure/prisma/repositories/prisma-menu.repository.ts`
  - Implementa `IMenuRepository`
  - Métodos: `create`, `findAll`, `findOne`, `update`, `delete`, `count`
  - Referência de queries: `menu.service.ts`

- [ ] 4.8 Criar `src/infrastructure/prisma/repositories/prisma-revenue.repository.ts`
  - Implementa `IRevenueRepository`
  - Métodos: `create`, `findAll`, `findOne`, `update`, `delete`, `count`
  - Referência de queries: `revenue.service.ts`

- [ ] 4.9 Criar `src/infrastructure/prisma/repositories/prisma-finance.repository.ts`
  - Implementa `IFinanceRepository`
  - Métodos: `create`, `findAll` (com paginação, filtros e select específico incluindo `User.fullName`), `count`, `update`, `delete`, `findByRevenueId`, `updateStatusByRevenueId`, `findAllForCalc`
  - Referência de queries: `finance.service.ts`

- [ ] 4.10 Criar `src/infrastructure/prisma/repositories/prisma-contact.repository.ts`
  - Implementa `IContactRepository`
  - Métodos: `create`, `findAll`, `findOne`, `update`, `delete`
  - Referência de queries: `contact.service.ts`

### Serviços concretos

- [ ] 4.11 Criar `src/infrastructure/services/bcrypt-password-hasher.ts`
  - Implementa `IPasswordHasher`
  - `hash(plain: string): Promise<string>` → `bcrypt.hashSync(plain, await bcrypt.genSalt())`
  - `compare(plain: string, hash: string): Promise<boolean>` → `bcrypt.compare(plain, hash)`
  - Referência: lógica espalhada em `auth.service.ts:88`, `auth.service.ts:168`, `user.service.ts:36`

- [ ] 4.12 Criar `src/infrastructure/services/nest-jwt.service.ts`
  - Implementa `IJwtService`
  - Injeta `JwtService` do `@nestjs/jwt`
  - `signUser(payload)` → `jwtService.sign(payload, { expiresIn: '1 days', issuer: 'userLogin', audience: 'user' })`
  - `signCustomer(payload)` → `jwtService.sign(payload, { expiresIn: '3 days', issuer: 'customerLogin', audience: 'customer' })`
  - `verifyUser(token)` → `jwtService.verify(token, { issuer: 'userLogin', audience: 'user' })` — retorna `null` em caso de exceção
  - `verifyCustomer(token)` → análogo ao user
  - Referência: `auth.service.ts:34-73` e `auth.service.ts:103-141`

### Validação

- [ ] 4.13 Rodar `tsc --noEmit` dentro de `backend/` para validar tipagem das implementações contra as interfaces

## Detalhes de Implementação

Consulte a `techspec.md` desta pasta para os detalhes completos. Pontos-chave:

- Os repositórios Prisma **não são registrados em módulos NestJS nesta tarefa** — o wiring de DI (providers com tokens) acontece na Tarefa 5.0. Nesta tarefa, apenas criamos as classes.
- O mapeamento Prisma → Entidade de domínio deve acontecer dentro do repositório. Exemplo para `PrismaOrderRepository.findAll()`: o resultado do Prisma deve ser convertido para objetos `Order` com seus `OrderItem[]`.
- `NestJwtService.verifyUser()` deve retornar `null` (não lançar exceção) quando o token for inválido — os Guards (Tarefa 5.0) são responsáveis por tratar o `null` e lançar `UnauthorizedException`.
- `PrismaFinanceRepository.findAll()` deve replicar exatamente o `select` de `finance.service.ts:67-82`, incluindo `User.fullName` e excluindo `Revenue`, `revenueId`, `userId`.

**Estrutura de arquivos a criar:**
```
src/infrastructure/
├── prisma/
│   ├── prisma.service.ts
│   ├── prisma.module.ts
│   └── repositories/
│       ├── prisma-user.repository.ts
│       ├── prisma-customer.repository.ts
│       ├── prisma-order.repository.ts
│       ├── prisma-menu.repository.ts
│       ├── prisma-revenue.repository.ts
│       ├── prisma-finance.repository.ts
│       └── prisma-contact.repository.ts
└── services/
    ├── bcrypt-password-hasher.ts
    └── nest-jwt.service.ts
```

## Critérios de Sucesso

- `tsc --noEmit` dentro de `backend/` passa sem erros
- Cada repositório Prisma implementa corretamente a interface do domínio correspondente (TypeScript valida isso em tempo de compilação)
- `BcryptPasswordHasher` implementa `IPasswordHasher` sem expor `bcrypt` diretamente
- `NestJwtService` implementa `IJwtService` suportando os dois contextos (user e customer)
- `PrismaService` está disponível em `src/infrastructure/prisma/` e o re-export em `src/prisma/` mantém o sistema funcionando

## Testes da Tarefa

> **Nota:** Testes automatizados estão fora do escopo desta refatoração conforme definido no PRD. A verificação é feita via compilação TypeScript.

- [ ] `cd backend && tsc --noEmit` — deve completar sem erros (TypeScript valida automaticamente que cada repositório implementa sua interface)
- [ ] Verificar que `src/infrastructure/` não importa nada de `src/application/` ou `src/domain/` além das interfaces (use `grep -r "from.*application\|from.*use-case" src/infrastructure/`)
- [ ] Verificar que `NestJwtService.verifyUser()` retorna `null` ao receber token inválido (testar manualmente com token malformado)

## Arquivos relevantes

**Criados nesta tarefa:**
- `backend/src/infrastructure/prisma/prisma.service.ts`
- `backend/src/infrastructure/prisma/prisma.module.ts`
- `backend/src/infrastructure/prisma/repositories/prisma-user.repository.ts`
- `backend/src/infrastructure/prisma/repositories/prisma-customer.repository.ts`
- `backend/src/infrastructure/prisma/repositories/prisma-order.repository.ts`
- `backend/src/infrastructure/prisma/repositories/prisma-menu.repository.ts`
- `backend/src/infrastructure/prisma/repositories/prisma-revenue.repository.ts`
- `backend/src/infrastructure/prisma/repositories/prisma-finance.repository.ts`
- `backend/src/infrastructure/prisma/repositories/prisma-contact.repository.ts`
- `backend/src/infrastructure/services/bcrypt-password-hasher.ts`
- `backend/src/infrastructure/services/nest-jwt.service.ts`

**Modificados nesta tarefa:**
- `backend/src/prisma/prisma.service.ts` (re-export)

**Referência (não alterar):**
- `backend/src/prisma/prisma.service.ts` — conteúdo original a ser copiado
- `backend/src/auth/auth.service.ts:34-141` — referência para `NestJwtService`
- `backend/src/finance/finance.service.ts:67-82` — referência para select específico do Finance
- `backend/prisma/schema.prisma` — schema inalterado de referência
- `backend/src/domain/repositories/*.interface.ts` (Tarefa 1.0) — interfaces a serem implementadas
