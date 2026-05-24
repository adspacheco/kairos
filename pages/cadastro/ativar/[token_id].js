import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Button } from "components/ui/button";

export default function AtivarContaPage() {
  const router = useRouter();
  const { token_id } = router.query;

  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    if (!token_id) return;

    async function activateAccount() {
      try {
        const response = await fetch(`/api/v1/activations/${token_id}`, {
          method: "PATCH",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        });

        if (response.status === 200) {
          localStorage.removeItem("registrationEmail");
          router.push("/dashboard");
          return;
        }

        const responseBody = await response.json();
        setErrorMessage(responseBody.message || "Erro ao ativar conta.");
        setStatus("error");
      } catch {
        setErrorMessage("Não foi possível conectar ao servidor.");
        setStatus("error");
      }
    }

    activateAccount();
  }, [token_id, router]);

  if (status === "loading") {
    return (
      <div className="flex min-h-svh items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Ativando sua conta...</p>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex min-h-svh items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
            <XIcon className="h-8 w-8 text-destructive" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold">Falha na ativação</h1>
            <p className="text-muted-foreground">{errorMessage}</p>
          </div>

          <div className="flex flex-col gap-2">
            <Button variant="outline" asChild>
              <Link href="/cadastro">Tentar novo cadastro</Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link href="/">Voltar ao início</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <CheckIcon className="h-8 w-8 text-primary" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Conta ativada!</h1>
          <p className="text-muted-foreground">
            Sua conta foi ativada com sucesso. Agora você pode fazer login.
          </p>
        </div>

        <Button asChild className="w-full">
          <Link href="/login">Fazer login</Link>
        </Button>
      </div>
    </div>
  );
}

function CheckIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function XIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}
