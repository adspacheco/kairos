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

export default function ContratoPage() {
  const router = useRouter();
  const { id } = router.query;

  const { data: user } = useSWR("/api/v1/user", fetchAPI);

  const {
    data: contract,
    isLoading,
    error,
    mutate,
  } = useSWR(id ? `/api/v1/contracts/${id}` : null, async (key) => {
    const res = await fetch(key);
    if (res.status === 200) return res.json();
    throw new Error("Não encontrado");
  });

  if (isLoading) {
    return (
      <div className="flex h-[calc(100svh-3.5rem)] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="flex h-[calc(100svh-3.5rem)] items-center justify-center p-4">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">Contrato não encontrado</h1>
          <Button asChild variant="outline">
            <Link href="/dashboard">Voltar ao dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  const isOfferUser = user?.id === contract.offer_user_id;
  const isDemandUser = user?.id === contract.demand_user_id;
  const isParticipant = isOfferUser || isDemandUser;

  async function handleAction(action) {
    const response = await fetch(`/api/v1/contracts/${id}/${action}`, {
      method: "POST",
    });

    if (response.ok) {
      mutate();
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-4 space-y-6">
      <div className="space-y-1">
        <Link
          href="/dashboard"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          &larr; Voltar ao dashboard
        </Link>
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-2xl font-bold">
            Contrato #{contract.id.slice(0, 8)}
          </h1>
          <StatusBadge status={contract.status} />
        </div>
      </div>

      <StatusTimeline status={contract.status} />

      <div className="rounded-lg border p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Escrow</p>
            <p className="font-medium">
              <EscrowBadge status={contract.escrow_status} />
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Criado em</p>
            <p className="font-medium">
              {new Date(contract.created_at).toLocaleDateString("pt-BR")}
            </p>
          </div>
        </div>

        {contract.terms && Object.keys(contract.terms).length > 0 && (
          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground mb-2">Termos</p>
            <div className="space-y-1">
              {Object.entries(contract.terms).map(([key, value]) => (
                <p key={key} className="text-sm">
                  <span className="capitalize">{key.replace(/_/g, " ")}:</span>{" "}
                  {String(value)}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>

      {isParticipant && (
        <ContractActions
          contract={contract}
          isOfferUser={isOfferUser}
          isDemandUser={isDemandUser}
          onAction={handleAction}
        />
      )}

      {contract.status === "completed" && isParticipant && (
        <ReviewSection contractId={id} userId={user?.id} />
      )}
    </div>
  );
}

function ContractActions({ contract, isOfferUser, isDemandUser, onAction }) {
  const { status } = contract;

  // Quem oferece (prestador) pode: iniciar trabalho, entregar
  // Quem demanda (cliente) pode: financiar, aprovar entrega

  return (
    <div className="rounded-lg border p-6 space-y-4">
      <h2 className="font-semibold">Ações</h2>

      {status === "pending_funding" && isDemandUser && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Financie o escrow para iniciar o contrato.
          </p>
          <Button onClick={() => onAction("fund")}>Financiar Escrow</Button>
        </div>
      )}

      {status === "pending_funding" && isOfferUser && (
        <p className="text-sm text-muted-foreground">
          Aguardando o cliente financiar o escrow...
        </p>
      )}

      {status === "funded" && isOfferUser && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Inicie o trabalho quando estiver pronto.
          </p>
          <Button onClick={() => onAction("start")}>Iniciar Trabalho</Button>
        </div>
      )}

      {status === "funded" && isDemandUser && (
        <p className="text-sm text-muted-foreground">
          Aguardando o prestador iniciar o trabalho...
        </p>
      )}

      {status === "in_progress" && isOfferUser && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Marque como entregue quando finalizar.
          </p>
          <Button onClick={() => onAction("deliver")}>Marcar Entregue</Button>
        </div>
      )}

      {status === "in_progress" && isDemandUser && (
        <p className="text-sm text-muted-foreground">
          O prestador está trabalhando...
        </p>
      )}

      {status === "delivered" && isDemandUser && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Revise a entrega e aprove para liberar o pagamento.
          </p>
          <div className="flex gap-2">
            <Button onClick={() => onAction("complete")}>
              Aprovar e Pagar
            </Button>
            <Button variant="outline" onClick={() => onAction("dispute")}>
              Abrir Disputa
            </Button>
          </div>
        </div>
      )}

      {status === "delivered" && isOfferUser && (
        <p className="text-sm text-muted-foreground">
          Aguardando aprovação do cliente...
        </p>
      )}

      {status === "completed" && (
        <div className="text-center py-4">
          <p className="text-green-600 font-medium">Contrato finalizado!</p>
          <p className="text-sm text-muted-foreground">
            Pagamento liberado para o prestador.
          </p>
        </div>
      )}

      {status === "disputed" && (
        <div className="text-center py-4">
          <p className="text-red-600 font-medium">Contrato em disputa</p>
          <p className="text-sm text-muted-foreground">
            Um mediador irá analisar o caso.
          </p>
        </div>
      )}

      {status === "cancelled" && (
        <div className="text-center py-4">
          <p className="text-muted-foreground">Contrato cancelado</p>
        </div>
      )}
    </div>
  );
}

function StatusTimeline({ status }) {
  const steps = [
    { key: "pending_funding", label: "Aguardando" },
    { key: "funded", label: "Financiado" },
    { key: "in_progress", label: "Em andamento" },
    { key: "delivered", label: "Entregue" },
    { key: "completed", label: "Concluído" },
  ];

  const currentIndex = steps.findIndex((s) => s.key === status);
  const isTerminal = ["disputed", "cancelled"].includes(status);

  if (isTerminal) {
    return (
      <div className="flex justify-center">
        <StatusBadge status={status} />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between">
      {steps.map((step, index) => (
        <div key={step.key} className="flex items-center">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium ${
              index <= currentIndex
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {index + 1}
          </div>
          {index < steps.length - 1 && (
            <div
              className={`h-0.5 w-8 sm:w-16 ${
                index < currentIndex ? "bg-primary" : "bg-muted"
              }`}
            />
          )}
        </div>
      ))}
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
    pending_funding: "Aguardando Funding",
    funded: "Financiado",
    in_progress: "Em Andamento",
    delivered: "Entregue",
    completed: "Concluído",
    disputed: "Em Disputa",
    cancelled: "Cancelado",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status] || "bg-gray-100 text-gray-700"}`}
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
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status] || "bg-gray-100 text-gray-700"}`}
    >
      {labels[status] || status}
    </span>
  );
}

function ReviewSection({ contractId, userId }) {
  const {
    data: reviews,
    isLoading,
    mutate,
  } = useSWR(`/api/v1/contracts/${contractId}/reviews`, fetchAPI);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const myReview = reviews?.find((r) => r.reviewer_id === userId);
  const otherReviews = reviews?.filter((r) => r.reviewer_id !== userId) || [];

  async function handleSubmit(e) {
    e.preventDefault();
    if (rating === 0) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/v1/contracts/${contractId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });

      if (response.ok) {
        mutate();
        setRating(0);
        setComment("");
      } else {
        const data = await response.json();
        setError(data.message || "Erro ao enviar avaliação");
      }
    } catch {
      setError("Erro de conexão");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="rounded-lg border p-6 space-y-4">
      <h2 className="font-semibold">Avaliações</h2>

      {isLoading ? (
        <div className="flex justify-center py-4">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : (
        <>
          {reviews?.length > 0 && (
            <div className="space-y-3">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="p-3 rounded-md bg-muted/50 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      {review.reviewer_username}
                      {review.reviewer_id === userId && " (você)"}
                    </span>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <StarIcon
                          key={star}
                          filled={star <= review.rating}
                          className="h-4 w-4"
                        />
                      ))}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="text-sm text-muted-foreground">
                      {review.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {!myReview && (
            <form onSubmit={handleSubmit} className="space-y-3 pt-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Sua avaliação</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <StarIcon filled={star <= rating} className="h-6 w-6" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Comentário{" "}
                  <span className="text-muted-foreground">(opcional)</span>
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Como foi sua experiência?"
                  rows={2}
                  className="w-full px-3 py-2 rounded-md border bg-background text-sm resize-none"
                />
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <Button type="submit" disabled={isSubmitting || rating === 0}>
                {isSubmitting ? "Enviando..." : "Enviar avaliação"}
              </Button>
            </form>
          )}

          {myReview && otherReviews.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Aguardando avaliação da outra parte...
            </p>
          )}
        </>
      )}
    </div>
  );
}

function StarIcon({ filled, className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      className={`${className} ${filled ? "text-yellow-500" : "text-muted-foreground"}`}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
      />
    </svg>
  );
}
