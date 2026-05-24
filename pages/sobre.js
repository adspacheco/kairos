import Link from "next/link";

export default function Sobre() {
  return (
    <div className="min-h-screen bg-background">
      <section className="px-6 pt-32 pb-20 border-b border-border">
        <div className="max-w-4xl mx-auto">
          <span className="text-xs font-mono text-kairos uppercase tracking-wider">
            / Sobre
          </span>
          <h1 className="text-4xl md:text-6xl font-semibold mt-4 leading-tight">
            Construindo a infraestrutura
            <br />
            <span className="font-serif italic text-muted-foreground">
              que a sociedade precisava.
            </span>
          </h1>
        </div>
      </section>

      <section className="px-6 py-20 border-b border-border">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12">
            <div>
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                01 / O Projeto
              </span>
            </div>
            <div className="md:col-span-2 space-y-6">
              <p className="text-xl leading-relaxed">
                <strong className="text-kairos">Kairós</strong> é um sistema
                operacional para a sociedade. Uma plataforma genérica e flexível
                projetada para modelar qualquer tipo de transação que possa ser
                representada como um mercado entre oferta e demanda.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                O nome vem do grego καιρός — o momento oportuno, o tempo certo
                para agir. Em vez de depender de promessas políticas ou modelos
                assistencialistas, o Kairós cria um mecanismo pragmático capaz
                de alinhar incentivos e liberar capital para resolver problemas
                sociais.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                De gigs a licitações, de doações a investimentos, de
                recrutamento a voluntariado — cada caso de uso é um módulo que
                estende o mesmo core, configurado por metadados em JSON Schema.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-20 bg-surface border-b border-border">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12">
            <div>
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                02 / O Desafio
              </span>
            </div>
            <div className="md:col-span-2 space-y-6">
              <p className="text-xl leading-relaxed">
                Este projeto foi desenvolvido como parte do{" "}
                <strong>Challenge FIAP 2026</strong> em parceria com a{" "}
                <a
                  href="https://primesociety.network"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-kairos hover:underline"
                >
                  PRIME Society
                </a>
                .
              </p>
              <p className="text-muted-foreground leading-relaxed">
                A PRIME Society é uma organização internacional sem fins
                lucrativos que atua como certificadora de novos modelos de
                governança e desenvolvimento social. Seu propósito é criar
                estruturas replicáveis que alinhem propósito, resultados,
                inovação, interoperabilidade, métricas e empirismo.
              </p>
              <blockquote className="border-l-2 border-kairos pl-6 py-2 my-8">
                <p className="text-lg font-serif italic">
                  &ldquo;Humanity&apos;s greatest challenges are of its own
                  making. It&apos;s hard to believe that the very governance
                  structures that enabled these problems can be trusted to solve
                  them.&rdquo;
                </p>
                <cite className="block mt-2 text-sm text-muted-foreground not-italic font-mono">
                  — Daniel R. Schnaider, Co-founder PRIME Society
                </cite>
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-20 border-b border-border">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12">
            <div>
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                03 / O Time
              </span>
            </div>
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-8">
                <span className="text-2xl font-semibold">3MINDS</span>
                <span className="tag tag-kairos">Builders</span>
              </div>

              <div className="grid gap-6">
                <TeamMember
                  name="Anderson Pacheco"
                  role="Tech Lead"
                  description="Arquitetura de sistemas, tomada de decisões técnicas e integração entre frontend e backend."
                />
                <TeamMember
                  name="Pedro Cavion"
                  role="Frontend"
                  description="Interface do usuário, experiência visual e implementação do design system."
                />
                <TeamMember
                  name="Mateus Macedo"
                  role="Backend"
                  description="APIs, banco de dados, lógica de negócio e infraestrutura."
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-20 bg-surface border-b border-border">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12">
            <div>
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                04 / Stack
              </span>
            </div>
            <div className="md:col-span-2">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <TechBadge label="Next.js" />
                <TechBadge label="React" />
                <TechBadge label="Tailwind CSS" />
                <TechBadge label="PostgreSQL" />
                <TechBadge label="Node.js" />
                <TechBadge label="JSON Schema" />
              </div>

              <div className="mt-8 pt-8 border-t border-border">
                <h4 className="font-mono text-sm text-kairos mb-4">
                  Preparado para o futuro
                </h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-kairos rounded-full" />
                    Blockchain Ready — Camada de abstração para registro
                    imutável
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-kairos rounded-full" />
                    AI Interface — Módulos para preços, risco e detecção de
                    fraude
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-kairos rounded-full" />
                    Metadata Driven — Comportamento 100% configurável
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-kairos rounded-full" />
                    Open Source — Código aberto e auditável
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-semibold mb-6">
            Explore os mercados
          </h2>
          <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
            Veja o Kairós em ação. Navegue pelos mercados ativos ou crie o seu
            próprio.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/mercados"
              className="inline-flex items-center gap-2 px-6 py-3 bg-kairos text-background font-medium hover:bg-kairos/90 transition-colors"
            >
              Ver mercados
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
            <a
              href="https://kairos.town"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 border border-border hover:border-foreground transition-colors"
            >
              kairos.town
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" />
              </svg>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

function TeamMember({ name, role, description }) {
  return (
    <div className="group p-6 border border-border hover:border-kairos/50 transition-colors">
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-lg group-hover:text-kairos transition-colors">
          {name}
        </h3>
        <span className="text-xs font-mono text-kairos">{role}</span>
      </div>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function TechBadge({ label }) {
  return (
    <div className="px-4 py-3 border border-border text-center font-mono text-sm hover:border-kairos/50 transition-colors">
      {label}
    </div>
  );
}
