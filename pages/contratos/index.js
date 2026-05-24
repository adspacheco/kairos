import { useEffect } from "react";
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

export default function ContratosPage() {
  const router = useRouter();

  const { data: user, isLoading: userLoading } = useSWR(
    "/api/v1/user",
    fetchAPI,
  );

  const { data: contracts, isLoading: contractsLoading } = useSWR(
    user ? `/api/v1/contracts?user_id=${user.id}` : null,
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
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const activeContracts =
    contracts?.filter((c) => !["completed", "cancelled"].includes(c.status)) ||
    [];
  const completedContracts =
    contracts?.filter((c) => c.status === "completed") || [];
  const cancelledContracts =
    contracts?.filter((c) => c.status === "cancelled") || [];

  return (
    <div className="mx-auto max-w-3xl p-4 space-y-6">
      <div className="space-y-1">
        <Link
          href="/dashboard"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          &larr; Voltar ao dashboard
        </Link>
        <h1 className="text-2xl font-bold">Meus Contratos</h1>
      </div>

      {contractsLoading ? (
        <div className="flex justify-center py-8">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : contracts?.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="text-muted-foreground">
            Você ainda não tem nenhum contrato.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {activeContracts.length > 0 && (
            <Section title="Em andamento" contracts={activeContracts} />
          )}

          {completedContracts.length > 0 && (
            <Section title="Concluídos" contracts={completedContracts} />
          )}

          {cancelledContracts.length > 0 && (
            <Section title="Cancelados" contracts={cancelledContracts} />
          )}
        </div>
      )}
    </div>
  );
}

function Section({ title, contracts }) {
  return (
    <div className="space-y-3">
      <h2 className="font-semibold text-muted-foreground">{title}</h2>
      <div className="space-y-2">
        {contracts.map((contract) => (
          <Link
            key={contract.id}
            href={`/contratos/${contract.id}`}
            className="flex items-center justify-between p-4 rounded-lg border hover:border-primary transition-colors"
          >
            <div className="space-y-1">
              <p className="font-medium">#{contract.id.slice(0, 8)}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(contract.created_at).toLocaleDateString("pt-BR")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={contract.status} />
              <EscrowBadge status={contract.escrow_status} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const colors = {
    pending_funding: "bg-yellow-100 text-yellow-700",
    funded: "bg-green-100 text-green-700",
    in_progress: "bg-blue-100 text-blue-700",
    delivered: "bg-purple-100 text-purple-700",
    completed: "bg-emerald-100 text-emerald-700",
    disputed: "bg-red-100 text-red-700",
    cancelled: "bg-gray-100 text-gray-700",
  };

  const labels = {
    pending_funding: "Aguardando",
    funded: "Financiado",
    in_progress: "Em Andamento",
    delivered: "Entregue",
    completed: "Concluído",
    disputed: "Disputa",
    cancelled: "Cancelado",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${colors[status] || "bg-gray-100 text-gray-700"}`}
    >
      {labels[status] || status}
    </span>
  );
}

function EscrowBadge({ status }) {
  const colors = {
    pending: "bg-yellow-100 text-yellow-700",
    funded: "bg-green-100 text-green-700",
    released: "bg-emerald-100 text-emerald-700",
    refunded: "bg-gray-100 text-gray-700",
  };

  const labels = {
    pending: "Pendente",
    funded: "Depositado",
    released: "Liberado",
    refunded: "Reembolsado",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${colors[status] || "bg-gray-100 text-gray-700"}`}
    >
      {labels[status] || status}
    </span>
  );
}
