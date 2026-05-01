# Tarefa 2.0: Application Layer (Auth + User) — Use Cases de autenticação e gerenciamento de usuários

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Criar os Use Cases da camada de Application para os módulos de autenticação (`auth`) e de usuário (`user`). Cada Use Case substitui um método do `AuthService` ou `UserService` correspondente. Ao final desta tarefa, os controllers de auth e user devem injetar Use Cases em vez de Services diretamente, enquanto os `*.service.ts` viram thin wrappers temporários delegando para os Use Cases.

**Dependência obrigatória:** A Tarefa 1.0 deve estar concluída antes de iniciar esta.

<skills>
### Conformidade com Skills Padrões

Pesquise as skills em `.claude/skills` que se encaixam antes de implementar. Skills relevantes para esta tarefa:
- `simplify`: usar após criar os Use Cases para revisar reuso e qualidade
</skills>

<requirements>

- Use Cases devem depender **apenas** de interfaces definidas na Tarefa 1.0 (`IJwtService`, `IPasswordHasher`, `IUserRepository`, `ICustomerRepository`) — sem imports de `PrismaService`, `bcrypt` ou `JwtService` do NestJS
- Use Cases devem receber e retornar tipos de domínio (entidades de `src/domain/entities/`) ou primitivos, nunca tipos de `@prisma/client`
- Cada Use Case deve ter responsabilidade única (um método público `execute(...)`)
- Os controllers `auth.controller.ts` e `user.controller.ts` existentes devem ser atualizados para injetar os Use Cases
- Os `auth.service.ts` e `user.service.ts` devem virar thin wrappers delegando para os Use Cases (serão removidos na Tarefa 5.0)
- O contrato público dos controllers (paths, métodos HTTP, DTOs, status codes) não deve ser alterado

</requirements>

## Subtarafas

### Auth Use Cases

- [ ] 2.1 Criar `src/application/use-cases/auth/login-user.use-case.ts`
  - Recebe: `{ username: string, password: string }`
  - Comportamento: busca user por username via `IUserRepository`, valida status, compara senha via `IPasswordHasher`, atualiza `lastAccess`, retorna token via `IJwtService.signUser()`
  - Migra lógica de `AuthService.userLogin()` (`auth.service.ts:74-101`)

- [ ] 2.2 Criar `src/application/use-cases/auth/login-customer.use-case.ts`
  - Recebe: `{ email: string, password: string }`
  - Comportamento: busca customer por email via `ICustomerRepository`, valida status, compara senha via `IPasswordHasher`, retorna token via `IJwtService.signCustomer()`
  - Migra lógica de `AuthService.customerLogin()` (`auth.service.ts:144-163`)

- [ ] 2.3 Criar `src/application/use-cases/auth/register-customer.use-case.ts`
  - Recebe: `customerRegisterDTO`
  - Comportamento: faz hash da senha via `IPasswordHasher`, cria customer via `ICustomerRepository`
  - Migra lógica de `AuthService.customerRegister()` (`auth.service.ts:165-181`)

### User Use Cases

- [ ] 2.4 Criar `src/application/use-cases/user/create-user.use-case.ts`
  - Recebe: `CreateUserDto`
  - Comportamento: verifica username único via `IUserRepository.countByUsername()`, faz hash da senha via `IPasswordHasher`, cria user via `IUserRepository.create()`
  - Migra lógica de `UserService.create()` (`user.service.ts:23-56`)

- [ ] 2.5 Criar `src/application/use-cases/user/find-all-users.use-case.ts`
  - Recebe: `{ page, take, search, role }`
  - Comportamento: valida `page >= 1`, busca users paginados via `IUserRepository.findAll()`
  - Migra lógica de `UserService.findAll()` (`user.service.ts:58-105`)

- [ ] 2.6 Criar `src/application/use-cases/user/find-one-user.use-case.ts`
  - Recebe: `{ id: string }`
  - Comportamento: busca user via `IUserRepository.findOne()`, lança `NotFoundException` se não encontrado
  - Migra lógica de `UserService.findOne()` (`user.service.ts:107-127`)

- [ ] 2.7 Criar `src/application/use-cases/user/update-user.use-case.ts`
  - Recebe: `{ id: string, data: UpdateUserDto }`
  - Comportamento: verifica existência, faz hash da senha se fornecida via `IPasswordHasher`, atualiza via `IUserRepository.update()`
  - Migra lógica de `UserService.update()` (`user.service.ts:129-165`)

- [ ] 2.8 Criar `src/application/use-cases/user/delete-user.use-case.ts`
  - Recebe: `{ id: string, requestingUserId: string }`
  - Comportamento: verifica existência, valida que não é o próprio usuário, valida mínimo de admins via `IUserRepository.countByRole()`, deleta via `IUserRepository.delete()`
  - Migra lógica de `UserService.remove()` (`user.service.ts:167-183`)

### Atualização dos módulos existentes

