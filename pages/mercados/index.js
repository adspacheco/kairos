import Link from "next/link";
import useSWR from "swr";

async function fetchAPI(key) {
  const response = await fetch(key);
  if (response.status === 200) {
    return response.json();
  }
  return [];
}

export default function MercadosPage() {
  const { data: apps, isLoading } = useSWR("/api/v1/apps", fetchAPI);
  const stats = {
    total: apps?.length || 0,
  };

  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0">
          <div className="absolute inset-0 grid-bg opacity-[0.04]" />
          <FloatingNodes />
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-kairos/5 blur-[150px]" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-kairos/3 blur-[100px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 pt-32 pb-20">
          <div className="flex items-center gap-2 mb-8 slide-up">
            <Link
              href="/"
              className="text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
            >
              KAIRÓS
            </Link>
            <span className="text-xs text-muted-foreground">/</span>
            <span className="text-xs font-mono text-kairos">MERCADOS</span>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-end">
            <div className="slide-up delay-1">
              <h1 className="text-4xl md:text-6xl font-semibold leading-[0.95]">
                Explore os
                <br />
                <span className="font-serif italic text-kairos">mercados.</span>
              </h1>
              <p className="text-lg text-muted-foreground mt-6 max-w-md leading-relaxed">
                Cada mercado é um ecossistema único. Regras configuráveis,
                matching inteligente, transações transparentes.
              </p>
            </div>

            <div className="slide-up delay-2">
              <div className="grid grid-cols-2 gap-px bg-border">
                <div className="bg-background p-6">
                  <span className="block text-4xl font-mono text-kairos font-bold">
                    {stats.total}
                  </span>
                  <span className="block text-xs font-mono text-muted-foreground mt-1 uppercase tracking-wider">
                    Mercados ativos
                  </span>
                </div>
                <div className="bg-background p-6">
                  <span className="block text-4xl font-mono text-kairos font-bold">
                    ∞
                  </span>
                  <span className="block text-xs font-mono text-muted-foreground mt-1 uppercase tracking-wider">
                    Possibilidades
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 p-4 bg-surface/50 border border-border backdrop-blur-sm slide-up delay-3">
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-kairos rounded-full animate-pulse" />
                <span className="text-kairos">SISTEMA ONLINE</span>
              </div>
              <span className="text-border hidden sm:inline">|</span>
              <span className="text-muted-foreground hidden sm:inline">
                Matching engine: <span className="text-foreground">READY</span>
              </span>
              <span className="text-border hidden md:inline">|</span>
              <span className="text-muted-foreground hidden md:inline">
                Latency: <span className="text-foreground">&lt;50ms</span>
              </span>
              <span className="text-border hidden lg:inline">|</span>
              <span className="text-muted-foreground hidden lg:inline">
                Schema:{" "}
                <span className="text-foreground">JSON configurable</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-xs font-mono text-kairos uppercase tracking-wider">
                / Mercados disponíveis
              </span>
              <h2 className="text-2xl font-semibold mt-2">
                Escolha seu contexto
              </h2>
            </div>
            <Link
              href="/mercados/novo"
              className="hidden md:inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-kairos transition-colors"
            >
              <PlusIcon className="w-4 h-4" />
              Criar novo
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="border border-border p-6">
                  <div className="h-4 w-20 shimmer mb-4" />
                  <div className="h-6 w-48 shimmer mb-2" />
                  <div className="h-4 w-full shimmer mb-4" />
                  <div className="h-10 w-full shimmer" />
                </div>
              ))}
            </div>
          ) : apps?.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {apps.map((app, i) => (
                <MarketCard key={app.id} app={app} index={i} />
              ))}
              <Link
                href="/mercados/novo"
                className="group border border-dashed border-border hover:border-kairos/50 p-6 flex flex-col items-center justify-center text-center min-h-[200px] transition-all"
              >
                <div className="w-12 h-12 border border-border group-hover:border-kairos flex items-center justify-center mb-4 transition-colors">
                  <PlusIcon className="w-6 h-6 text-muted-foreground group-hover:text-kairos transition-colors" />
                </div>
                <span className="text-muted-foreground group-hover:text-kairos transition-colors font-medium">
                  Criar novo mercado
                </span>
                <span className="text-xs text-muted-foreground mt-1">
                  Configure suas próprias regras
                </span>
              </Link>
            </div>
          ) : (
            <EmptyState />
          )}
        </div>
      </section>

      <section className="px-6 py-20 bg-surface border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12 mb-16">
            <div>
              <span className="text-xs font-mono text-kairos uppercase tracking-wider">
                / Configurabilidade
              </span>
            </div>
            <div className="md:col-span-2">
              <h2 className="text-3xl md:text-4xl font-semibold mb-4">
                Seu mercado,
                <br />
                <span className="font-serif italic text-muted-foreground">
                  suas regras.
                </span>
              </h2>
              <p className="text-muted-foreground leading-relaxed max-w-xl">
                Não existem tipos pré-definidos. Cada mercado é uma configuração
                única do mesmo motor — schemas, regras de matching e workflows
                definidos por você via JSON.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <BuildingBlock
              icon={<SchemaIcon />}
              title="Offer Schema"
              description="Defina os campos da oferta: preço, categoria, skills, localização... qualquer estrutura."
            />
            <BuildingBlock
              icon={<SchemaIcon />}
              title="Demand Schema"
              description="Configure o que a demanda precisa informar: orçamento, requisitos, preferências."
            />
            <BuildingBlock
              icon={<MatchIcon />}
              title="Matching Rules"
              description="Crie regras de compatibilidade: equals, contains, greater_than, array_intersects..."
            />
            <BuildingBlock
              icon={<WorkflowIcon />}
              title="Workflow"
              description="Configure o ciclo: discovery, negotiation, execution, feedback. Ou invente o seu."
            />
          </div>

          <div className="mt-8 p-6 border border-kairos/30 bg-kairos/5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-kairos/20 border border-kairos/30 flex items-center justify-center shrink-0">
                <span className="text-kairos font-mono text-lg">∞</span>
              </div>
              <div>
                <h3 className="font-semibold mb-2">
                  Zero código para criar um mercado novo
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Um único POST na API com seu JSON Schema cria um mercado
                  completo. O mesmo core suporta e-commerce, gigs, doações,
                  licitações, recrutamento, investimentos, voluntariado — e
                  qualquer outro modelo que você imaginar.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-20 border-t border-border relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none">
          <div className="absolute inset-0 font-mono text-[10px] leading-tight text-foreground whitespace-pre overflow-hidden">
            {`{"offer_field":"skills","demand_field":"required_skills","operation":"array_intersects","weight":3}`.repeat(
              50,
            )}
          </div>
        </div>

        <div className="max-w-7xl mx-auto relative">
          <div className="grid md:grid-cols-3 gap-12 mb-12">
            <div>
              <span className="text-xs font-mono text-kairos uppercase tracking-wider">
                / Matching Engine
              </span>
            </div>
            <div className="md:col-span-2">
              <h2 className="text-3xl md:text-4xl font-semibold mb-4">
                Oferta encontra demanda.
                <br />
                <span className="font-serif italic text-muted-foreground">
                  Automaticamente.
                </span>
              </h2>
              <p className="text-muted-foreground leading-relaxed max-w-xl">
                O motor de matching processa regras definidas por você. Cada
                regra tem um peso. O score final determina a compatibilidade.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-6 border border-border">
              <h4 className="font-mono text-sm text-kairos mb-4">
                Operações disponíveis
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
                    price match (weight: 2)
                  </span>
                  <span className="text-kairos">+2</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    location match (weight: 1)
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

      <section className="px-6 py-20 bg-surface border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
            <div>
              <span className="text-xs font-mono text-kairos uppercase tracking-wider">
                / Jornada
              </span>
              <h2 className="text-3xl md:text-4xl font-semibold mt-4">
                Do mercado ao match
              </h2>
            </div>
            <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
              Quatro passos simples. Da escolha do mercado até a conclusão da
              transação.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-px bg-border">
            <StepCard
              number="01"
              title="Escolha"
              description="Selecione o mercado que atende sua necessidade ou crie um novo com suas próprias regras"
            />
            <StepCard
              number="02"
              title="Publique"
              description="Crie uma oferta (se você tem algo) ou demanda (se precisa de algo)"
            />
            <StepCard
              number="03"
              title="Match"
              description="O engine encontra automaticamente as melhores correspondências baseado nas regras"
            />
            <StepCard
              number="04"
              title="Conecte"
              description="Negocie, feche o contrato, execute a transação e avalie a experiência"
            />
          </div>
        </div>
      </section>

      <section className="px-6 py-20 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12 mb-12">
            <div>
              <span className="text-xs font-mono text-kairos uppercase tracking-wider">
                / Casos de uso
              </span>
            </div>
            <div className="md:col-span-2">
              <h2 className="text-3xl md:text-4xl font-semibold mb-4">
                O que você pode criar?
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Qualquer sistema de oferta e demanda pode ser modelado como um
                mercado. Aqui estão algumas possibilidades.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mb-8">
            <ExampleTag>E-commerce</ExampleTag>
            <ExampleTag>Recrutamento</ExampleTag>
            <ExampleTag>Doações</ExampleTag>
            <ExampleTag>Licitações</ExampleTag>
            <ExampleTag>Freelance</ExampleTag>
            <ExampleTag>Investimentos</ExampleTag>
            <ExampleTag>Voluntariado</ExampleTag>
            <ExampleTag>Redistribuição de alimentos</ExampleTag>
            <ExampleTag>Mentoria</ExampleTag>
            <ExampleTag>Troca de serviços</ExampleTag>
            <ExampleTag>Crowdfunding</ExampleTag>
            <ExampleTag>Aluguel de equipamentos</ExampleTag>
            <ExampleTag>Carona solidária</ExampleTag>
            <ExampleTag>Conexão de startups</ExampleTag>
            <ExampleTag highlight>
              + Qualquer mercado que você imaginar
            </ExampleTag>
          </div>

          <p className="text-sm text-muted-foreground max-w-2xl">
            Não existem &ldquo;tipos&rdquo; pré-definidos. Você cria o mercado
            que precisar, com as regras que fizerem sentido para o seu contexto.
            O mesmo motor. Infinitas aplicações.
          </p>
        </div>
      </section>

      <section className="px-6 py-24 bg-kairos text-background relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 grid-bg-dark" />
        </div>

        <div className="max-w-7xl mx-auto relative text-center">
          <h2 className="text-4xl md:text-5xl font-semibold mb-4">
            Crie seu mercado.
          </h2>
          <p className="text-xl text-background/70 max-w-xl mx-auto mb-8">
            Defina as regras, configure o matching, e lance um ecossistema de
            transações em minutos.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/mercados/novo"
              className="group inline-flex items-center gap-3 px-6 py-4 bg-background text-kairos font-medium hover:bg-background/90 transition-colors"
            >
              <PlusIcon className="w-5 h-5" />
              Criar mercado
              <ArrowIcon className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/arquitetura"
              className="inline-flex items-center gap-2 px-6 py-4 border border-background/30 text-background hover:bg-background/10 transition-colors"
            >
              Ver arquitetura
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function FloatingNodes() {
  const nodes = [
    { x: "10%", y: "20%", delay: 0 },
    { x: "85%", y: "30%", delay: 0.5 },
    { x: "25%", y: "70%", delay: 1 },
    { x: "70%", y: "60%", delay: 1.5 },
    { x: "50%", y: "40%", delay: 2 },
    { x: "90%", y: "80%", delay: 2.5 },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none">
      {nodes.map((node, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 bg-kairos/30 rounded-full"
          style={{
            left: node.x,
            top: node.y,
            animation: `float ${3 + i * 0.5}s ease-in-out infinite`,
            animationDelay: `${node.delay}s`,
          }}
        />
      ))}
      <svg className="absolute inset-0 w-full h-full">
        <defs>
          <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4ADE80" stopOpacity="0" />
            <stop offset="50%" stopColor="#4ADE80" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#4ADE80" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line
          x1="10%"
          y1="20%"
          x2="50%"
          y2="40%"
          stroke="url(#lineGrad)"
          strokeWidth="1"
        />
        <line
          x1="85%"
          y1="30%"
          x2="50%"
          y2="40%"
          stroke="url(#lineGrad)"
          strokeWidth="1"
        />
        <line
          x1="25%"
          y1="70%"
          x2="50%"
          y2="40%"
          stroke="url(#lineGrad)"
          strokeWidth="1"
        />
        <line
          x1="70%"
          y1="60%"
          x2="50%"
          y2="40%"
          stroke="url(#lineGrad)"
          strokeWidth="1"
        />
      </svg>
      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0) scale(1);
            opacity: 0.3;
          }
          50% {
            transform: translateY(-10px) scale(1.2);
            opacity: 0.6;
          }
        }
      `}</style>
    </div>
  );
}

function MarketCard({ app, index }) {
  return (
    <Link
      href={`/mercados/${app.slug}`}
      className="group relative border border-border bg-background hover:border-kairos/50 transition-all duration-300 slide-up"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-kairos/0 via-kairos/0 to-kairos/0 group-hover:from-kairos/5 group-hover:via-transparent group-hover:to-kairos/5 transition-all duration-500" />

      <div className="relative p-6">
        <div className="flex items-start justify-between mb-4">
          <span className="text-xs font-mono text-kairos uppercase tracking-wider">
            Mercado
          </span>
          <div className="w-2 h-2 bg-kairos/50 rounded-full group-hover:bg-kairos transition-colors" />
        </div>

        <h3 className="text-xl font-semibold mb-2 group-hover:text-kairos transition-colors">
          {app.name}
        </h3>
        {app.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-6">
            {app.description}
          </p>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-border">
          <span className="text-xs font-mono text-muted-foreground">
            /{app.slug}
          </span>
          <div className="flex items-center gap-2 text-sm text-muted-foreground group-hover:text-kairos transition-colors">
            <span>Entrar</span>
            <ArrowIcon className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="border border-dashed border-border p-12 md:p-20 text-center">
      <div className="w-16 h-16 mx-auto mb-6 text-muted-foreground">
        <SearchIcon />
      </div>
      <h3 className="text-xl font-semibold mb-2">Nenhum mercado ainda</h3>
      <p className="text-muted-foreground mb-6 max-w-md mx-auto">
        Seja o pioneiro. Crie o primeiro mercado da plataforma.
      </p>
      <Link
        href="/mercados/novo"
        className="inline-flex items-center gap-2 px-5 py-3 bg-kairos text-background font-medium hover:bg-kairos/90 transition-colors"
      >
        <PlusIcon className="w-4 h-4" />
        Criar mercado
      </Link>
    </div>
  );
}

function StepCard({ number, title, description }) {
  return (
    <div className="bg-background p-6 md:p-8">
      <span className="text-3xl font-mono text-kairos font-bold">{number}</span>
      <h3 className="text-lg font-semibold mt-4 mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  );
}

function BuildingBlock({ icon, title, description }) {
  return (
    <div className="group p-6 bg-background border border-border hover:border-kairos/50 transition-all">
      <div className="w-10 h-10 flex items-center justify-center text-kairos mb-4">
        {icon}
      </div>
      <h3 className="font-semibold group-hover:text-kairos transition-colors">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
        {description}
      </p>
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
        <span className="text-muted-foreground ml-2 font-mono text-xs hidden sm:inline">
          {example}
        </span>
      </div>
    </div>
  );
}

function ExampleTag({ children, highlight }) {
  return (
    <span
      className={`px-3 py-1.5 text-sm font-mono ${
        highlight
          ? "bg-kairos/10 text-kairos border border-kairos/30"
          : "bg-surface border border-border text-muted-foreground"
      }`}
    >
      {children}
    </span>
  );
}

function PlusIcon({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}

function ArrowIcon({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      className="w-full h-full"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}

function SchemaIcon() {
  return (
    <svg
      className="w-6 h-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M4 6h16M4 12h16M4 18h10" />
      <circle cx="19" cy="18" r="2" />
    </svg>
  );
}

function MatchIcon() {
  return (
    <svg
      className="w-6 h-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M4.5 12.5l3 3 6-6m3 0l3 3" />
      <circle cx="3" cy="12" r="1.5" fill="currentColor" />
      <circle cx="21" cy="15" r="1.5" fill="currentColor" />
    </svg>
  );
}

function WorkflowIcon() {
  return (
    <svg
      className="w-6 h-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M4 5h4v4H4zM10 5h4v4h-4zM16 5h4v4h-4zM7 9v6M13 9v6M19 9v6M4 15h4v4H4zM10 15h4v4h-4zM16 15h4v4h-4z" />
    </svg>
  );
}
