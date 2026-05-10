# Tarefa 3.0: Application Layer (Demais módulos) — Use Cases de Customer, Order, Menu, Revenue, Finance e Contact

<critical>Ler os arquivos de prd.md e techspec.md desta pasta, se você não ler esses arquivos sua tarefa será invalidada</critical>

## Visão Geral

Criar os Use Cases para os módulos restantes de negócio: Customer, Order, Menu, Revenue, Finance e Contact. O Use Case mais crítico desta tarefa é o `CreateOrderUseCase`, que orquestra a criação de Order → Revenue → Finance em sequência, eliminando a dependência circular atual entre `OrderService → RevenueService → FinanceService`. Ao final, todos os `*.service.ts` desses módulos viram thin wrappers.

**Dependência obrigatória:** A Tarefa 1.0 deve estar concluída antes de iniciar esta. A Tarefa 2.0 pode ser desenvolvida em paralelo.

<skills>
### Conformidade com Skills Padrões

Pesquise as skills em `.claude/skills` que se encaixam antes de implementar. Skills relevantes para esta tarefa:
- `simplify`: usar após criar os Use Cases para revisar reuso e qualidade
</skills>

<requirements>

- Use Cases dependem apenas de interfaces do Domain Layer (Tarefa 1.0) — sem imports de `PrismaService`, `bcrypt`, `JwtService` ou outros serviços concretos
- `CreateOrderUseCase` deve injetar diretamente `IOrderRepository`, `IRevenueRepository` e `IFinanceRepository` — eliminando a dependência `OrderService → RevenueService` e o consequente acoplamento em cadeia
- A lógica de cálculo de `loyaltyPoints` no `PayRevenueUseCase` deve chamar `order.calculateLoyaltyPoints()` da entidade `Order` (criada na Tarefa 1.0), não a função `loyaltyPointsCheck` de `utils/function.ts`
- Os contratos públicos dos controllers existentes não devem ser alterados
- Os `*.service.ts` desses módulos devem ser convertidos em thin wrappers ao final desta tarefa

</requirements>

## Subtarefas

### Customer Use Cases

- [x] 3.1 Criar `src/application/use-cases/customer/find-all-customers.use-case.ts`
  - Recebe: `{ page, take, search }`
  - Comportamento: busca customers paginados via `ICustomerRepository.findAll()`
  - Migra lógica de `CustomerService.findAll()`

- [x] 3.2 Criar `src/application/use-cases/customer/find-one-customer.use-case.ts`
  - Recebe: `{ id: string }`
  - Comportamento: busca customer via `ICustomerRepository.findOne()`, lança `NotFoundException` se não encontrado

- [x] 3.3 Criar `src/application/use-cases/customer/update-customer.use-case.ts`
  - Recebe: `{ id: string, data: UpdateCustomerDto }`
  - Comportamento: verifica existência, atualiza via `ICustomerRepository.update()`

- [x] 3.4 Criar `src/application/use-cases/customer/delete-customer.use-case.ts`
  - Recebe: `{ id: string }`
  - Comportamento: verifica existência, deleta via `ICustomerRepository.delete()`

- [x] 3.5 Criar `src/application/use-cases/customer/increment-loyalty-points.use-case.ts`
  - Recebe: `{ id: string, loyalty_points: number }`
  - Comportamento: incrementa pontos via `ICustomerRepository.incrementLoyaltyPoints()`
  - Este Use Case será chamado internamente pelo `PayRevenueUseCase`

### Order Use Cases

- [x] 3.6 Criar `src/application/use-cases/order/create-order.use-case.ts` **(crítico)**
  - Recebe: `CreateOrderDTO`
  - Injeta: `IOrderRepository`, `IRevenueRepository`, `IFinanceRepository`
  - Comportamento:
    1. Valida que `OrderItems` não está vazio
    2. Cria order via `IOrderRepository.create()` com os items
    3. Calcula `value` somando `Menu.value * quantity` para cada item
    4. Cria revenue via `IRevenueRepository.create()` com `orderId`, `value`, `customerId`, `customerName`
    5. Cria finance via `IFinanceRepository.create()` com `type: FinanceType.RECEIVABLE`, `dueDate: today+1`, `value`, `revenueId`
    6. Se `customerId` presente, cria `OrderLog` via `IOrderRepository.createLog()`
  - Migra e consolida a lógica de `OrderService.createOrder()` + `RevenueService.createRevenueAccount()` + `FinanceService.createFinance()`
  - **Elimina a dependência circular OrderService → RevenueService → FinanceService**

