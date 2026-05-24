import { useRouter } from "next/router";
import Link from "next/link";
import useSWR from "swr";
import { Button } from "components/ui/button";

async function fetchAPI(key) {
  const response = await fetch(key);
  if (response.status === 200) {
    return response.json();
  }
  throw new Error("Não encontrado");
}

export default function PerfilPage() {
  const router = useRouter();
  const { username } = router.query;

  const {
    data: user,
    isLoading,
    error,
  } = useSWR(username ? `/api/v1/users/${username}` : null, fetchAPI);

  const { data: currentUser } = useSWR("/api/v1/user", async (key) => {
    const res = await fetch(key);
    return res.status === 200 ? res.json() : null;
  });

  const { data: reviews } = useSWR(
    username ? `/api/v1/users/${username}/reviews` : null,
    fetchAPI,
  );

  if (isLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="flex min-h-svh items-center justify-center p-4">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">Usuário não encontrado</h1>
          <p className="text-muted-foreground">
            O usuário &quot;{username}&quot; não existe.
          </p>
          <Button asChild variant="outline">
            <Link href="/">Voltar ao início</Link>
          </Button>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser?.username === user.username;

  return (
    <div className="min-h-svh p-4">
      <div className="mx-auto max-w-2xl space-y-6">
        <Button asChild variant="ghost" size="sm">
          <Link href="/">&larr; Voltar</Link>
        </Button>

        <div className="rounded-lg border p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-bold">{user.username}</h1>
                <p className="text-sm text-muted-foreground">
                  Membro desde{" "}
                  {new Date(user.created_at).toLocaleDateString("pt-BR", {
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
            {isOwnProfile && (
              <Button asChild variant="outline" size="sm">
                <Link href="/conta">Editar perfil</Link>
              </Button>
            )}
          </div>

          {user.reputation_score !== null && (
            <div className="flex items-center gap-2 pt-2">
              <StarIcon className="h-5 w-5 text-yellow-500" />
              <span className="font-medium">
                {Number(user.reputation_score).toFixed(1)}
              </span>
              <span className="text-muted-foreground">
                ({user.reputation_count || 0} avaliações)
              </span>
            </div>
          )}
        </div>

        {reviews && reviews.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Avaliações recebidas</h2>
            <div className="space-y-3">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-lg border p-4 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <StarIcon
                          key={star}
                          className={`h-4 w-4 ${
                            star <= review.rating
                              ? "text-yellow-500"
                              : "text-muted"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {new Date(review.created_at).toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="text-sm">{review.comment}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {reviews && reviews.length === 0 && (
          <div className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">
            Nenhuma avaliação ainda
          </div>
        )}
      </div>
    </div>
  );
}

function StarIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}
