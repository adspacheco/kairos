import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";

async function fetchAPI(key) {
  const response = await fetch(key);
  if (response.status === 200) {
    return response.json();
  }
  return [];
}

async function fetchUser(key) {
  const response = await fetch(key);
  if (response.status === 200) {
    return response.json();
  }
  return null;
}

function Home() {
  const { data: apps, isLoading } = useSWR("/api/v1/apps", fetchAPI);
  const { data: user } = useSWR("/api/v1/user", fetchUser);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 mix-blend-difference">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-2 h-2 bg-white rounded-full" />
            <span className="font-mono text-sm tracking-tight text-white">
              KAIRÓS
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/mercados"
              className="text-sm text-white/60 hover:text-white transition-colors"
            >
              Mercados
            </Link>
            <Link
              href="/sobre"
              className="text-sm text-white/60 hover:text-white transition-colors"
            >
              Sobre
            </Link>
            <Link
              href="/arquitetura"
              className="text-sm text-white/60 hover:text-white transition-colors"
            >
              Arquitetura
            </Link>
            {user ? (
              <Link
                href="/dashboard"
                className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors"
              >
                <span className="w-7 h-7 flex items-center justify-center bg-white/10 border border-white/20 text-xs font-mono text-white">
                  {user.username?.charAt(0).toUpperCase()}
                </span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm text-white/60 hover:text-white transition-colors"
                >
                  Entrar
                </Link>
                <Link
                  href="/cadastro"
                  className="text-sm px-4 py-2 bg-white text-black hover:bg-white/90 transition-colors"
                >
                  Começar
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden flex flex-col gap-1.5 p-2"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
          >
            <span
              className={`block w-5 h-0.5 bg-white transition-transform ${menuOpen ? "rotate-45 translate-y-2" : ""}`}
            />
            <span
              className={`block w-5 h-0.5 bg-white transition-opacity ${menuOpen ? "opacity-0" : ""}`}
            />
            <span
              className={`block w-5 h-0.5 bg-white transition-transform ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`}
            />
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-background/95 backdrop-blur-sm md:hidden pt-20">
          <div className="flex flex-col items-center gap-6 p-8">
            <Link
              href="/mercados"
              className="text-xl text-foreground hover:text-kairos transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              Mercados
            </Link>
            <Link
              href="/sobre"
              className="text-xl text-foreground hover:text-kairos transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              Sobre
            </Link>
            <Link
              href="/arquitetura"
              className="text-xl text-foreground hover:text-kairos transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              Arquitetura
            </Link>
            <div className="h-px w-16 bg-border my-4" />
            {user ? (
              <Link
                href="/dashboard"
                className="flex items-center gap-3 text-xl text-foreground hover:text-kairos transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                <span className="w-8 h-8 flex items-center justify-center bg-kairos/10 border border-kairos/30 text-sm font-mono text-kairos">
                  {user.username?.charAt(0).toUpperCase()}
                </span>
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-xl text-foreground hover:text-kairos transition-colors"
                  onClick={() => setMenuOpen(false)}
                >
                  Entrar
                </Link>
                <Link
                  href="/cadastro"
                  className="text-lg px-6 py-3 bg-kairos text-background font-medium hover:bg-kairos/90 transition-colors"
                  onClick={() => setMenuOpen(false)}
                >
                  Começar
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      <section className="min-h-screen flex flex-col justify-center px-6 pt-20 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0 grid-bg opacity-[0.03]" />
          <div className="absolute top-1/4 -right-1/4 w-[800px] h-[800px] rounded-full bg-kairos/5 blur-[120px]" />
          <div className="absolute -bottom-1/4 -left-1/4 w-[600px] h-[600px] rounded-full bg-kairos/3 blur-[100px]" />
        </div>

        <div className="max-w-7xl mx-auto w-full relative">
          <div className="flex items-center gap-3 mb-8 slide-up">
            <span className="tag tag-kairos">Sistema Operacional Social</span>
            <span className="text-muted-foreground text-sm font-mono">
              v1.0
            </span>
          </div>

          <h1 className="slide-up delay-1">
            <span className="block text-5xl md:text-7xl lg:text-[6rem] font-semibold leading-[0.9] tracking-tight">
              A rede que conecta
            </span>
            <span className="block text-5xl md:text-7xl lg:text-[6rem] font-serif italic text-kairos leading-[0.9] mt-2">
              valor a quem precisa.
            </span>
          </h1>

          <div className="mt-12 md:mt-16 md:ml-auto md:max-w-md slide-up delay-2">
            <p className="text-lg text-muted-foreground leading-relaxed">
              Kairós conecta quem oferece a quem precisa. Mercados
              transparentes, auditáveis, escaláveis. De gigs a licitações, de
              doações a investimentos.
            </p>

            <div className="flex items-center gap-4 mt-8">
              <Link
                href="/mercados"
                className="group inline-flex items-center gap-2 px-5 py-3 bg-kairos text-background font-medium hover:bg-kairos/90 transition-all hover:gap-3"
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
                className="text-sm text-muted-foreground hover:text-foreground transition-colors link-underline"
              >
                Como funciona
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-px bg-border mt-20 mb-24 slide-up delay-3">
            <Stat number="7+" label="Tipos de mercado" />
            <Stat number="∞" label="Transações possíveis" />
            <Stat number="0" label="Intermediários" />
          </div>
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground/50">
          <div className="w-5 h-8 border border-muted-foreground/30 rounded-full flex justify-center pt-1">
            <div className="w-1 h-2 bg-muted-foreground/50 rounded-full animate-bounce" />
          </div>
        </div>
      </section>

      <section className="px-6 py-32 border-t border-border relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
            <div className="max-w-xl">
              <span className="text-xs font-mono text-kairos uppercase tracking-wider">
                / O Fluxo
              </span>
              <h2 className="text-4xl md:text-5xl font-semibold mt-4 leading-tight">
                Oferta encontra demanda.
                <br />
                <span className="text-muted-foreground">Automaticamente.</span>
              </h2>
            </div>
            <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
              O motor de matching do Kairós processa regras definidas por você.
              Sem intermediários. Sem fricção. Sem espera.
            </p>
          </div>

          <div className="relative h-[400px] md:h-[500px]">
            <FlowVisualization />
          </div>
        </div>
      </section>

      <section className="px-6 py-32 bg-surface relative">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-kairos/30 to-transparent" />

        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
            <div>
              <span className="text-xs font-mono text-kairos uppercase tracking-wider">
                / Flexibilidade Total
              </span>
              <h2 className="text-4xl md:text-5xl font-semibold mt-4">
                Um core,
                <br />
                <span className="font-serif italic">infinitos mercados.</span>
              </h2>
            </div>
            <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
              Você define as regras. Cada mercado é único porque você configura
              schemas, matching e workflows do zero.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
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

          <div className="border border-border p-6 md:p-8">
            <h3 className="font-mono text-sm text-kairos mb-6">
              O que você pode criar?
            </h3>
            <div className="flex flex-wrap gap-3">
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
              <ExampleTag highlight>
                + Qualquer mercado que você imaginar
              </ExampleTag>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-32 border-t border-border relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-1/2 h-full opacity-[0.02]">
            <CodePattern />
          </div>
        </div>

        <div className="max-w-7xl mx-auto relative">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-xs font-mono text-kairos uppercase tracking-wider">
                / Infraestrutura
              </span>
              <h2 className="text-4xl md:text-5xl font-semibold mt-4 leading-tight">
                Preparado para
                <br />
                <span className="font-serif italic">o que vier.</span>
              </h2>

              <div className="mt-12 space-y-6">
                <TechFeature
                  label="Blockchain Ready"
                  description="Camada de abstração para registro imutável de transações"
                />
                <TechFeature
                  label="AI Interface"
                  description="Módulos de IA para preços, risco, demanda e detecção de fraude"
                />
                <TechFeature
                  label="Metadata Driven"
                  description="Comportamento 100% configurável via JSON Schema"
                />
                <TechFeature
                  label="Open Source"
                  description="Código aberto, auditável, extensível pela comunidade"
                />
              </div>
            </div>

            <div className="relative">
              <div className="aspect-square relative">
                <TechVisual />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-24 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-12">
            <div>
              <span className="text-xs font-mono text-kairos uppercase tracking-wider">
                / Mercados ativos
              </span>
              <h2 className="text-3xl md:text-4xl font-semibold mt-2">
                Escolha seu contexto
              </h2>
            </div>
            <Link
              href="/mercados"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors link-underline hidden md:block"
            >
              Ver todos
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="border border-border p-6">
                  <div className="h-4 w-24 shimmer mb-4" />
                  <div className="h-6 w-48 shimmer mb-2" />
                  <div className="h-4 w-full shimmer" />
                </div>
              ))}
            </div>
          ) : apps?.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {apps.map((app, i) => (
                <MarketCard key={app.id} app={app} index={i} />
              ))}
              <Link
                href="/mercados/novo"
                className="group border border-dashed border-border hover:border-kairos p-6 flex flex-col items-center justify-center text-center min-h-[180px] transition-all"
              >
                <div className="w-12 h-12 rounded-full border border-border group-hover:border-kairos flex items-center justify-center mb-4 transition-colors">
                  <svg
                    className="w-6 h-6 text-muted-foreground group-hover:text-kairos transition-colors"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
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

      <section className="px-6 py-32 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16">
            <div>
              <blockquote className="text-2xl md:text-4xl font-serif italic leading-relaxed">
                &ldquo;O grande desafio da sociedade moderna não é a falta de
                tecnologia, nem a ausência de recursos. É a{" "}
                <span className="text-kairos">descoordenação</span>.&rdquo;
              </blockquote>
              <cite className="block mt-8 text-sm text-muted-foreground not-italic font-mono">
                — 3MINDS
              </cite>
              <span className="block mt-2 text-xs text-muted-foreground/60 font-mono">
                Inspirado na PRIME Society
              </span>
            </div>

            <div className="space-y-8">
              <Pillar
                number="01"
                title="Coordenação"
                description="Conecta atores diversos em tempo real. Recursos e oportunidades encontram quem precisa, na hora certa."
              />
              <Pillar
                number="02"
                title="Transparência"
                description="Cada transação é registrada, auditável. Regras claras eliminam assimetrias de informação."
              />
              <Pillar
                number="03"
                title="Escalabilidade"
                description="Modelo modular e extensível. Novos mercados criados rapidamente para diferentes contextos."
              />
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-32 bg-kairos text-background relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 grid-bg-dark" />
        </div>

        <div className="max-w-7xl mx-auto relative text-center">
          <h2 className="text-4xl md:text-6xl font-semibold">Comece agora.</h2>
          <p className="text-xl text-background/70 mt-6 max-w-xl mx-auto">
            Junte-se à infraestrutura que está transformando como sociedades
            coordenam valor.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mt-10">
            <Link
              href="/cadastro"
              className="inline-flex items-center gap-2 px-6 py-4 bg-background text-kairos font-medium hover:bg-background/90 transition-colors"
            >
              Criar conta gratuita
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
              href="/mercados"
              className="inline-flex items-center gap-2 px-6 py-4 border border-background/30 text-background hover:bg-background/10 transition-colors"
            >
              Explorar mercados
            </Link>
          </div>
        </div>
      </section>

      <footer className="px-6 py-12 border-t border-border bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="flex items-center gap-8">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-2 h-2 bg-kairos rounded-full" />
                <span className="font-mono text-sm">KAIRÓS</span>
              </Link>
              <span className="text-xs text-muted-foreground font-mono">
                PRIME Society
              </span>
            </div>

            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link
                href="/sobre"
                className="hover:text-foreground transition-colors"
              >
                Sobre
              </Link>
              <Link
                href="/arquitetura"
                className="hover:text-foreground transition-colors"
              >
                Arquitetura
              </Link>
              <a
                href="https://kairos.town"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors"
              >
                kairos.town
              </a>
              <span className="text-border">|</span>
              <span className="font-mono text-xs">
                Inovação para um futuro sem pobreza
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Stat({ number, label }) {
  return (
    <div className="bg-background p-6 md:p-8">
      <span className="block text-3xl md:text-4xl number-display text-kairos">
        {number}
      </span>
      <span className="block text-sm text-muted-foreground mt-1 font-mono">
        {label}
      </span>
    </div>
  );
}

function FlowVisualization() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
        <div className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-kairos/10 border border-kairos/50 flex items-center justify-center pulse-ring glow-pulse">
          <span className="text-kairos font-mono text-xs md:text-sm font-bold">
            MATCH
          </span>
        </div>
      </div>

      <div className="absolute left-[10%] md:left-[15%] top-[30%] -translate-y-1/2">
        <FlowNode label="Oferta A" direction="right" />
      </div>
      <div className="absolute left-[10%] md:left-[15%] top-[50%] -translate-y-1/2">
        <FlowNode label="Oferta B" direction="right" />
      </div>
      <div className="absolute left-[10%] md:left-[15%] top-[70%] -translate-y-1/2">
        <FlowNode label="Oferta C" direction="right" />
      </div>

      <div className="absolute right-[10%] md:right-[15%] top-[30%] -translate-y-1/2">
        <FlowNode label="Demanda X" direction="left" />
      </div>
      <div className="absolute right-[10%] md:right-[15%] top-[50%] -translate-y-1/2">
        <FlowNode label="Demanda Y" direction="left" />
      </div>
      <div className="absolute right-[10%] md:right-[15%] top-[70%] -translate-y-1/2">
        <FlowNode label="Demanda Z" direction="left" />
      </div>
    </div>
  );
}

