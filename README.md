# Kairós

**Sistema Operacional para a Sociedade**

Uma Plataforma Modular de Mercados Sociais que transforma qualquer interação entre oferta e demanda em um mercado justo, auditável e escalável.

**Demo:** https://kairos.town

---

## Challenge FIAP 2025-26 | PRIME Society

|           |                                 |
| --------- | ------------------------------- |
| **Curso** | Engenharia de Software - 2º Ano |
| **Turma** | 2ESOR                           |
| **Data**  | 24/05/2026                      |

---

## Equipe 3MINDS

| Nome                          | RM       | Papel     |
| ----------------------------- | -------- | --------- |
| Anderson Pacheco de Souza     | RM559938 | Tech Lead |
| Pedro Cavion Zuffo            | RM560084 | Frontend  |
| Mateus Felipe Silva de Macedo | RM560064 | Backend   |

---

## Video Pitch

**Link:** https://youtu.be/flcxaYve0p0

---

## Sobre o Projeto

### O Desafio

A **PRIME Society** é uma organização internacional sem fins lucrativos que certifica e audita novos modelos de governança e desenvolvimento social. Em parceria com a FIAP, trouxe o **Projeto Kairós**: criar um protótipo funcional que mostre como a plataforma pode ser aplicada em situações reais, ajudando a construir um futuro mais justo e inclusivo.

### Nossa Solução: Freelancers TI

Escolhemos o módulo **Economia de Gigs** para demonstrar o poder do Kairós. Criamos o mercado **Freelancers TI**, uma plataforma que conecta desenvolvedores freelancers a empresas e clientes que precisam de serviços de tecnologia.

**Por que esse módulo?**

- Garante renda digna e justa a trabalhadores autônomos
- Elimina intermediários abusivos
- Oferece transparência nas transações via escrow
- Sistema de reputação bilateral protege ambas as partes

### Conceito Central

O Kairós não é um marketplace específico — é a **infraestrutura** para criar qualquer marketplace. O comportamento de cada mercado é definido por JSON Schema, não código:

```text
┌─────────────────────────────────────────────────────────────┐
│                       KAIRÓS CORE                           │
│                                                             │
│   apps + offers + demands + matches + contracts + reviews   │
│   (genérico, configurado por JSON Schema)                   │
└───────────────────────────┬─────────────────────────────────┘
                            │
            ┌───────────────┼───────────────┐
            ▼               ▼               ▼
       ┌─────────┐     ┌─────────┐     ┌─────────┐
       │  Gigs   │     │ Doações │     │   Ecom  │
       │ (JSON)  │     │ (JSON)  │     │  (JSON) │
       └─────────┘     └─────────┘     └─────────┘

       Mesmo código, diferentes schemas
```

---

## Funcionalidades

- [x] **Autenticação completa** - Cadastro, login, ativação por email com token
- [x] **Sistema de usuários** - Perfis, permissões granulares por recurso/ação
- [x] **Mercados configuráveis** - Criação de mercados via JSON Schema (metadata-driven)
- [x] **Ofertas e Demandas** - CRUD completo com validação dinâmica por schema
- [x] **Matching Engine** - Algoritmo bidirecional com scoring ponderado
- [x] **Contratos com Escrow** - Fluxo completo de transação segura
- [x] **Reviews e Reputação** - Avaliações mútuas com cálculo de score

---

## Requisitos

- **Node.js** 24+
- **Docker** e **Docker Compose**

---

## Instalação

```bash
git clone https://github.com/adspacheco/kairos.git
cd kairos
npm install
cp .env.example .env.development
npm run dev
```

O comando `npm run dev` faz tudo automaticamente:

1. Sobe PostgreSQL e MailHog via Docker
2. Aguarda o banco estar pronto
3. Executa as migrations
4. Cria usuários de teste (seed)
5. Inicia o servidor Next.js

---

## Usuários de Teste

O seed cria automaticamente 3 usuários para testar a aplicação:

| Usuário      | Email                    | Senha      |
| ------------ | ------------------------ | ---------- |
| `ofertante`  | ofertante@kairos.town    | kairos123  |
| `demandante` | demandante@kairos.town   | kairos123  |
| `usuario`    | usuario@kairos.town      | kairos123  |

---

## URLs

| Serviço    | URL                          | Descrição                            |
| ---------- | ---------------------------- | ------------------------------------ |
| **App**    | http://localhost:3000        | Interface principal                  |
| **API**    | http://localhost:3000/api/v1 | Endpoints REST                       |
| **Emails** | http://localhost:1080        | MailHog - visualizar emails enviados |

---

## Stack

| Camada             | Tecnologia               |
| ------------------ | ------------------------ |
| **Frontend**       | Next.js 16, React 19     |
| **Estilos**        | Tailwind CSS 4           |
| **Componentes**    | shadcn/ui                |
| **Backend**        | Next.js API Routes       |
| **Banco de Dados** | PostgreSQL 16 (Neon)     |
| **Autenticação**   | Sessions + bcrypt        |
| **Email**          | Resend                   |
| **Hospedagem**     | Vercel                   |
| **Infra Local**    | Docker Compose           |

