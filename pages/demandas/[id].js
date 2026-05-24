import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import useSWR from "swr";
import { Button } from "components/ui/button";

async function fetchAPI(key) {
  const response = await fetch(key);
  if (response.status === 200) {
    return response.json();
  }
  return null;
}

export default function DemandaPage() {
  const router = useRouter();
  const { id } = router.query;

  const { data: user } = useSWR("/api/v1/user", fetchAPI);

  const {
    data: demand,
    isLoading,
    error,
  } = useSWR(id ? `/api/v1/demands/${id}` : null, async (key) => {
    const res = await fetch(key);
    if (res.status === 200) return res.json();
    throw new Error("Não encontrado");
  });

  const { data: app } = useSWR(
    demand?.app_id ? `/api/v1/apps/${demand.app_id}` : null,
    fetchAPI,
  );

  const { data: myOffers } = useSWR(
    user && demand?.app_id
      ? `/api/v1/offers?user_id=${user.id}&app_id=${demand.app_id}`
      : null,
    fetchAPI,
  );

  if (isLoading) {
    return (
      <div className="flex h-[calc(100svh-3.5rem)] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error || !demand) {
    return (
      <div className="flex h-[calc(100svh-3.5rem)] items-center justify-center p-4">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">Demanda não encontrada</h1>
          <p className="text-muted-foreground">
            Essa demanda não existe ou foi removida.
          </p>
          <Button asChild variant="outline">
            <Link href="/">Voltar ao início</Link>
          </Button>
        </div>
      </div>
    );
  }

  const data = demand.data || {};
  const isOwner = user?.id === demand.user_id;
  const activeOffers =
    myOffers?.filter(
      (o) => o.status === "active" && o.user_id !== demand.user_id,
    ) || [];

  return (
    <div className="mx-auto max-w-2xl p-4 space-y-6">
      <div className="space-y-1">
        <Link
          href={app ? `/mercados/${app.slug}` : "/"}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          &larr; Voltar para {app?.name || "mercados"}
        </Link>
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-2xl font-bold">
            {data.title || data.name || "Demanda"}
          </h1>
          <StatusBadge status={demand.status} />
        </div>
      </div>

      <div className="rounded-lg border p-6 space-y-4">
        {Object.entries(data).map(([key, value]) => (
          <div key={key} className="space-y-1">
            <dt className="text-sm font-medium text-muted-foreground capitalize">
              {key.replace(/_/g, " ")}
            </dt>
            <dd className="text-sm">{String(value)}</dd>
          </div>
        ))}

        {Object.keys(data).length === 0 && (
          <p className="text-muted-foreground">Nenhum detalhe disponível.</p>
        )}
      </div>

      {user && !isOwner && demand.status === "open" && (
        <MatchSection demandId={id} myOffers={activeOffers} app={app} />
      )}

      {isOwner && <ReceivedProposals demandId={id} />}

      <div className="text-xs text-muted-foreground">
        Criado em {new Date(demand.created_at).toLocaleDateString("pt-BR")}
      </div>
    </div>
  );
}

function MatchSection({ demandId, myOffers, app }) {
  const [selectedOffer, setSelectedOffer] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const { data: compatibleOffers } = useSWR(
    demandId ? `/api/v1/demands/${demandId}/matches` : null,
    fetchAPI,
  );

  const scoreMap = {};
  if (compatibleOffers) {
    for (const item of compatibleOffers) {
      scoreMap[item.offer.id] = item.score;
    }
  }

  const offersWithScores = myOffers.map((offer) => ({
    ...offer,
    score: scoreMap[offer.id] || 0,
  }));

  const selectedOfferData = offersWithScores.find(
    (o) => o.id === selectedOffer,
  );

  async function handlePropose(e) {
    e.preventDefault();
    if (!selectedOffer) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/v1/demands/${demandId}/matches`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          offer_id: selectedOffer,
          message,
        }),
      });

      if (response.status === 201) {
        setSuccess(true);
      } else {
        const data = await response.json();
        setError(data.message || "Erro ao propor match");
      }
    } catch {
      setError("Erro de conexão");
    } finally {
      setIsLoading(false);
    }
  }

  if (success) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-6 text-center space-y-2">
        <p className="font-medium text-green-800">Proposta enviada!</p>
        <p className="text-sm text-green-700">
          Aguarde o dono da demanda aceitar sua proposta.
        </p>
      </div>
    );
  }

  if (myOffers.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-center space-y-3">
        <p className="text-muted-foreground">
          Para propor um match, você precisa ter uma oferta neste mercado.
        </p>
        {app && (
          <Button asChild variant="outline" size="sm">
            <Link href={`/mercados/${app.slug}/ofertas/nova`}>
              Criar oferta
            </Link>
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-lg border p-6 space-y-4">
      <h2 className="font-semibold">Propor Match</h2>
      <p className="text-sm text-muted-foreground">
        Selecione uma de suas ofertas para conectar com esta demanda.
      </p>

      <form onSubmit={handlePropose} className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Sua oferta</label>
          <select
            value={selectedOffer}
            onChange={(e) => setSelectedOffer(e.target.value)}
            className="w-full h-10 px-3 rounded-md border bg-background text-sm"
            required
          >
            <option value="">Selecione...</option>
            {offersWithScores.map((offer) => (
              <option key={offer.id} value={offer.id}>
                {offer.data?.title || offer.data?.name || "Oferta"}
                {offer.score > 0 && ` (Score: ${offer.score})`}
              </option>
            ))}
          </select>
        </div>

        {selectedOfferData && <ScorePreview score={selectedOfferData.score} />}

        <div className="space-y-2">
          <label className="text-sm font-medium">
            Mensagem <span className="text-muted-foreground">(opcional)</span>
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Olá, posso ajudar..."
            rows={2}
            className="w-full px-3 py-2 rounded-md border bg-background text-sm resize-none"
          />
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <Button type="submit" disabled={isLoading || !selectedOffer}>
          {isLoading ? "Enviando..." : "Enviar proposta"}
        </Button>
      </form>
    </div>
  );
}

function ScorePreview({ score }) {
  const getScoreColor = (s) => {
    if (s >= 15) return "text-green-600 bg-green-50 border-green-200";
    if (s >= 10) return "text-blue-600 bg-blue-50 border-blue-200";
    if (s >= 5) return "text-yellow-600 bg-yellow-50 border-yellow-200";
    return "text-gray-600 bg-gray-50 border-gray-200";
  };

  const getScoreLabel = (s) => {
    if (s >= 15) return "Excelente compatibilidade";
    if (s >= 10) return "Boa compatibilidade";
    if (s >= 5) return "Compatibilidade razoável";
    if (s > 0) return "Baixa compatibilidade";
    return "Sem dados de compatibilidade";
  };

  return (
    <div className={`rounded-lg border p-4 ${getScoreColor(score)}`}>
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium">Score de Compatibilidade</p>
          <p className="text-xs opacity-80">{getScoreLabel(score)}</p>
        </div>
        <div className="text-3xl font-bold">{score}</div>
      </div>
      <div className="mt-3 h-2 w-full rounded-full bg-white/50 overflow-hidden">
        <div
          className="h-full rounded-full bg-current transition-all duration-300"
          style={{ width: `${Math.min((score / 20) * 100, 100)}%` }}
        />
      </div>
    </div>
  );
}

function ReceivedProposals({ demandId }) {
  const router = useRouter();
  const { data: matches, mutate } = useSWR(
    `/api/v1/matches?demand_id=${demandId}&status=pending`,
    fetchAPI,
  );

  async function handleAction(matchId, status) {
    await fetch(`/api/v1/matches/${matchId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    if (status === "accepted") {
      // Criar contrato e redirecionar
      const contractRes = await fetch("/api/v1/contracts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ match_id: matchId }),
      });

      if (contractRes.status === 201) {
        const contract = await contractRes.json();
        router.push(`/contratos/${contract.id}`);
        return;
      }
    }

    mutate();
  }

  if (!matches || matches.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border p-6 space-y-4">
      <h2 className="font-semibold">Propostas Recebidas</h2>
      <div className="space-y-3">
        {matches.map((match) => (
          <div key={match.id} className="p-4 rounded-md bg-muted/50 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 flex-1">
                <p className="text-sm font-medium">
                  Proposta #{match.id.slice(0, 8)}
                </p>
                {match.message && (
                  <p className="text-xs text-muted-foreground">
                    {match.message}
                  </p>
                )}
              </div>
              <ScoreBadge score={match.score} />
            </div>
            <div className="flex gap-2 pt-2 border-t">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleAction(match.id, "rejected")}
              >
                Recusar
              </Button>
              <Button
                size="sm"
                onClick={() => handleAction(match.id, "accepted")}
              >
                Aceitar
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ScoreBadge({ score }) {
  const getScoreStyle = (s) => {
    if (s >= 15) return "bg-green-100 text-green-700 border-green-200";
    if (s >= 10) return "bg-blue-100 text-blue-700 border-blue-200";
    if (s >= 5) return "bg-yellow-100 text-yellow-700 border-yellow-200";
    return "bg-gray-100 text-gray-700 border-gray-200";
  };

  const getScoreLabel = (s) => {
    if (s >= 15) return "Excelente";
    if (s >= 10) return "Bom";
    if (s >= 5) return "Razoável";
    return "Baixo";
  };

  return (
    <div
      className={`flex flex-col items-center rounded-lg border px-3 py-2 ${getScoreStyle(score)}`}
    >
      <span className="text-2xl font-bold leading-none">{score}</span>
      <span className="text-[10px] font-medium uppercase tracking-wide mt-1">
        {getScoreLabel(score)}
      </span>
    </div>
  );
}

function StatusBadge({ status }) {
  const colors = {
    active: "bg-green-100 text-green-700",
    open: "bg-blue-100 text-blue-700",
    draft: "bg-gray-100 text-gray-700",
    matched: "bg-purple-100 text-purple-700",
    completed: "bg-emerald-100 text-emerald-700",
    cancelled: "bg-red-100 text-red-700",
  };

  const labels = {
    active: "Ativa",
    open: "Aberta",
    draft: "Rascunho",
    matched: "Match",
    completed: "Concluída",
    cancelled: "Cancelada",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status] || "bg-gray-100 text-gray-700"}`}
    >
      {labels[status] || status}
    </span>
  );
}
