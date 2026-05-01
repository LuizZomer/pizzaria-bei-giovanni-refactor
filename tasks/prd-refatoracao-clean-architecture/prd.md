# PRD: Refatoração do Backend para Clean Architecture

## Visão Geral

O backend da Pizzaria Bei Giovanni foi construído de forma modular no NestJS, mas sem uma arquitetura elaborada, resultando em mistura de responsabilidades — serviços acessam o banco diretamente, lógica de negócio fica acoplada a detalhes de infraestrutura e a evolução do código torna-se custosa. Esta refatoração reorganiza o código nas quatro camadas da Clean Architecture (Domain, Application, Interface Adapters e Frameworks), sem alterar contratos de API, schema do banco ou o comportamento do sistema em produção.

## Objetivos

- Separar completamente as responsabilidades entre as quatro camadas da Clean Architecture
- Eliminar dependências diretas de Prisma, NestJS e bibliotecas externas na camada de domínio e casos de uso
- Manter 100% de compatibilidade com todos os contratos de API REST e eventos WebSocket existentes
- Permitir que futuras mudanças de infraestrutura (ex: trocar ORM) não impactem a lógica de negócio
- Executar a refatoração em 4 etapas incrementais, cada uma entregando um estado funcional e deployável

## Histórias de Usuário

- Como **desenvolvedor**, quero que a camada de domínio não dependa do Prisma ou de qualquer framework, para que eu possa entender e modificar as regras de negócio sem conhecer detalhes de infraestrutura.
- Como **desenvolvedor**, quero Use Cases isolados com única responsabilidade, para que mudanças em infraestrutura não forcem alterações na lógica de negócio.
- Como **desenvolvedor**, quero interfaces bem definidas para repositórios e serviços externos, para que implementações concretas possam ser trocadas sem afetar os Use Cases.
- Como **tech lead**, quero uma estrutura de pastas que comunique claramente a arquitetura adotada, para facilitar o onboarding de novos membros da equipe.
- Como **mantenedor**, quero que cada etapa da refatoração entregue um sistema funcional, para que não haja regressão nas integrações com o frontend backoffice.

## Funcionalidades Principais

### 1. Camada de Domínio (Domain Layer)

Núcleo do sistema: entidades e contratos que representam as regras de negócio puras, sem dependências externas.

**O que faz:** Centraliza as entidades de negócio e define contratos (interfaces) para repositórios e serviços externos.

**Por que é importante:** Toda a lógica de negócio passa a ser agnóstica de framework, tornando-a testável e portável.

**Requisitos funcionais:**
- RF01: Criar entidades de domínio para cada agregado: `User`, `Customer`, `Order`, `OrderItem`, `Menu`, `Revenue`, `Finance`, `Contact`
- RF02: Entidades devem encapsular suas invariantes (ex: cálculo de loyalty points, regras de pontuação por tipo de item)
- RF03: Definir interfaces de repositório para cada entidade (`IUserRepository`, `IOrderRepository`, `IMenuRepository`, `ICustomerRepository`, `IRevenueRepository`, `IFinanceRepository`, `IContactRepository`)
- RF04: Definir interfaces para serviços externos: `IJwtService`, `IPasswordHasher`
- RF05: A camada de domínio não deve importar nenhum módulo do NestJS, Prisma ou qualquer biblioteca de terceiros

---

### 2. Camada de Aplicação (Use Cases)

Orquestração das operações de negócio por meio de Use Cases com responsabilidade única.

**O que faz:** Substitui a lógica de negócio atualmente espalhada nos `*.service.ts` por Use Cases individuais e focados.

**Por que é importante:** Torna cada operação explícita, rastreável e independente dos mecanismos de entrega (HTTP, WebSocket).

**Requisitos funcionais:**
- RF06: Criar Use Cases individuais para cada operação de negócio relevante (ex: `CreateOrderUseCase`, `LoginUserUseCase`, `UpdateMenuItemUseCase`, `GetOrdersUseCase`)
- RF07: Use Cases devem depender apenas de interfaces definidas na camada de domínio (sem imports de Prisma, NestJS ou Express)
- RF08: Toda lógica de negócio atualmente nos `*.service.ts` deve ser migrada para os Use Cases correspondentes
- RF09: Use Cases devem receber e retornar tipos de domínio agnósticos de framework

---

### 3. Camada de Adaptadores (Interface Adapters)