function FlowNode({ label, direction }) {
  return (
    <div className="flex items-center gap-2">
      {direction === "right" && (
        <div className="w-2 h-2 rounded-full bg-kairos" />
      )}
      <span className="text-xs font-mono text-muted-foreground whitespace-nowrap">
        {label}
      </span>
      {direction === "left" && (
        <div className="w-2 h-2 rounded-full bg-kairos" />
      )}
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

function TechFeature({ label, description }) {
  return (
    <div className="group flex items-start gap-4 p-4 -mx-4 hover:bg-surface transition-colors">
      <div className="w-2 h-2 rounded-full bg-kairos mt-2 group-hover:scale-125 transition-transform" />
      <div>
        <h4 className="font-mono text-sm text-kairos">{label}</h4>
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      </div>
    </div>
  );
}

function TechVisual() {
  return (
    <div className="relative w-full h-full">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-full h-full border border-border/30 rounded-full orbit-ring" />
        <div
          className="absolute w-[75%] h-[75%] border border-border/20 rounded-full orbit-ring"
          style={{ animationDuration: "25s" }}
        />
        <div
          className="absolute w-[50%] h-[50%] border border-kairos/20 rounded-full orbit-ring"
          style={{ animationDuration: "20s", animationDirection: "reverse" }}
        />
      </div>

      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="w-24 h-24 rounded-full bg-kairos/10 border border-kairos/30 flex items-center justify-center glow-pulse">
          <div className="w-16 h-16 rounded-full bg-kairos/20 border border-kairos/50 flex items-center justify-center">
            <span className="font-mono text-kairos text-sm font-bold">
              CORE
            </span>
          </div>
        </div>
      </div>

      <div className="absolute left-1/2 top-0 -translate-x-1/2">
        <div className="w-10 h-10 rounded-full bg-surface border border-kairos/30 flex items-center justify-center animate-pulse">
          <span className="text-[10px] font-mono text-kairos">AI</span>
        </div>
      </div>
      <div className="absolute right-0 top-1/2 -translate-y-1/2">
        <div
          className="w-10 h-10 rounded-full bg-surface border border-kairos/30 flex items-center justify-center animate-pulse"
          style={{ animationDelay: "0.5s" }}
        >
          <span className="text-[10px] font-mono text-kairos">BC</span>
        </div>
      </div>
      <div className="absolute left-1/2 bottom-0 -translate-x-1/2">
        <div
          className="w-10 h-10 rounded-full bg-surface border border-kairos/30 flex items-center justify-center animate-pulse"
          style={{ animationDelay: "1s" }}
        >
          <span className="text-[10px] font-mono text-kairos">API</span>
        </div>
      </div>
      <div className="absolute left-0 top-1/2 -translate-y-1/2">
        <div
          className="w-10 h-10 rounded-full bg-surface border border-kairos/30 flex items-center justify-center animate-pulse"
          style={{ animationDelay: "1.5s" }}
        >
          <span className="text-[10px] font-mono text-kairos">DB</span>
        </div>
      </div>

      <div
        className="absolute w-2 h-2 bg-kairos/40 rounded-full"
        style={{
          left: "25%",
          top: "25%",
          animation: "float 3s ease-in-out infinite",
        }}
      />
      <div
        className="absolute w-1.5 h-1.5 bg-kairos/30 rounded-full"
        style={{
          left: "75%",
          top: "30%",
          animation: "float 4s ease-in-out infinite",
          animationDelay: "1s",
        }}
      />
      <div
        className="absolute w-2 h-2 bg-kairos/40 rounded-full"
        style={{
          left: "70%",
          top: "70%",
          animation: "float 3.5s ease-in-out infinite",
          animationDelay: "0.5s",
        }}
      />
      <div
        className="absolute w-1.5 h-1.5 bg-kairos/30 rounded-full"
        style={{
          left: "30%",
          top: "75%",
          animation: "float 4s ease-in-out infinite",
          animationDelay: "1.5s",
        }}
      />

      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0);
            opacity: 0.4;
          }
          50% {
            transform: translateY(-10px);
            opacity: 0.8;
          }
        }
      `}</style>
    </div>
  );
}

function CodePattern() {
  return (
    <div className="font-mono text-[10px] text-foreground leading-relaxed whitespace-pre overflow-hidden">
      {`{
  "appType": "marketplace",
  "matching": {
    "rules": [
      { "field": "category", "op": "eq" },
      { "field": "price", "op": "lte" }
    ],
    "score": "weighted"
  },
  "workflow": {
    "stages": ["discovery", "negotiation", "execution", "feedback"]
  }
}`}
    </div>
  );
}

function MarketCard({ app, index }) {
  const typeLabels = {
    ecommerce: "Comércio",
    gigs: "Tarefas",
    donations: "Doações",
    procurement: "Licitações",
    recruitment: "Vagas",
    investment: "Investimento",
    volunteer: "Voluntariado",
  };

  return (
    <Link
      href={`/mercados/${app.slug}`}
      className="group border border-border hover:border-kairos/50 p-6 transition-all slide-up"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono text-kairos uppercase tracking-wider">
          {typeLabels[app.app_type] || "Mercado"}
        </span>
        <div className="w-2 h-2 rounded-full bg-kairos/50 group-hover:bg-kairos transition-colors" />
      </div>
      <h3 className="text-xl font-semibold group-hover:text-kairos transition-colors">
        {app.name}
      </h3>
      {app.description && (
        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
          {app.description}
        </p>
      )}
      <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border text-muted-foreground group-hover:text-kairos transition-colors">
        <span className="text-xs font-mono">Explorar</span>
        <svg
          className="w-3 h-3 transform group-hover:translate-x-1 transition-transform"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="border border-border border-dashed p-12 text-center">
      <p className="text-muted-foreground mb-4">Nenhum mercado criado ainda</p>
      <Link
        href="/mercados/novo"
        className="inline-flex items-center gap-2 text-kairos hover:underline"
      >
        Seja o primeiro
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
    </div>
  );
}

function Pillar({ number, title, description }) {
  return (
    <div className="flex gap-4">
      <span className="text-xs font-mono text-kairos">{number}</span>
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
          {description}
        </p>
      </div>
    </div>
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

Home.getLayout = (page) => page;

export default Home;
