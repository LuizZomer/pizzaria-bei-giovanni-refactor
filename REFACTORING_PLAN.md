# Sequencia de Refatoracao por Modulos

Padrao adotado: **Clean Code**

## Ordem recomendada

1. `shared` / `utils`
2. `auth`
3. `user`
4. `customer`
5. `menu`
6. `finance`
7. `revenue`
8. `order`
9. `services` / `context` do front
10. `screens` do backoffice

---

## 1. `shared` / `utils`

### Objetivo
Criar a base reutilizavel do projeto antes de mexer nas regras de negocio.

### Refatorar primeiro
- helpers
- formatadores
- constantes
- enums compartilhados
- tipos reutilizaveis
- mensagens padrao de retorno

### Motivo
Esse modulo reduz duplicacao e prepara o terreno para os outros modulos seguirem o mesmo padrao.

### Exemplos no projeto
- `backend/src/utils/function.ts`
- `backend/src/utils/types.d.ts`
- `backoffice/src/utils/functions.ts`

### Aplicando Clean Code
- nomes claros e consistentes
- uma responsabilidade por arquivo
- evitar funcoes genericas demais
- separar formatacao, validacao e regra de negocio

---

## 2. `auth`

### Objetivo
Padronizar autenticacao, autorizacao e fluxo de acesso.

### Refatorar primeiro
- DTOs
- service
- controller
- guards
- retorno de login
- nomes de arquivos inconsistentes

### Motivo
`auth` impacta o sistema inteiro. Se ele estiver limpo cedo, o resto fica mais estavel.

### Pontos de atencao
- `backend/src/auth/dto/login-user.dto copy.ts`
- `backend/src/guards/authUser.guard.ts`
- `backend/src/guards/authCustomer.guard.ts`

### Aplicando Clean Code
- controller so recebe e delega
- service concentra regra de negocio
- guard so valida acesso
- nomes padronizados para DTOs e metodos

---

## 3. `user`

### Objetivo
Definir o padrao de CRUD administrativo.

### Refatorar primeiro
- `controller`
- `service`
- `dto`
- paginacao
- validacoes
- mensagens de retorno

### Motivo
E um modulo bom para criar o modelo que depois sera repetido em `customer`, `menu` e `finance`.

### Aplicando Clean Code
- metodos curtos
- validacoes extraidas
- evitar repetir `exist`, `count`, `findAll`
- separar montagem de filtros da logica principal

---

## 4. `customer`

### Objetivo
Aplicar o padrao criado em `user` em um segundo CRUD.

### Refatorar primeiro
- busca paginada
- update
- status
- validacao de email
- consulta de cliente autenticado

### Motivo
Tem estrutura parecida com `user`, entao e um bom proximo passo.

### Aplicando Clean Code
- remover comentarios mortos
- evitar duplicacao de query Prisma
- isolar verificacoes como `existEmail` e `exist`

---

## 5. `menu`

### Objetivo
Padronizar CRUD com filtros e status.

### Refatorar primeiro
- filtros por tipo, tamanho e status
- listagem
- update
- switch de status

### Motivo
E um CRUD simples e ajuda a consolidar o padrao antes dos modulos mais sensiveis.

### Aplicando Clean Code
- criar funcoes para mapear labels
- evitar `switch` espalhado no front
- centralizar enums e labels

---

## 6. `finance`

### Objetivo
Organizar um modulo com mais regra de negocio.

### Refatorar primeiro
- DTOs com nomes corretos
- filtros por data/status/tipo
- calculos
- atualizacao de status
- service muito carregado

### Motivo
Aqui ja existe mais complexidade, entao vale entrar depois que a base CRUD estiver estavel.

### Pontos de atencao
- `backend/src/finance/dto/create-payable-account.dto copy.ts`
- `backend/src/finance/dto/update-payable-account.dto copy 2.ts`

### Aplicando Clean Code
- separar calculo financeiro de acesso a banco
- evitar efeito colateral dentro de metodos de listagem
- deixar regras de data em funcoes proprias

---

## 7. `revenue`

### Objetivo
Separar melhor receitas e vinculo com pedidos.

### Refatorar primeiro
- service
- integracao com `finance`
- calculo de pontos
- mensagens e retorno

### Motivo
Depende bastante das definicoes anteriores, principalmente de `finance` e `shared`.

### Aplicando Clean Code
- remover acoplamento desnecessario
- deixar cada metodo com uma unica intencao
- extrair calculos para helpers de dominio

---

## 8. `order`

### Objetivo
Refatorar o modulo mais acoplado do backend.

### Refatorar primeiro
- criacao de pedido
- calculo de valor
- integracao com `revenue`
- gateway/socket
- listagem

### Motivo
E o modulo mais sensivel porque conversa com varios outros. Por isso fica mais para o final.

### Aplicando Clean Code
- separar criacao do pedido de pos-processamento
- evitar service fazendo muitas coisas em sequencia sem abstracao
- extrair calculo do total e fluxo de criacao

---

## 9. `services` / `context` do front

### Objetivo
Padronizar consumo da API e estado global.

### Refatorar primeiro
- `api.ts`
- auth context
- socket context
- tratamento de erros
- tratamento de sucesso

### Motivo
Depois que backend estiver mais estavel, faz sentido limpar a infraestrutura do front.

### Exemplos
- `backoffice/src/services/api.ts`
- `backoffice/src/context/Auth/...`
- `backoffice/src/context/SocketConnect/...`

### Aplicando Clean Code
- service de API sem regra visual demais
- evitar toast automatico para tudo
- separar autenticacao, sessao e requests

---

## 10. `screens` do backoffice

### Objetivo
Refatorar telas com alta repeticao.

### Refatorar primeiro
- `User/List`
- `Customer/List`
- `Menu/List`
- `Finance/List`

### Motivo
Essas telas repetem muito o mesmo padrao:
- filtros
- loading
- modal create/edit
- tabela
- paginacao

### Aplicando Clean Code
- extrair hooks reutilizaveis
- separar logica de tela da renderizacao
- reduzir componentes grandes
- criar funcoes de consulta por modulo

---

## Ordem resumida

```md
1. shared / utils
2. auth
3. user
4. customer
5. menu
6. finance
7. revenue
8. order
9. services/context do front
10. screens do backoffice
```

## Regras de Clean Code para todos os modulos

### Principios
- uma funcao deve ter uma responsabilidade
- nomes devem explicar intencao
- evitar duplicacao
- controller fino, service focado em regra
- validacao separada da regra principal
- componentes grandes devem ser quebrados
- constantes e enums nao devem ficar espalhados
- efeitos colaterais devem ser explicitos
- arquivos com nome inconsistente devem ser corrigidos logo no inicio

---

## Sugestao pratica de execucao

```md
Fase 1:
- shared / utils
- auth

Fase 2:
- user
- customer
- menu

Fase 3:
- finance
- revenue
- order

Fase 4:
- services/context do front
- screens do backoffice
```
