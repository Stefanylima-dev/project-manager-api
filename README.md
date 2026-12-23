# Project Manager API

API para gerenciamento de projetos baseado em formato **Kanban**.

## Funcionalidades

### Usuários (`/users`)

- Cadastrar novos usuários
- Listar todos os usuários cadastrados
- Consultar um usuário específico por ID
- Atualizar informações de um usuário

### Tarefas (`/tasks`)

- Criar novas tarefas
- Listar todas as tarefas cadastradas
- Consultar uma tarefa específica por ID
- Atualizar as informações de uma tarefa
- Remover tarefas
- Alterar o status de uma tarefa entre as colunas **To Do**, **In Progress** e **Done**
- Atualizar o progresso (%) de uma tarefa
- Associar e remover um ou mais usuários (participantes) em uma tarefa

## Tecnologias Utilizadas

- **Node.js 22** (imagem `node:22-alpine` no Docker)
- **NestJS** (`@nestjs/common`, `@nestjs/config`, `@nestjs/mongoose`)
- **TypeScript**
- **MongoDB 7** & **Mongoose**
- **class-validator**
- **Docker** & **Docker Compose**
- **Jest**

## Estrutura do Projeto

```text
project-manager-api/
├── src/
│   ├── tasks/
│   │   ├── dto/
│   │   │   ├── assign-participants.dto.ts
│   │   │   ├── create-task.dto.ts
│   │   │   ├── update-task-progress.dto.ts
│   │   │   ├── update-task-status.dto.ts
│   │   │   └── update-task.dto.ts
│   │   ├── enums/
│   │   │   ├── task-priority.enum.ts
│   │   │   └── task-status.enum.ts
│   │   ├── schemas/
│   │   │   └── task.schema.ts
│   │   ├── tasks.controller.ts
│   │   ├── tasks.module.ts
│   │   └── tasks.service.ts
│   ├── users/
│   │   ├── dto/
│   │   │   ├── create-user.dto.ts
│   │   │   └── update-user.dto.ts
│   │   ├── schemas/
│   │   │   └── user.schema.ts
│   │   ├── users.controller.ts
│   │   ├── users.module.ts
│   │   └── users.service.ts
│   ├── app.controller.ts
│   ├── app.module.ts
│   ├── app.service.ts
│   └── main.ts
├── test/
├── .dockerignore
├── .env.example
├── docker-compose.yml
├── Dockerfile
└── package.json
```

## Modelo de Dados

### Usuário (`User`)

- `name` — Nome do usuário
- `email` — E-mail do usuário
- `avatarUrl` — URL da foto de perfil _(opcional)_

### Tarefa (`Task`)

- `title` — Título da tarefa
- `description` — Descrição da tarefa
- `status` — Coluna no quadro Kanban (`To Do`, `In Progress` ou `Done`)
- `priority` — Prioridade da tarefa (`Low`, `Medium` ou `High`)
- `progress` — Percentual de conclusão (`0` a `100`)
- `createdBy` — Usuário responsável pela criação _(obrigatório)_
- `participants` — Lista de usuários participantes (com `avatarUrl`, se houver)
- `createdAt` — Data de criação
- `startDate` — Data de início
- `endDate` — Data de término

## Regras de Negócio e Validações

- Validação rigorosa de entrada via DTOs (`class-validator`) e schemas do Mongoose
- Status restrito aos valores do enum (`To Do`, `In Progress`, `Done`)
- Prioridade restrita aos valores do enum (`Low`, `Medium`, `High`)
- Progresso permitido apenas no intervalo de `0` a `100`
- Relacionamento `createdBy` obrigatório na criação de uma tarefa
- Validação de `ObjectId` e existência dos usuários referenciados
- Integridade de intervalo de datas: a data de término (`endDate`) não pode ser anterior à data de início (`startDate`)
