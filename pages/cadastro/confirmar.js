import Link from "next/link";
import { Button } from "components/ui/button";

export default function ConfirmarCadastroPage() {
  const email =
    typeof window !== "undefined"
      ? localStorage.getItem("registrationEmail") || ""
      : "";

  return (
    <div className="flex min-h-svh items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <MailIcon className="h-8 w-8 text-primary" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Verifique seu email</h1>
          <p className="text-muted-foreground">
            Enviamos um link de ativação para{" "}
            {email ? (
              <span className="font-medium text-foreground">{email}</span>
            ) : (
              "seu email"
            )}
            .
          </p>
        </div>

        <div className="rounded-md bg-muted p-4 text-sm text-muted-foreground">
          <p>
            Clique no link enviado para ativar sua conta. Se não encontrar o
            email, verifique sua pasta de spam.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <Button variant="outline" asChild>
            <Link href="/login">Ir para login</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/">Voltar ao início</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function MailIcon({ className }) {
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
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}
