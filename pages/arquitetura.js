import Link from "next/link";

export default function Arquitetura() {
  return (
    <div className="min-h-screen bg-background">
      <section className="px-6 pt-32 pb-20 border-b border-border">
        <div className="max-w-5xl mx-auto">
          <span className="text-xs font-mono text-kairos uppercase tracking-wider">
            / Arquitetura
          </span>
          <h1 className="text-4xl md:text-6xl font-semibold mt-4 leading-tight">
            Código que escala.
            <br />
            <span className="font-serif italic text-muted-foreground">
              Infraestrutura que aguenta.
            </span>
          </h1>
          <p className="text-xl text-muted-foreground mt-8 max-w-2xl">
            O Kairós foi construído com arquitetura em primeiro lugar. Cada
            decisão técnica foi tomada pensando em escalabilidade,
            manutenibilidade e extensibilidade.
          </p>
        </div>
      </section>

      <section className="px-6 py-20 border-b border-border">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12 mb-16">
            <div>
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                01 / A Jornada
              </span>
            </div>
            <div className="md:col-span-2">
              <p className="text-lg text-muted-foreground leading-relaxed">
                Do scaffolding inicial até o produto final, cada etapa foi
                documentada e versionada. O projeto evoluiu através de mentorias
                e iterações constantes.
              </p>
            </div>
          </div>

          <div className="relative">
            <div className="absolute left-0 md:left-1/2 top-0 bottom-0 w-px bg-border md:-translate-x-1/2" />

            <TimelineItem
              phase="Mentoria 1"
              title="Definição & Dúvidas"
              description="Alinhamento com a PRIME Society, entendimento do desafio e definição da arquitetura base. Decisões sobre stack e estrutura de dados."
              side="left"
            />

            <TimelineItem
              phase="Desenvolvimento"
              title="Construção do Core"
              description="Models de Apps, Offers, Demands. Engine de Matching bidirecional. Sistema de Contracts e Reviews. APIs RESTful com testes."
              side="right"
            />

            <TimelineItem
              phase="Mentoria 2"
              title="MVP Funcional"
              description="Apresentação do MVP sem design. Fluxo completo funcionando: criação de mercados, ofertas, demandas, matching e contratos."
              side="left"
            />

            <TimelineItem
              phase="Frontend"
              title="Interface & UX"
              description="Setup de Next.js, Tailwind CSS, shadcn/ui. Dashboard, páginas de mercado, fluxo de autenticação. Sistema de email para ativação."
              side="right"
            />

            <TimelineItem
              phase="Banca Final"
              title="Design System"
              description="Redesign completo com identidade visual Kairós. Tipografia editorial, tema dark, animações e microinterações."
              side="left"
              isLast
            />
          </div>
        </div>
      </section>

      <section className="px-6 py-20 bg-surface border-b border-border">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12 mb-12">
            <div>
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                02 / Arquitetura
              </span>
            </div>
            <div className="md:col-span-2">
              <h2 className="text-2xl font-semibold mb-4">
                Metadata-Driven Design
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                O comportamento da plataforma é 100% configurável através de
                JSON Schema. O mesmo core suporta e-commerce, gigs, doações,
                licitações, recrutamento, investimentos e voluntariado.
              </p>
            </div>
          </div>

          <div className="mb-12 p-6 border border-kairos/30 bg-kairos/5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-kairos/20 border border-kairos/30 flex items-center justify-center shrink-0">
                <span className="text-kairos font-mono text-lg">∞</span>
              </div>
              <div>
                <h3 className="font-semibold mb-2">
                  Uma infraestrutura, infinitas possibilidades
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  O Kairós é um{" "}
                  <strong className="text-foreground">
                    sistema operacional para mercados
                  </strong>
                  . A mesma base de código suporta e-commerce, gigs, doações,
                  licitações, recrutamento, investimentos e voluntariado. Cada
                  mercado (App) é uma configuração diferente do mesmo motor —
                  não um fork, não um módulo separado.
                  <span className="text-kairos">
                    {" "}
                    Zero código novo para criar um mercado novo.
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <ArchBlock
              label="Apps"
              description="Configuração de mercados via metadados JSON Schema"
              color="kairos"
            />
            <ArchBlock
              label="Offers"
              description="Lado da oferta, schema dinâmico por app"
              color="default"
            />
            <ArchBlock
              label="Demands"
              description="Lado da demanda, regras de matching configuráveis"
              color="default"
            />
            <ArchBlock
              label="Matching"
              description="Engine bidirecional com scoring ponderado"
              color="kairos"
            />
            <ArchBlock
              label="Contracts"
              description="Gestão do ciclo de vida de transações"
              color="default"
            />
            <ArchBlock
              label="Reviews"
              description="Sistema de reputação bidirecional"
              color="default"
            />
            <ArchBlock
              label="Users"
              description="Auth, perfis, ativação por email"
              color="default"
            />
            <ArchBlock
              label="Permissions"
              description="Controle granular de acesso por recurso"
              color="kairos"
            />
          </div>

          <div className="mt-8 grid md:grid-cols-2 gap-4">
            <div className="p-5 border border-border">
              <div className="flex items-center gap-3 mb-3">
                <code className="text-kairos font-mono text-sm bg-kairos/10 px-2 py-1">
                  /api/v1/*
                </code>
                <span className="text-xs font-mono text-muted-foreground">
                  API Versionada
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Endpoints RESTful com versionamento. Evolução sem quebrar
                clientes existentes. Pronto para v2, v3...
              </p>
            </div>
            <div className="p-5 border border-border">
              <div className="flex items-center gap-3 mb-3">
                <code className="text-kairos font-mono text-sm bg-kairos/10 px-2 py-1">
                  canRequest()
                </code>
                <span className="text-xs font-mono text-muted-foreground">
                  Authorization Layer
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Middleware de permissões por recurso e ação. Controle granular:
                create:app, update:offer, delete:demand...
              </p>
            </div>
          </div>

          <div className="mt-16 pt-16 border-t border-border">
            <h3 className="font-mono text-sm text-kairos mb-6">
              Pontos de Escalabilidade
            </h3>
            <div className="grid md:grid-cols-2 gap-6">
              <ScalePoint
                title="Novos tipos de mercado"
                description="Adicione um JSON Schema, configure as regras de matching. Zero código novo."
              />
              <ScalePoint
                title="Regras de matching customizadas"
                description="Operadores configuráveis: equals, contains, gte, lte, range, etc."
              />
              <ScalePoint
                title="Workflows extensíveis"
                description="Stages configuráveis por mercado: discovery, negotiation, execution, feedback."
              />
              <ScalePoint
                title="Multi-tenancy ready"
                description="Arquitetura preparada para múltiplas organizações isoladas."
              />
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-20 border-b border-border relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none">
          <div className="absolute inset-0 font-mono text-[10px] leading-tight text-foreground whitespace-pre overflow-hidden">
            {`{"app_type":"marketplace","matching":{"rules":[{"field":"category","op":"eq"},{"field":"price","op":"lte"}]},"workflow":{"stages":["discovery","negotiation","execution"]}}`.repeat(
              100,
            )}
          </div>
        </div>

        <div className="max-w-5xl mx-auto relative">
          <div className="grid md:grid-cols-3 gap-12 mb-12">
            <div>
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                03 / JSON Schema
              </span>
            </div>
            <div className="md:col-span-2">
              <h2 className="text-2xl font-semibold mb-4">
                Uma API, infinitos mercados
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Um único POST cria um mercado completo. Schemas definem a
                estrutura de ofertas e demandas. Regras de matching configuram o
                algoritmo. Tudo em JSON.
              </p>
            </div>
          </div>

          <div className="border border-border bg-background">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-surface">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/70" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                <div className="w-3 h-3 rounded-full bg-green-500/70" />
              </div>
              <span className="text-xs font-mono text-muted-foreground ml-2">
                POST /api/v1/apps
              </span>
              <span className="ml-auto text-xs font-mono text-kairos">
                201 Created
              </span>
            </div>

            <div className="p-6 overflow-x-auto">
              <pre className="text-sm font-mono leading-relaxed">
                <code>
                  <span className="text-muted-foreground">{`{`}</span>
                  {"\n"}
                  <span className="text-kairos">{`  "slug"`}</span>
                  <span className="text-muted-foreground">: </span>
                  <span className="text-terra">{`"recrutamento-tech"`}</span>
                  <span className="text-muted-foreground">,</span>
                  {"\n"}
                  <span className="text-kairos">{`  "name"`}</span>
                  <span className="text-muted-foreground">: </span>
                  <span className="text-terra">{`"Vagas de Tecnologia"`}</span>
                  <span className="text-muted-foreground">,</span>
                  {"\n\n"}
                  <span className="text-muted-foreground">
                    {`  // Schema dinâmico para ofertas (vagas)`}
                  </span>
                  {"\n"}
                  <span className="text-kairos">{`  "offer_schema"`}</span>
                  <span className="text-muted-foreground">{`: {`}</span>
                  {"\n"}
                  <span className="text-foreground">
                    {`    "properties": {`}
                  </span>
                  {"\n"}
                  <span className="text-foreground">
                    {`      "title": { "type": "string" },`}
                  </span>
                  {"\n"}
                  <span className="text-foreground">
                    {`      "salary": { "type": "number" },`}
                  </span>
                  {"\n"}
                  <span className="text-foreground">
                    {`      "skills": { "type": "array" },`}
                  </span>
                  {"\n"}
                  <span className="text-foreground">
                    {`      "remote": { "type": "boolean" }`}
                  </span>
                  {"\n"}
                  <span className="text-foreground">{`    }`}</span>
                  {"\n"}
                  <span className="text-muted-foreground">{`  },`}</span>
                  {"\n\n"}
                  <span className="text-muted-foreground">
                    {`  // Schema para demandas (candidatos)`}
                  </span>
                  {"\n"}
                  <span className="text-kairos">{`  "demand_schema"`}</span>
                  <span className="text-muted-foreground">{`: {`}</span>
                  {"\n"}
                  <span className="text-foreground">
                    {`    "properties": {`}
                  </span>
                  {"\n"}
                  <span className="text-foreground">
                    {`      "expected_salary": { "type": "number" },`}
                  </span>
                  {"\n"}
                  <span className="text-foreground">
                    {`      "skills": { "type": "array" },`}
                  </span>
                  {"\n"}
                  <span className="text-foreground">
                    {`      "wants_remote": { "type": "boolean" }`}
                  </span>
                  {"\n"}
                  <span className="text-foreground">{`    }`}</span>
                  {"\n"}
                  <span className="text-muted-foreground">{`  },`}</span>
                  {"\n\n"}
                  <span className="text-muted-foreground">
                    {`  // Regras de matching com peso`}
                  </span>
                  {"\n"}
                  <span className="text-kairos">{`  "matching_rules"`}</span>
                  <span className="text-muted-foreground">{`: [`}</span>
                  {"\n"}
                  <span className="text-foreground">{`    {`}</span>
                  {"\n"}
                  <span className="text-foreground">
                    {`      "offer_field": "skills",`}
                  </span>
                  {"\n"}
                  <span className="text-foreground">
                    {`      "demand_field": "skills",`}
                  </span>
                  {"\n"}
                  <span className="text-foreground">
                    {`      "operation": `}
                  </span>
                  <span className="text-kairos">{`"array_intersects"`}</span>
                  <span className="text-foreground">,</span>
                  {"\n"}
                  <span className="text-foreground">{`      "weight": `}</span>
                  <span className="text-kairos">{`3`}</span>
                  {"\n"}
                  <span className="text-foreground">{`    },`}</span>
                  {"\n"}
                  <span className="text-foreground">{`    {`}</span>
                  {"\n"}
                  <span className="text-foreground">
                    {`      "offer_field": "salary",`}
                  </span>
                  {"\n"}
                  <span className="text-foreground">
                    {`      "demand_field": "expected_salary",`}
                  </span>
                  {"\n"}
                  <span className="text-foreground">
                    {`      "operation": `}
                  </span>
                  <span className="text-kairos">{`"greater_than_or_equal"`}</span>
                  <span className="text-foreground">,</span>
                  {"\n"}
                  <span className="text-foreground">{`      "weight": `}</span>
                  <span className="text-kairos">{`2`}</span>
                  {"\n"}
                  <span className="text-foreground">{`    },`}</span>
                  {"\n"}
                  <span className="text-foreground">{`    {`}</span>
                  {"\n"}
                  <span className="text-foreground">
                    {`      "offer_field": "remote",`}
                  </span>
                  {"\n"}
                  <span className="text-foreground">
                    {`      "demand_field": "wants_remote",`}
                  </span>
                  {"\n"}
                  <span className="text-foreground">
                    {`      "operation": `}
                  </span>
                  <span className="text-kairos">{`"equals"`}</span>
                  <span className="text-foreground">,</span>
                  {"\n"}
                  <span className="text-foreground">{`      "weight": `}</span>
                  <span className="text-kairos">{`1`}</span>
                  {"\n"}
                  <span className="text-foreground">{`    }`}</span>
                  {"\n"}
                  <span className="text-muted-foreground">{`  ]`}</span>
                  {"\n"}
                  <span className="text-muted-foreground">{`}`}</span>
                </code>
              </pre>
            </div>
          </div>

          <div className="mt-8 grid md:grid-cols-2 gap-6">
            <div className="p-6 border border-border">
              <h4 className="font-mono text-sm text-kairos mb-4">
                Operações de Matching
              </h4>
              <div className="space-y-3 text-sm">
                <OperationItem
                  op="equals"
                  desc="Valores idênticos"
                  example='status === "active"'
                />
                <OperationItem
                  op="greater_than"
                  desc="Maior que"
                  example="salary > expected"
                />
                <OperationItem
                  op="less_than_or_equal"
                  desc="Menor ou igual"
                  example="price <= budget"
                />
                <OperationItem
                  op="array_intersects"
                  desc="Arrays com itens em comum"
                  example="skills ∩ required"
                />
                <OperationItem
                  op="array_contains"
                  desc="Array contém valor"
                  example="tags.includes(tag)"
                />
                <OperationItem
                  op="contains"
                  desc="String contém substring"
                  example="name.includes(query)"
                />
              </div>
            </div>

            <div className="p-6 border border-kairos/30 bg-kairos/5">
              <h4 className="font-mono text-sm text-kairos mb-4">
                Cálculo de Score
              </h4>
              <p className="text-sm text-muted-foreground mb-4">
                O engine soma os pesos das regras que dão match. Quanto maior o
                score, melhor a compatibilidade.
              </p>
              <div className="font-mono text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    skills match (weight: 3)
                  </span>
                  <span className="text-kairos">+3</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    salary match (weight: 2)
                  </span>
                  <span className="text-kairos">+2</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    remote match (weight: 1)
                  </span>
                  <span className="text-kairos">+1</span>
                </div>
                <div className="border-t border-kairos/30 pt-2 mt-2 flex justify-between font-semibold">
                  <span className="text-foreground">Total Score</span>
                  <span className="text-kairos">6</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-20 border-b border-border">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12 mb-12">
            <div>
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                04 / Infraestrutura
              </span>
            </div>
            <div className="md:col-span-2">
              <h2 className="text-2xl font-semibold mb-4">
                Cloud-native, production-ready
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Deploy contínuo, ambientes isolados, banco de dados gerenciado.
                Infraestrutura moderna para um projeto moderno.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <InfraCard
              icon={<VercelIcon />}
              title="Vercel"
              items={[
                "Deploy automático por branch",
                "Preview deployments em PRs",
                "Edge functions",
                "Analytics integrado",
              ]}
            />
            <InfraCard
              icon={<NeonIcon />}
              title="Neon (PostgreSQL)"
              items={[
                "Database serverless",
                "Branch de homologação",
                "Branch de produção",
                "Backups automáticos",
              ]}
            />
            <InfraCard
              icon={<DockerIcon />}
              title="Docker"
              items={[
                "Ambiente local containerizado",
                "PostgreSQL + pgAdmin",
                "Consistência dev/prod",
                "docker-compose up",
              ]}
            />
          </div>

          <div className="mt-8 grid md:grid-cols-2 gap-6">
            <div className="p-6 border border-border">
              <div className="flex items-center gap-3 mb-4">
                <GlobeIcon />
                <h4 className="font-semibold">Domínio</h4>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Domínio próprio configurado com DNS gerenciado.
              </p>
              <code className="text-kairos font-mono text-sm">kairos.town</code>
            </div>
            <div className="p-6 border border-border">
              <div className="flex items-center gap-3 mb-4">
                <MailIcon />
                <h4 className="font-semibold">Email Transacional</h4>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Sistema de email para ativação de conta e notificações.
              </p>
              <code className="text-kairos font-mono text-sm">Resend</code>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-20 bg-surface border-b border-border">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12 mb-12">
            <div>
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                05 / DevOps
              </span>
            </div>
            <div className="md:col-span-2">
              <h2 className="text-2xl font-semibold mb-4">
                GitHub-first workflow
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Repositório aberto, branches protegidas, CI/CD automatizado.
                Qualidade de código garantida por automação.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <DevOpsItem
              label="Repositório Público"
              description="Código aberto no GitHub, licença permissiva, contribuições bem-vindas"
              tag="Open Source"
            />
            <DevOpsItem
              label="Branch Protection"
              description="Main protegida, requer PR aprovado, sem push direto"
              tag="Security"
            />
            <DevOpsItem
              label="GitHub Actions"
              description="Lint, testes e build em cada push. Merge bloqueado se falhar"
              tag="CI/CD"
            />
            <DevOpsItem
              label="Preview Deploys"
              description="Cada PR gera um ambiente de preview na Vercel automaticamente"
              tag="DX"
            />
            <DevOpsItem
              label="Conventional Commits"
              description="Commits padronizados: feat, fix, docs, chore. Changelog automático"
              tag="Standards"
            />
          </div>

          <div className="mt-12 p-6 border border-border bg-background">
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <TerminalIcon />
              Developer Experience
            </h4>
            <p className="text-sm text-muted-foreground mb-6">
              Setup em 3 comandos. Docker sobe o banco, npm sobe a aplicação.
              Pronto para codar em menos de 2 minutos.
            </p>

            <div className="bg-[#0a0a0a] border border-border p-4 font-mono text-sm">
              <div className="flex items-center gap-2 text-muted-foreground mb-3">
                <span className="text-kairos">$</span>
                <span className="text-foreground">
                  git clone https://github.com/adspacheco/kairos.git
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground mb-3">
                <span className="text-kairos">$</span>
                <span className="text-foreground">npm install</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground mb-3">
                <span className="text-kairos">$</span>
                <span className="text-foreground">npm run dev</span>
                <span className="text-muted-foreground ml-4">
                  # Sobe Next.js + Docker (PostgreSQL + pgAdmin)
                </span>
              </div>
              <div className="mt-4 pt-4 border-t border-border text-kairos">
                <span className="animate-pulse">▊</span> Ready on
                http://localhost:3000
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-surface">
                <span className="block text-2xl font-mono text-kairos font-bold">
                  3
                </span>
                <span className="text-xs text-muted-foreground">Comandos</span>
              </div>
              <div className="p-3 bg-surface">
                <span className="block text-2xl font-mono text-kairos font-bold">
                  0
                </span>
                <span className="text-xs text-muted-foreground">
                  Configuração manual
                </span>
              </div>
              <div className="p-3 bg-surface">
                <span className="block text-2xl font-mono text-kairos font-bold">
                  ∞
                </span>
                <span className="text-xs text-muted-foreground">
                  Possibilidades
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 p-6 border border-kairos/30 bg-kairos/5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h4 className="font-semibold mb-1">Explore o código</h4>
                <p className="text-sm text-muted-foreground">
                  Repositório completo com histórico de commits, PRs e issues.
                </p>
              </div>
              <a
                href="https://github.com/adspacheco/kairos"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 bg-foreground text-background font-medium hover:bg-kairos transition-colors"
              >
                <GitHubIcon />
                Ver no GitHub
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-semibold mb-6">
            Veja funcionando
          </h2>
          <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
            A melhor forma de entender a arquitetura é vendo ela em ação.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/mercados"
              className="inline-flex items-center gap-2 px-6 py-3 bg-kairos text-background font-medium hover:bg-kairos/90 transition-colors"
            >
              Explorar mercados
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
            <Link
              href="/sobre"
              className="inline-flex items-center gap-2 px-6 py-3 border border-border hover:border-foreground transition-colors"
            >
              Sobre o projeto
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function TimelineItem({ phase, title, description, side, isLast }) {
  return (
    <div
      className={`relative grid md:grid-cols-2 gap-8 pb-12 ${isLast ? "" : ""}`}
    >
      <div className="absolute left-0 md:left-1/2 w-3 h-3 bg-kairos rounded-full -translate-x-1/2 mt-1.5" />

      <div
        className={`pl-8 md:pl-0 ${side === "right" ? "md:col-start-2 md:pl-12" : "md:pr-12 md:text-right"}`}
      >
        <span className="text-xs font-mono text-kairos uppercase tracking-wider">
          {phase}
        </span>
        <h3 className="text-xl font-semibold mt-1 mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}

function ArchBlock({ label, description, color }) {
  return (
    <div
      className={`p-4 border ${color === "kairos" ? "border-kairos/50 bg-kairos/5" : "border-border"}`}
    >
      <h4 className="font-mono text-sm font-semibold mb-1">{label}</h4>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
  );
}

function ScalePoint({ title, description }) {
  return (
    <div className="flex gap-4">
      <div className="w-2 h-2 bg-kairos rounded-full mt-2 shrink-0" />
      <div>
        <h4 className="font-semibold mb-1">{title}</h4>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function InfraCard({ icon, title, items }) {
  return (
    <div className="p-6 border border-border">
      <div className="flex items-center gap-3 mb-4">
        {icon}
        <h4 className="font-semibold">{title}</h4>
      </div>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li
            key={i}
            className="text-sm text-muted-foreground flex items-center gap-2"
          >
            <span className="w-1 h-1 bg-muted-foreground rounded-full" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function DevOpsItem({ label, description, tag }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center gap-4 p-4 border border-border">
      <div className="flex-1">
        <h4 className="font-semibold mb-1">{label}</h4>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <span className="tag tag-kairos shrink-0 self-start md:self-center">
        {tag}
      </span>
    </div>
  );
}

function OperationItem({ op, desc, example }) {
  return (
    <div className="flex items-start gap-3">
      <code className="text-kairos font-mono text-xs bg-kairos/10 px-2 py-0.5 shrink-0">
        {op}
      </code>
      <div className="flex-1 min-w-0">
        <span className="text-foreground">{desc}</span>
        <span className="text-muted-foreground ml-2 font-mono text-xs">
          {example}
        </span>
      </div>
    </div>
  );
}

function VercelIcon() {
  return (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2L2 19.5h20L12 2z" />
    </svg>
  );
}

function NeonIcon() {
  return (
    <svg
      className="w-6 h-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M4 7v10c0 2 1 3 3 3h10c2 0 3-1 3-3V7c0-2-1-3-3-3H7c-2 0-3 1-3 3z" />
      <path d="M9 12h6M12 9v6" />
    </svg>
  );
}

function DockerIcon() {
  return (
    <svg
      className="w-6 h-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M3 14h4v-3H3v3zm5 0h4v-3H8v3zm5 0h4v-3h-4v3zm0-4h4V7h-4v3zm-5 0h4V7H8v3zm5-4h4V3h-4v3zm6 8c1 0 2-.5 2.5-1 .5.5 1.5 1 2.5 1" />
      <path d="M2 14c0 3 2.5 6 8 6s10-3 10-6" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.605-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12" />
    </svg>
  );
}

function TerminalIcon() {
  return (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="m6 9 6 6-6 6" />
      <path d="M14 18h6" />
    </svg>
  );
}