Tradução entre os mecanismos de entrega (HTTP, WebSocket) e os Use Cases, além das implementações dos repositórios.

**O que faz:** Controllers e Gateway delegam para Use Cases; repositórios Prisma implementam as interfaces do domínio.

**Por que é importante:** Garante que mudanças de framework (ex: Express → Fastify) ou de ORM não afetem os Use Cases.

**Requisitos funcionais:**
- RF10: Implementar repositórios Prisma para cada interface de repositório do domínio (ex: `PrismaUserRepository implements IUserRepository`)
- RF11: Controllers NestJS devem apenas mapear DTOs para tipos de domínio e delegar execução para o Use Case correspondente, sem conter lógica de negócio
- RF12: Os contratos públicos dos controllers devem ser preservados: mesmos paths, métodos HTTP, formatos de request/response e status codes
- RF13: O `OrderGateway` (Socket.io) deve manter os mesmos eventos e a lógica de autenticação JWT via handshake
- RF14: Guards e Decorators devem ser adaptados para utilizar `IJwtService` e `IPasswordHasher` em vez de implementações concretas

---

### 4. Camada de Infraestrutura / Frameworks

Configuração e fiação de todas as dependências concretas via módulos NestJS.

**O que faz:** Registra as implementações concretas (Prisma, Bcrypt, JWT) e as fornece via injeção de dependência.

**Por que é importante:** Centraliza as decisões de infraestrutura em um único ponto, facilitando substituições futuras.

**Requisitos funcionais:**
- RF15: Registrar implementações concretas nos módulos NestJS via tokens de injeção de dependência (`INJECTION_TOKENS`)
- RF16: Criar implementações concretas: `PrismaPasswordHasher`, `NestJwtService` e repositórios Prisma
- RF17: O `schema.prisma` e as migrations existentes não devem ser alterados
- RF18: As configurações de bootstrap (`main.ts`, CORS, variáveis de ambiente) não devem ser alteradas

---

## Experiência do Usuário

**Persona principal: Desenvolvedor NestJS**
Familiarizado com NestJS mas sem experiência prévia com Clean Architecture. Precisa de uma estrutura de pastas intuitiva que comunique as camadas imediatamente, com navegação previsível para cada tipo de alteração.

**Estrutura de pastas esperada ao final da refatoração:**
```
src/
├── domain/
│   ├── entities/          ← regras de negócio puras
│   ├── repositories/      ← interfaces de acesso a dados
│   └── services/          ← interfaces de serviços externos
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
│   │   └── repositories/  ← implementações Prisma
│   └── services/          ← bcrypt, jwt
└── presentation/
    ├── controllers/
    ├── gateways/          ← Socket.io
    └── guards/
```

**Fluxo de navegação esperado:**
1. Alterar regra de negócio → `domain/entities` ou `application/use-cases`
2. Adicionar novo endpoint → `presentation/controllers` + novo Use Case
3. Trocar ORM/banco → apenas `infrastructure/prisma/repositories`
4. Alterar autenticação → `infrastructure/services` + `presentation/guards`

## Restrições Técnicas de Alto Nível

- **Stack obrigatória**: NestJS + TypeScript + Prisma + Socket.io. Nenhum framework deve ser substituído
- **Compatibilidade de API**: Todos os endpoints REST devem manter paths, métodos HTTP, DTOs e status codes inalterados
- **Schema de banco imutável**: `prisma/schema.prisma` e as migrations existentes não devem ser modificados ou incrementados
- **WebSocket preservado**: Eventos Socket.io (`newOrder`, etc.) e autenticação JWT no handshake do `OrderGateway` devem continuar funcionando exatamente como hoje
- **Entrega incremental**: Cada uma das 4 etapas deve resultar em um estado compilável e funcionalmente equivalente ao estado anterior

## Fora de Escopo

- Criação de testes automatizados (unit, integration ou e2e)
- Alteração de schema do banco de dados ou criação de novas migrations Prisma
- Mudanças nos contratos da API REST (paths, DTOs, status codes)
- Adição de novas funcionalidades ou novos módulos de negócio
- Substituição de NestJS, Prisma, SQLite ou Socket.io por outras tecnologias
- Refatoração do frontend backoffice ou da plataforma do cliente
- Implementação de CQRS, Event Sourcing ou outros padrões arquiteturais além da Clean Architecture
- Configuração de CI/CD, containerização ou infraestrutura de deploy