- [ ] 2.9 Atualizar `src/auth/auth.module.ts` para registrar os Use Cases de auth como providers
- [ ] 2.10 Atualizar `src/user/user.module.ts` para registrar os Use Cases de user como providers
- [ ] 2.11 Atualizar `src/auth/auth.controller.ts` para injetar e chamar os Use Cases (o controller deve apenas mapear DTO → input do Use Case e retornar o resultado)
- [ ] 2.12 Atualizar `src/user/user.controller.ts` para injetar e chamar os Use Cases
- [ ] 2.13 Converter `src/auth/auth.service.ts` em thin wrapper (cada método chama o Use Case correspondente)
- [ ] 2.14 Converter `src/user/user.service.ts` em thin wrapper (cada método chama o Use Case correspondente)
- [ ] 2.15 Rodar `tsc --noEmit` dentro de `backend/` e garantir que compila sem erros

## Detalhes de Implementação

Consulte a `techspec.md` desta pasta para os detalhes completos. Pontos-chave:

- Use Cases devem ser decorados com `@Injectable()` do NestJS para funcionar no sistema de DI, mas não devem injetar implementações concretas — injetam apenas tokens com `@Inject(INJECTION_TOKENS.XXX)`
- Nesta tarefa, as implementações concretas ainda não existem (serão criadas na Tarefa 4.0). Para que o sistema compile e rode, os módulos devem provisoriamente fornecer as implementações concretas existentes (ex: `AuthService` como provider temporário para `IJwtService`)
- Estratégia de thin wrapper: `AuthService.userLogin()` passa a chamar `this.loginUserUseCase.execute({...})` e retornar o resultado
- O objetivo final dos Use Cases é receber/retornar entidades de domínio, mas nesta etapa de transição é aceitável retornar os mesmos formatos que os services atuais retornam, para não quebrar os controllers

**Exemplo de thin wrapper em `auth.service.ts`:**
```typescript
async userLogin(dto: loginUserDTO) {
  return this.loginUserUseCase.execute(dto);
}
```

**Exemplo de Use Case injetando via token (provisório até Tarefa 4.0):**
```typescript
@Injectable()
export class LoginUserUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY) private userRepo: IUserRepository,
    @Inject(INJECTION_TOKENS.JWT_SERVICE)     private jwtService: IJwtService,
    @Inject(INJECTION_TOKENS.PASSWORD_HASHER) private hasher: IPasswordHasher,
  ) {}

  async execute({ username, password }: LoginUserInput): Promise<{ accessToken: string }> {
    // lógica migrada de AuthService.userLogin()
  }
}
```

## Critérios de Sucesso

- `tsc --noEmit` dentro de `backend/` passa sem erros
- `npm run start:dev` sobe sem erros de DI
- Smoke test manual: `POST /auth/login` retorna token válido
- Smoke test manual: `GET /user` com token válido retorna lista de usuários
- Nenhum Use Case importa `PrismaService`, `bcrypt` ou `JwtService` diretamente

## Testes da Tarefa

> **Nota:** Testes automatizados estão fora do escopo desta refatoração conforme definido no PRD. A verificação é feita via compilação TypeScript e smoke test manual.

- [ ] `cd backend && tsc --noEmit` — deve completar sem erros
- [ ] `npm run start:dev` — servidor deve subir sem erros
- [ ] Smoke test: `POST /auth/login` com credenciais válidas retorna `{ accessToken: "..." }`
- [ ] Smoke test: `POST /auth/login` com credenciais inválidas retorna status 401 ou 404
- [ ] Smoke test: `GET /user` com token válido retorna lista paginada de usuários
- [ ] Smoke test: `POST /user` cria novo usuário com sucesso

## Arquivos relevantes

**Criados nesta tarefa:**
- `backend/src/application/use-cases/auth/login-user.use-case.ts`
- `backend/src/application/use-cases/auth/login-customer.use-case.ts`
- `backend/src/application/use-cases/auth/register-customer.use-case.ts`
- `backend/src/application/use-cases/user/create-user.use-case.ts`
- `backend/src/application/use-cases/user/find-all-users.use-case.ts`
- `backend/src/application/use-cases/user/find-one-user.use-case.ts`
- `backend/src/application/use-cases/user/update-user.use-case.ts`
- `backend/src/application/use-cases/user/delete-user.use-case.ts`

**Modificados nesta tarefa:**
- `backend/src/auth/auth.module.ts`
- `backend/src/auth/auth.controller.ts`
- `backend/src/auth/auth.service.ts` (thin wrapper)
- `backend/src/user/user.module.ts`
- `backend/src/user/user.controller.ts`
- `backend/src/user/user.service.ts` (thin wrapper)

**Referência (não alterar):**
- `backend/src/auth/auth.service.ts` — lógica a ser migrada (antes de converter em thin wrapper)
- `backend/src/user/user.service.ts` — lógica a ser migrada (antes de converter em thin wrapper)
- `backend/src/auth/dto/*.ts` — DTOs preservados sem alteração
- `backend/src/user/dto/*.ts` — DTOs preservados sem alteração