- [x] 3.7 Criar `src/application/use-cases/order/find-all-orders.use-case.ts`
  - Recebe: `{ revenue?: string, sequence?: string }`
  - Comportamento: busca orders com filtros via `IOrderRepository.findAll()`
  - Migra lógica de `OrderService.FindAllOrder()`

### Menu Use Cases

- [x] 3.8 Criar `src/application/use-cases/menu/create-menu.use-case.ts`
  - Migra lógica de `MenuService.create()`

- [x] 3.9 Criar `src/application/use-cases/menu/find-all-menu.use-case.ts`
  - Recebe: `{ page, take, search, type }`
  - Migra lógica de `MenuService.findAll()`

- [x] 3.10 Criar `src/application/use-cases/menu/find-one-menu.use-case.ts`
  - Migra lógica de `MenuService.findOne()`

- [x] 3.11 Criar `src/application/use-cases/menu/update-menu.use-case.ts`
  - Migra lógica de `MenuService.update()`

- [x] 3.12 Criar `src/application/use-cases/menu/delete-menu.use-case.ts`
  - Migra lógica de `MenuService.remove()`

### Revenue Use Cases

- [x] 3.13 Criar `src/application/use-cases/revenue/find-all-revenue.use-case.ts`
  - Migra lógica de `RevenueService.findAllRevenue()`

- [x] 3.14 Criar `src/application/use-cases/revenue/pay-revenue.use-case.ts`
  - Recebe: `{ revenueId: string, orderInfo: { customerId: string | null, items: { type, quantity }[] } }`
  - Comportamento:
    1. Busca status atual do revenue via `IRevenueRepository.findOne()`
    2. Atualiza status do revenue via `IRevenueRepository.update()`
    3. Atualiza status do finance vinculado via `IFinanceRepository.updateStatusByRevenueId()`
    4. Se `customerId` presente e customer ativo, chama `IncrementLoyaltyPointsUseCase` ou `ICustomerRepository.incrementLoyaltyPoints()` passando `order.calculateLoyaltyPoints()` como pontos
  - Migra lógica de `RevenueService.payRevenue()` (`revenue.service.ts:62-103`)

- [x] 3.15 Criar `src/application/use-cases/revenue/delete-revenue.use-case.ts`
  - Migra lógica de `RevenueService.delete()`

### Finance Use Cases

- [x] 3.16 Criar `src/application/use-cases/finance/find-all-finance.use-case.ts`
  - Recebe: `{ page, take, status, type, initialDate, finalDate }`
  - Comportamento: busca finances paginados, usa `Finance.isOverdue()` para marcar overdue
  - Migra lógica de `FinanceService.findAllFinance()` (`finance.service.ts:29-113`)

- [x] 3.17 Criar `src/application/use-cases/finance/create-finance.use-case.ts`
  - Migra lógica de `FinanceService.createFinance()`

- [x] 3.18 Criar `src/application/use-cases/finance/update-finance.use-case.ts`
  - Migra lógica de `FinanceService.updateFinance()`

- [x] 3.19 Criar `src/application/use-cases/finance/delete-finance.use-case.ts`
  - Migra lógica de `FinanceService.delete()`

- [x] 3.20 Criar `src/application/use-cases/finance/general-income-calc.use-case.ts`
  - Migra lógica de `FinanceService.generalIncomeCalc()` com `calcIncome()` e `calcIncomeExpected()`

### Contact Use Cases

- [x] 3.21 Criar `src/application/use-cases/contact/create-contact.use-case.ts`
- [x] 3.22 Criar `src/application/use-cases/contact/find-all-contacts.use-case.ts`
- [x] 3.23 Criar `src/application/use-cases/contact/update-contact.use-case.ts`
- [x] 3.24 Criar `src/application/use-cases/contact/delete-contact.use-case.ts`

### Atualização dos módulos existentes

- [x] 3.25 Atualizar módulos de cada domínio para registrar os Use Cases como providers
- [x] 3.26 Atualizar controllers de cada domínio para injetar Use Cases em vez de Services
- [x] 3.27 Converter `order.service.ts`, `revenue.service.ts`, `finance.service.ts`, `customer.service.ts`, `menu.service.ts`, `contact.service.ts` em thin wrappers
- [x] 3.28 Rodar `tsc --noEmit` dentro de `backend/` e garantir que compila sem erros

