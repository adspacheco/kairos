import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import useSWR from "swr";

async function fetchAPI(key) {
  const response = await fetch(key);
  if (response.status === 200) {
    return response.json();
  }
  return null;
}

export default function DashboardPage() {
  const router = useRouter();
  const { data: user, isLoading: userLoading } = useSWR(
    "/api/v1/user",
    fetchAPI,
  );

  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/login");
    }
  }, [user, userLoading, router]);

  if (userLoading || !user) {
    return (
      <div className="flex h-[calc(100svh-3.5rem)] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-kairos border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-mono text-muted-foreground">
            Carregando...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100svh-3.5rem)] bg-background">
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0">
          <div className="absolute inset-0 grid-bg opacity-[0.03]" />
          <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-kairos/5 blur-[120px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="slide-up">
              <span className="text-xs font-mono text-kairos uppercase tracking-wider">
                / Dashboard
              </span>
              <h1 className="text-3xl md:text-4xl font-semibold mt-2">
                Olá,{" "}
                <span className="font-serif italic text-kairos">
                  {user.username}
                </span>
              </h1>
              <p className="text-muted-foreground mt-2">
                Gerencie suas ofertas, demandas e contratos.
              </p>
            </div>

            <div className="flex items-center gap-3 slide-up delay-1">
              <Link
                href="/mercados"
                className="inline-flex items-center gap-2 px-4 py-2 border border-border text-sm hover:border-kairos/50 transition-colors"
              >
                <GridIcon className="w-4 h-4" />
                Explorar mercados
              </Link>
              <Link
                href={`/perfil/${user.username}`}
                className="inline-flex items-center gap-2 px-4 py-2 bg-kairos text-background text-sm font-medium hover:bg-kairos/90 transition-colors"
              >
                <UserIcon className="w-4 h-4" />
                Meu perfil
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <QuickActions />

        <StatsSection userId={user.id} />

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <MarketsSection userId={user.id} />
          </div>

          <div>
            <ContractsSection userId={user.id} />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatsSection({ userId }) {
  const { data: offers } = useSWR(`/api/v1/offers?user_id=${userId}`, fetchAPI);
  const { data: demands } = useSWR(
    `/api/v1/demands?user_id=${userId}`,
    fetchAPI,
  );
  const { data: contracts } = useSWR(
    `/api/v1/contracts?user_id=${userId}`,
    fetchAPI,
  );

  const activeOffers = offers?.filter((o) => o.status === "active").length || 0;
  const openDemands = demands?.filter((d) => d.status === "open").length || 0;
  const activeContracts =
    contracts?.filter((c) => !["completed", "cancelled"].includes(c.status))
      .length || 0;
  const completedContracts =
    contracts?.filter((c) => c.status === "completed").length || 0;

  const stats = [
    {
      label: "Ofertas ativas",
      value: activeOffers,
      total: offers?.length || 0,
      icon: <TagIcon />,
      color: "kairos",
      href: null,
    },
    {
      label: "Demandas abertas",
      value: openDemands,
      total: demands?.length || 0,
      icon: <SearchIcon />,
      color: "kairos",
      href: null,
    },
    {
      label: "Contratos ativos",
      value: activeContracts,
      total: contracts?.length || 0,
      icon: <FileIcon />,
      color: "kairos",
      href: "/contratos",
    },
    {
      label: "Concluídos",
      value: completedContracts,
      total: contracts?.length || 0,
      icon: <CheckIcon />,
      color: "kairos",
      href: "/contratos",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-border">
      {stats.map((stat, i) => {
        const Card = stat.href ? Link : "div";
        return (
          <Card
            key={stat.label}
            href={stat.href || undefined}
            className={`group bg-background p-5 slide-up ${stat.href ? "hover:bg-surface transition-colors" : ""}`}
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 flex items-center justify-center border border-border group-hover:border-kairos/50 transition-colors">
                <span className="text-kairos">{stat.icon}</span>
              </div>
              {stat.total > 0 && (
                <span className="text-xs font-mono text-muted-foreground">
                  {stat.value}/{stat.total}
                </span>
              )}
            </div>
            <span className="block text-3xl font-mono font-bold text-kairos">
              {stat.value}
            </span>
            <span className="block text-xs font-mono text-muted-foreground mt-1 uppercase tracking-wider">
              {stat.label}
            </span>
          </Card>
        );
      })}
    </div>
  );
}

function MarketsSection({ userId }) {
  const { data: offers, isLoading: offersLoading } = useSWR(
    `/api/v1/offers?user_id=${userId}`,
    fetchAPI,
  );
  const { data: demands, isLoading: demandsLoading } = useSWR(
    `/api/v1/demands?user_id=${userId}`,
    fetchAPI,
  );
  const { data: apps } = useSWR("/api/v1/apps", fetchAPI);

  const isLoading = offersLoading || demandsLoading;

  // Agrupa por app_id
  const appIds = new Set([
    ...(offers || []).map((o) => o.app_id),
    ...(demands || []).map((d) => d.app_id),
  ]);

  const appsMap = (apps || []).reduce((acc, app) => {
    acc[app.id] = app;
    return acc;
  }, {});

  const markets = Array.from(appIds)
    .map((appId) => ({
      app: appsMap[appId],
      offers: (offers || []).filter((o) => o.app_id === appId),
      demands: (demands || []).filter((d) => d.app_id === appId),
    }))
    .filter((m) => m.app);

  return (
    <div className="border border-border">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div>
          <span className="text-xs font-mono text-kairos uppercase tracking-wider">
            / Seus mercados
          </span>
          <h2 className="font-semibold mt-1">Participação ativa</h2>
        </div>
        <Link
          href="/mercados"
          className="text-xs text-muted-foreground hover:text-kairos transition-colors link-underline"
        >
          Ver todos
        </Link>
      </div>

      <div className="p-4">
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="border border-border p-4">
                <div className="h-5 w-32 shimmer mb-3" />
                <div className="h-4 w-24 shimmer" />
              </div>
            ))}
          </div>
        ) : markets.length === 0 ? (
          <div className="border border-dashed border-border p-8 text-center">
            <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center border border-border">
              <GridIcon className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground mb-4">
              Você ainda não participa de nenhum mercado
            </p>
            <Link
              href="/mercados"
              className="inline-flex items-center gap-2 px-4 py-2 bg-kairos text-background text-sm font-medium hover:bg-kairos/90 transition-colors"
            >
              Explorar mercados
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {markets.map(({ app, offers: appOffers, demands: appDemands }) => {
              const activeOffers = appOffers.filter(
                (o) => o.status === "active",
              ).length;
              const openDemands = appDemands.filter(
                (d) => d.status === "open",
              ).length;

              return (
                <Link
                  key={app.id}
                  href={`/mercados/${app.slug}`}
                  className="group border border-border p-4 hover:border-kairos/50 transition-all"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold group-hover:text-kairos transition-colors">
                        {app.name}
                      </h3>
                      <span className="text-xs font-mono text-muted-foreground">
                        /{app.slug}
                      </span>
                    </div>
                    <ArrowIcon className="w-4 h-4 text-muted-foreground group-hover:text-kairos group-hover:translate-x-1 transition-all" />
                  </div>

                  <div className="flex gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-kairos" />
                      <span className="text-muted-foreground">
                        <span className="text-foreground font-medium">
                          {activeOffers}
                        </span>{" "}
                        ofertas
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-terra" />
                      <span className="text-muted-foreground">
                        <span className="text-foreground font-medium">
                          {openDemands}
                        </span>{" "}
                        demandas
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function ContractsSection({ userId }) {
  const { data: contracts, isLoading } = useSWR(
    `/api/v1/contracts?user_id=${userId}`,
    fetchAPI,
  );

  const activeContracts =
    contracts?.filter((c) => !["completed", "cancelled"].includes(c.status)) ||
    [];

  return (
    <div className="border border-border h-full">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div>
          <span className="text-xs font-mono text-kairos uppercase tracking-wider">
            / Contratos
          </span>
          <h2 className="font-semibold mt-1">Em andamento</h2>
        </div>
        <Link
          href="/contratos"
          className="text-xs text-muted-foreground hover:text-kairos transition-colors link-underline"
        >
          Ver todos
        </Link>
      </div>

      <div className="p-4">
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between py-2">
                <div className="h-4 w-24 shimmer" />
                <div className="h-5 w-16 shimmer" />
              </div>
            ))}
          </div>
        ) : activeContracts.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-10 h-10 mx-auto mb-3 flex items-center justify-center border border-border">
              <FileIcon className="w-5 h-5 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              Nenhum contrato ativo
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {activeContracts.slice(0, 5).map((contract) => (
              <Link
                key={contract.id}
                href={`/contratos/${contract.id}`}
                className="group flex items-center justify-between p-3 bg-surface hover:bg-surface-raised transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 flex items-center justify-center bg-background border border-border text-xs font-mono text-muted-foreground">
                    {contract.id.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="text-sm font-mono text-muted-foreground group-hover:text-foreground transition-colors">
                    #{contract.id.slice(0, 8)}
                  </span>
                </div>
                <StatusBadge status={contract.status} />
              </Link>
            ))}

            {activeContracts.length > 5 && (
              <Link
                href="/contratos"
                className="block text-center text-sm text-muted-foreground hover:text-kairos transition-colors py-2"
              >
                +{activeContracts.length - 5} mais
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function QuickActions() {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(null); // 'offer' ou 'demand'
  const { data: apps, isLoading: appsLoading } = useSWR(
    "/api/v1/apps",
    fetchAPI,
  );

  function openModal(type) {
    setModalType(type);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setModalType(null);
  }

  return (
    <>
      <div>
        <span className="text-xs font-mono text-kairos uppercase tracking-wider">
          / Ações rápidas
        </span>

        <div className="grid md:grid-cols-3 gap-4 mt-4">
          <button
            onClick={() => openModal("offer")}
            className="group flex items-start gap-4 p-4 border border-border hover:border-kairos/50 transition-all text-left"
          >
            <div className="w-10 h-10 flex items-center justify-center border border-border group-hover:border-kairos/50 group-hover:text-kairos transition-colors">
              <PlusIcon />
            </div>
            <div className="flex-1">
              <h3 className="font-medium group-hover:text-kairos transition-colors">
                Criar oferta
              </h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                Publique algo que você oferece
              </p>
            </div>
            <ArrowIcon className="w-4 h-4 text-muted-foreground group-hover:text-kairos group-hover:translate-x-1 transition-all mt-1" />
          </button>

          <button
            onClick={() => openModal("demand")}
            className="group flex items-start gap-4 p-4 border border-border hover:border-kairos/50 transition-all text-left"
          >
            <div className="w-10 h-10 flex items-center justify-center border border-border group-hover:border-kairos/50 group-hover:text-kairos transition-colors">
              <SearchIcon />
            </div>
            <div className="flex-1">
              <h3 className="font-medium group-hover:text-kairos transition-colors">
                Criar demanda
              </h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                Publique algo que você precisa
              </p>
            </div>
            <ArrowIcon className="w-4 h-4 text-muted-foreground group-hover:text-kairos group-hover:translate-x-1 transition-all mt-1" />
          </button>

          <Link
            href="/contratos"
            className="group flex items-start gap-4 p-4 border border-border hover:border-kairos/50 transition-all"
          >
            <div className="w-10 h-10 flex items-center justify-center border border-border group-hover:border-kairos/50 group-hover:text-kairos transition-colors">
              <FileIcon />
            </div>
            <div className="flex-1">
              <h3 className="font-medium group-hover:text-kairos transition-colors">
                Ver contratos
              </h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                Gerencie suas transações
              </p>
            </div>
            <ArrowIcon className="w-4 h-4 text-muted-foreground group-hover:text-kairos group-hover:translate-x-1 transition-all mt-1" />
          </Link>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={closeModal}
          />
          <div className="relative w-full max-w-md mx-4 bg-background border border-border shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div>
                <span className="text-xs font-mono text-kairos uppercase tracking-wider">
                  / Selecionar mercado
                </span>
                <h2 className="font-semibold mt-1">
                  {modalType === "offer"
                    ? "Onde você quer ofertar?"
                    : "Onde você está buscando?"}
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 max-h-80 overflow-y-auto">
              {appsLoading ? (
                <div className="space-y-2">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-14 shimmer" />
                  ))}
                </div>
              ) : apps?.length > 0 ? (
                <div className="space-y-2">
                  {apps.map((app) => (
                    <Link
                      key={app.id}
                      href={`/mercados/${app.slug}/${modalType === "offer" ? "ofertas" : "demandas"}/nova`}
                      className="group flex items-center gap-3 p-3 border border-border hover:border-kairos/50 hover:bg-surface transition-all"
                      onClick={closeModal}
                    >
                      <div className="w-10 h-10 flex items-center justify-center bg-surface border border-border group-hover:border-kairos/50 transition-colors">
                        <GridIcon className="w-5 h-5 text-muted-foreground group-hover:text-kairos transition-colors" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate group-hover:text-kairos transition-colors">
                          {app.name}
                        </h3>
                        <span className="text-xs font-mono text-muted-foreground">
                          /{app.slug}
                        </span>
                      </div>
                      <ArrowIcon className="w-4 h-4 text-muted-foreground group-hover:text-kairos group-hover:translate-x-1 transition-all" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center border border-border">
                    <GridIcon className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground">
                    Nenhum mercado disponível
                  </p>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-border">
              <Link
                href="/mercados/novo"
                className="flex items-center justify-center gap-2 w-full p-3 border border-dashed border-border text-sm text-muted-foreground hover:text-kairos hover:border-kairos/50 transition-colors"
                onClick={closeModal}
              >
                <PlusIcon />
                Criar novo mercado
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function StatusBadge({ status }) {
  const config = {
    pending_funding: {
      label: "Aguardando",
      class: "bg-terra/10 text-terra border-terra/30",
    },
    funded: {
      label: "Financiado",
      class: "bg-kairos/10 text-kairos border-kairos/30",
    },
    in_progress: {
      label: "Em andamento",
      class: "bg-kairos/10 text-kairos border-kairos/30",
    },
    delivered: {
      label: "Entregue",
      class: "bg-kairos/10 text-kairos border-kairos/30",
    },
    completed: {
      label: "Concluído",
      class: "bg-muted text-muted-foreground border-border",
    },
    cancelled: {
      label: "Cancelado",
      class: "bg-signal/10 text-signal border-signal/30",
    },
    disputed: {
      label: "Disputado",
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

function TagIcon() {
  return (
    <svg
      className="w-5 h-5"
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

function SearchIcon() {
  return (
    <svg
      className="w-5 h-5"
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

function FileIcon() {
  return (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function GridIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  );
}

function UserIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      className="w-5 h-5"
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

function XIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}
