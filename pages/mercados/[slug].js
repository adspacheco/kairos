import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import useSWR from "swr";

async function fetchAPI(key) {
  const response = await fetch(key);
  if (response.status === 200) {
    return response.json();
  }
  throw new Error("Não encontrado");
}

export default function MercadoPage() {
  const router = useRouter();
  const { slug } = router.query;
  const [activeTab, setActiveTab] = useState("ofertas");

  const {
    data: app,
    isLoading,
    error,
  } = useSWR(slug ? `/api/v1/apps/${slug}` : null, fetchAPI);

  const { data: offers } = useSWR(
    slug ? `/api/v1/offers?app_slug=${slug}` : null,
    async (key) => {
      const res = await fetch(key);
      return res.status === 200 ? res.json() : [];
    },
  );

  const { data: demands } = useSWR(
    slug ? `/api/v1/demands?app_slug=${slug}` : null,
    async (key) => {
      const res = await fetch(key);
      return res.status === 200 ? res.json() : [];
    },
  );

  if (isLoading) {
    return (
      <div className="flex h-[calc(100svh-3.5rem)] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-kairos border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-mono text-muted-foreground">
            Carregando mercado...
          </span>
        </div>
      </div>
    );
  }

  if (error || !app) {
    return (
      <div className="flex h-[calc(100svh-3.5rem)] items-center justify-center p-4">
        <div className="text-center space-y-6 max-w-md">
          <div className="w-16 h-16 mx-auto flex items-center justify-center border border-border">
            <AlertIcon className="w-8 h-8 text-muted-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">Mercado não encontrado</h1>
            <p className="text-muted-foreground mt-2">
              Esse mercado não existe ou foi removido.
            </p>
          </div>
          <Link
            href="/mercados"
            className="inline-flex items-center gap-2 px-4 py-2 border border-border hover:border-kairos/50 transition-colors"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Voltar aos mercados
          </Link>
        </div>
      </div>
    );
  }

  const activeOffers = offers?.filter((o) => o.status === "active") || [];
  const openDemands = demands?.filter((d) => d.status === "open") || [];

  return (
    <div className="min-h-[calc(100svh-3.5rem)] bg-background">
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0">
          <div className="absolute inset-0 grid-bg opacity-[0.03]" />
          <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-kairos/5 blur-[100px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-12">
          <div className="flex items-center gap-2 mb-6 slide-up">
            <Link
              href="/mercados"
              className="text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
            >
              MERCADOS
            </Link>
            <span className="text-xs text-muted-foreground">/</span>
            <span className="text-xs font-mono text-kairos uppercase">
              {slug}
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="slide-up delay-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-3 h-3 bg-kairos rounded-full animate-pulse" />
                <span className="text-xs font-mono text-kairos uppercase tracking-wider">
                  Mercado ativo
                </span>
              </div>
              <h1 className="text-3xl md:text-5xl font-semibold">{app.name}</h1>
              {app.description && (
                <p className="text-lg text-muted-foreground mt-4 max-w-xl leading-relaxed">
                  {app.description}
                </p>
              )}
            </div>

            <div className="slide-up delay-2 space-y-4">
              <div className="inline-flex gap-px bg-border">
                <div className="bg-background px-6 py-4">
                  <span className="block text-2xl font-mono text-kairos font-bold">
                    {activeOffers.length}
                  </span>
                  <span className="block text-xs font-mono text-muted-foreground uppercase tracking-wider">
                    Ofertas
                  </span>
                </div>
                <div className="bg-background px-6 py-4">
                  <span className="block text-2xl font-mono text-kairos font-bold">
                    {openDemands.length}
                  </span>
                  <span className="block text-xs font-mono text-muted-foreground uppercase tracking-wider">
                    Demandas
                  </span>
                </div>
              </div>

              <div className="flex gap-px bg-border">
                <Link
                  href={`/mercados/${slug}/demandas/nova`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-background text-sm font-medium hover:bg-surface transition-colors"
                >
                  <SearchIcon className="w-4 h-4 text-terra" />
                  Estou buscando
                </Link>
                <Link
                  href={`/mercados/${slug}/ofertas/nova`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-kairos text-background text-sm font-medium hover:bg-kairos/90 transition-colors"
                >
                  <TagIcon className="w-4 h-4" />
                  Quero oferecer
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-surface/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-0">
            <button
              onClick={() => setActiveTab("ofertas")}
              className={`relative px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === "ofertas"
                  ? "text-kairos"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="flex items-center gap-2">
                <TagIcon className="w-4 h-4" />
                Disponíveis
                <span
                  className={`px-2 py-0.5 text-xs font-mono ${
                    activeTab === "ofertas"
                      ? "bg-kairos/10 text-kairos"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {activeOffers.length}
                </span>
              </span>
              {activeTab === "ofertas" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-kairos" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("demandas")}
              className={`relative px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === "demandas"
                  ? "text-kairos"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="flex items-center gap-2">
                <SearchIcon className="w-4 h-4" />
                Procurando
                <span
                  className={`px-2 py-0.5 text-xs font-mono ${
                    activeTab === "demandas"
                      ? "bg-kairos/10 text-kairos"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {openDemands.length}
                </span>
              </span>
              {activeTab === "demandas" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-kairos" />
              )}
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === "ofertas" ? (
          <OffersList offers={activeOffers} appSlug={slug} />
        ) : (
          <DemandsList demands={openDemands} appSlug={slug} />
        )}
      </section>

      <section className="border-t border-border bg-surface/50">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="text-xs font-mono text-kairos uppercase tracking-wider">
                / Como funciona
              </span>
              <p className="text-muted-foreground mt-2 max-w-md">
                Publique o que você oferece ou precisa. O engine de matching
                encontra as melhores correspondências automaticamente.
              </p>
            </div>
            <div className="flex gap-8">
              <div className="text-center">
                <span className="block text-2xl font-mono text-kairos font-bold">
                  01
                </span>
                <span className="text-xs text-muted-foreground">Publique</span>
              </div>
              <div className="text-center">
                <span className="block text-2xl font-mono text-kairos font-bold">
                  02
                </span>
                <span className="text-xs text-muted-foreground">Match</span>
              </div>
              <div className="text-center">
                <span className="block text-2xl font-mono text-kairos font-bold">
                  03
                </span>
                <span className="text-xs text-muted-foreground">Conecte</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function OffersList({ offers, appSlug }) {
  if (offers.length === 0) {
    return (
      <div className="border border-dashed border-border p-12 md:p-16 text-center">
        <div className="w-14 h-14 mx-auto mb-6 flex items-center justify-center border border-border">
          <TagIcon className="w-7 h-7 text-muted-foreground" />
        </div>
        <h3 className="text-xl font-semibold mb-2">Nenhuma oferta ainda</h3>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
          Seja o primeiro a oferecer algo neste mercado.
        </p>
        <Link
          href={`/mercados/${appSlug}/ofertas/nova`}
          className="inline-flex items-center gap-2 px-5 py-3 bg-kairos text-background font-medium hover:bg-kairos/90 transition-colors"
        >
          <PlusIcon className="w-4 h-4" />
          Criar oferta
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {offers.map((offer, i) => (
        <OfferCard key={offer.id} offer={offer} index={i} />
      ))}
    </div>
  );
}

function OfferCard({ offer, index }) {
  const title = offer.data?.title || offer.data?.name || "Oferta";
  const description = offer.data?.description;
  const price = offer.data?.price;

  return (
    <Link
      href={`/ofertas/${offer.id}`}
      className="group border border-border bg-background hover:border-kairos/50 transition-all slide-up"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-kairos" />
            <span className="text-xs font-mono text-muted-foreground uppercase">
              Oferta
            </span>
          </div>
          <StatusBadge status={offer.status} />
        </div>

        <h3 className="font-semibold text-lg group-hover:text-kairos transition-colors mb-2">
          {title}
        </h3>

        {description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
            {description}
          </p>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-border">
          {price ? (
            <span className="text-lg font-mono font-bold text-kairos">
              R${" "}
              {Number(price).toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
              })}
            </span>
          ) : (
            <span className="text-sm text-muted-foreground">A combinar</span>
          )}
          <span className="flex items-center gap-1 text-sm text-muted-foreground group-hover:text-kairos transition-colors">
            Ver
            <ArrowIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function DemandsList({ demands, appSlug }) {
  if (demands.length === 0) {
    return (
      <div className="border border-dashed border-border p-12 md:p-16 text-center">
        <div className="w-14 h-14 mx-auto mb-6 flex items-center justify-center border border-border">
          <SearchIcon className="w-7 h-7 text-muted-foreground" />
        </div>
        <h3 className="text-xl font-semibold mb-2">Nenhuma demanda ainda</h3>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
          Publique o que você está procurando neste mercado.
        </p>
        <Link
          href={`/mercados/${appSlug}/demandas/nova`}
          className="inline-flex items-center gap-2 px-5 py-3 bg-kairos text-background font-medium hover:bg-kairos/90 transition-colors"
        >
          <PlusIcon className="w-4 h-4" />
          Criar demanda
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {demands.map((demand, i) => (
        <DemandCard key={demand.id} demand={demand} index={i} />
      ))}
    </div>
  );
}

function DemandCard({ demand, index }) {
  const title = demand.data?.title || demand.data?.name || "Demanda";
  const description = demand.data?.description;
  const budget = demand.data?.budget;

  return (
    <Link
      href={`/demandas/${demand.id}`}
      className="group border border-border bg-background hover:border-terra/50 transition-all slide-up"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-terra" />
            <span className="text-xs font-mono text-muted-foreground uppercase">
              Demanda
            </span>
          </div>
          <StatusBadge status={demand.status} type="demand" />
        </div>

        <h3 className="font-semibold text-lg group-hover:text-terra transition-colors mb-2">
          {title}
        </h3>

        {description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
            {description}
          </p>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-border">
          {budget ? (
            <span className="text-sm text-muted-foreground">
              Orçamento:{" "}
              <span className="text-lg font-mono font-bold text-terra">
                R${" "}
                {Number(budget).toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                })}
              </span>
            </span>
          ) : (
            <span className="text-sm text-muted-foreground">
              Orçamento a definir
            </span>
          )}
          <span className="flex items-center gap-1 text-sm text-muted-foreground group-hover:text-terra transition-colors">
            Ver
            <ArrowIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function StatusBadge({ status, type = "offer" }) {
  const config = {
    active: {
      label: "Ativa",
      class: "bg-kairos/10 text-kairos border-kairos/30",
    },
    open: {
      label: "Aberta",
      class:
        type === "demand"
          ? "bg-terra/10 text-terra border-terra/30"
          : "bg-kairos/10 text-kairos border-kairos/30",
    },
    pending: {
      label: "Pendente",
      class: "bg-terra/10 text-terra border-terra/30",
    },
    closed: {
      label: "Fechada",
      class: "bg-muted text-muted-foreground border-border",
    },
    cancelled: {
      label: "Cancelada",
      class: "bg-signal/10 text-signal border-signal/30",
    },
  };

  const { label, class: className } = config[status] || {
    label: status,
    class: "bg-muted text-muted-foreground border-border",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-mono border ${className}`}
    >
      {label}
    </span>
  );
}

function TagIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </svg>
  );
}

function SearchIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function PlusIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function ArrowIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}

function ArrowLeftIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  );
}

function AlertIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  );
}