---

## Infraestrutura

### Produção

| Serviço          | Tecnologia | Descrição                                    |
| ---------------- | ---------- | -------------------------------------------- |
| **Hospedagem**   | Vercel     | Deploy automático, preview por PR, edge functions |
| **Banco de Dados** | Neon     | PostgreSQL serverless com branches           |
| **Email**        | Resend     | Email transacional para ativação de contas   |
| **Domínio**      | kairos.town | DNS gerenciado                              |

### Ambientes

| Ambiente       | Branch   | Descrição                          |
| -------------- | -------- | ---------------------------------- |
| **Produção**   | `main`   | https://kairos.town                |
| **Homologação**| `develop`| Preview automático para cada PR    |
| **Local**      | -        | Docker (PostgreSQL + MailHog)      |

O Neon permite branches de banco de dados isolados, garantindo que homologação e produção não compartilhem dados.

---

## Qualidade de Código

O projeto segue práticas rigorosas de qualidade e automação:

### GitHub Actions (CI/CD)

Toda Pull Request passa por validação automática. Merge é bloqueado se qualquer check falhar:

| Workflow           | Descrição                                         |
| ------------------ | ------------------------------------------------- |
| **Prettier**       | Verifica formatação do código                     |
| **ESLint**         | Análise estática e boas práticas                  |
| **Commitlint**     | Valida mensagens de commit (Conventional Commits) |
| **Jest**           | Executa testes unitários e de integração          |
| **Vercel**         | Deploy automático + preview environment por PR    |

### Git Hooks (Husky)

- **commit-msg** - Valida mensagem de commit antes de confirmar
- **Commitizen** - CLI interativo para commits padronizados (`npm run commit`)

### Testes Automatizados

```text
tests/
├── integration/        # Testes de API e fluxos completos
│   ├── api/            # Testes dos endpoints REST
│   └── _use-cases/     # Testes de casos de uso
└── unit/               # Testes unitários
    └── models/         # Testes dos models
```

```bash
npm test                 # Executa todos os testes
npm run test:watch       # Modo watch para desenvolvimento
```

---

## Arquitetura

```text
kairos/
├── components/             # Componentes React
│   └── ui/                 # shadcn/ui
├── pages/
│   ├── api/v1/             # Backend (API Routes)
│   │   ├── apps/           # Mercados
│   │   ├── offers/         # Ofertas
│   │   ├── demands/        # Demandas
│   │   ├── matches/        # Matching
│   │   ├── contracts/      # Contratos + escrow + reviews
│   │   ├── users/          # Usuários
│   │   └── sessions/       # Login/logout
│   └── ...                 # Páginas do frontend
├── models/                 # Lógica de negócio
├── infra/
│   ├── migrations/         # Migrations do banco
│   └── scripts/            # seed.js, wait-for-postgres.js
└── tests/                  # Testes de integração
```

### Metadata-Driven Design

O comportamento da plataforma é 100% configurável via JSON Schema:

- **Novos mercados** - Um POST cria um marketplace completo
- **Schemas dinâmicos** - Ofertas e demandas validadas pelo schema do mercado
- **Regras de matching** - Operadores configuráveis: `equals`, `contains`, `array_intersects`, `greater_than_or_equal`, `less_than_or_equal`
- **Scoring ponderado** - Cada regra tem um peso, o engine soma os matches

### Sistema de Permissões

Controle granular por recurso e ação:

```text
create:app, read:app, update:app
create:offer, read:offer, update:offer, delete:offer
create:demand, read:demand, update:demand, delete:demand
create:match, read:match, update:match
create:contract, read:contract, update:contract
create:review, read:review
```

### Fluxo de Dados

```text
Oferta ──▶ Match ──▶ Contrato ──▶ Review
             ▲           │
             │           ▼
Demanda ─────┘        Escrow
```

### Fluxo do Contrato

```text
pending_funding ──▶ funded ──▶ in_progress ──▶ delivered ──▶ completed
       │              │            │               │
       ▼              ▼            ▼               ▼
   cancelled      cancelled     disputed        disputed
```

### API RESTful Versionada

Todos os endpoints seguem o padrão `/api/v1/*`, permitindo evolução sem quebrar clientes existentes.

---

## Scripts

```bash
npm run dev              # Sobe tudo e inicia desenvolvimento
npm test                 # Executa testes
npm run test:watch       # Testes em modo watch
npm run commit           # Abre Commitizen para commit padronizado
npm run services:down    # Para e remove containers
npm run lint:prettier:fix # Formata código com Prettier
npm run lint:eslint:check # Verifica código com ESLint
```

---

## Links

- [Demo - kairos.town](https://kairos.town)
- [Video Pitch](https://youtu.be/flcxaYve0p0)
- [PRIME Society](https://primesociety.network)
- [FIAP](https://www.fiap.com.br)

---

## Licença

Este projeto foi desenvolvido para o Challenge FIAP 2026.

---

<p align="center">
  <strong>3MINDS</strong> | Challenge FIAP 2026 | PRIME Society
</p>