## Detalhes de Implementação

Consulte a `techspec.md` desta pasta para os detalhes completos. Pontos-chave:

- **`CreateOrderUseCase` é o caso mais crítico**: hoje a cadeia é `OrderService → RevenueService → FinanceService` criando acoplamento entre módulos. O Use Case injeta os 3 repositórios diretamente, eliminando esse acoplamento. Ver sequenciamento detalhado na `techspec.md` seção "Resolução das dependências circulares".
- **`PayRevenueUseCase`**: a lógica de `loyaltyPointsCheck` deve usar o método `Order.calculateLoyaltyPoints()` da entidade, não a função utilitária de `utils/function.ts`
- **`FindAllFinanceUseCase`**: a lógica de `isOverdue` que hoje está inline (`finance.service.ts:99`) deve chamar `Finance.isOverdue()` da entidade
- Os thin wrappers devem apenas delegar: `return this.createOrderUseCase.execute(dto)`

**Fluxo do `CreateOrderUseCase`:**
```
execute(input) →
  1. IOrderRepository.create(input)           // cria pedido com items
  2. calcular value (items × preços)
  3. IRevenueRepository.create({orderId, value, ...})
  4. IFinanceRepository.create({revenueId, type: RECEIVABLE, dueDate: today+1, ...})
  5. se customerId → IOrderRepository.createLog({customerId, orderId})
```

## Critérios de Sucesso

- `tsc --noEmit` dentro de `backend/` passa sem erros
- `npm run start:dev` sobe sem erros de DI ou de dependências circulares
- Smoke test: `POST /order` cria pedido e gera revenue + finance automaticamente
- Smoke test: `PATCH /revenue/:id/pay` atualiza status de revenue, finance e loyalty points do customer
- Smoke test: `GET /finance` retorna lista paginada com filtros funcionando
- Nenhum Use Case importa outro Service diretamente (somente interfaces via `@Inject`)

## Testes da Tarefa

> **Nota:** Testes automatizados estão fora do escopo desta refatoração conforme definido no PRD. A verificação é feita via compilação TypeScript e smoke test manual.

- [x] `cd backend && tsc --noEmit` — deve completar sem erros
- [ ] `npm run start:dev` — servidor deve subir sem avisos de dependência circular
- [ ] Smoke test: `POST /order` com body válido → order criada, revenue e finance criados na sequência
- [ ] Smoke test: `POST /order` com `OrderItems: []` → retorna status 400 com mensagem de erro
- [ ] Smoke test: `PATCH /revenue/:id/pay` → status de revenue e finance atualizados
- [ ] Smoke test: `GET /finance?page=1&take=10` → retorna lista paginada de finances
- [ ] Smoke test: `GET /menu` → retorna lista de itens do menu

## Arquivos relevantes

**Criados nesta tarefa:**
- `backend/src/application/use-cases/customer/*.use-case.ts` (5 arquivos)
- `backend/src/application/use-cases/order/create-order.use-case.ts`
- `backend/src/application/use-cases/order/find-all-orders.use-case.ts`
- `backend/src/application/use-cases/menu/*.use-case.ts` (5 arquivos)
- `backend/src/application/use-cases/revenue/*.use-case.ts` (3 arquivos)
- `backend/src/application/use-cases/finance/*.use-case.ts` (5 arquivos)
- `backend/src/application/use-cases/contact/*.use-case.ts` (4 arquivos)

**Modificados nesta tarefa (thin wrappers):**
- `backend/src/order/order.service.ts`
- `backend/src/revenue/revenue.service.ts`
- `backend/src/finance/finance.service.ts`
- `backend/src/customer/customer.service.ts`
- `backend/src/menu/menu.service.ts`
- `backend/src/contact/contact.service.ts`
- Módulos e controllers correspondentes de cada domínio

**Referência (não alterar o schema):**
- `backend/src/order/order.service.ts` — lógica a ser migrada
- `backend/src/revenue/revenue.service.ts` — lógica a ser migrada (incluindo `payRevenue` com loyalty points)
- `backend/src/finance/finance.service.ts` — lógica a ser migrada (incluindo `calcIncome`, `isOverdue` inline)
- `backend/prisma/schema.prisma` — schema de referência para entender os relacionamentos
