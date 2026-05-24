import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import useSWR, { mutate } from "swr";
import { Button } from "components/ui/button";

async function fetchAPI(key) {
  const response = await fetch(key);
  if (response.status === 200) {
    return response.json();
  }
  return null;
}

export default function LoginPage() {
  const router = useRouter();
  const { data: user, isLoading } = useSWR("/api/v1/user", fetchAPI);

  useEffect(() => {
    if (user) {
      router.push("/");
    }
  }, [user, router]);

  if (isLoading || user) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-svh items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Entrar</h1>
          <p className="text-muted-foreground mt-2">
            Acesse sua conta no Kairos
          </p>
        </div>

        <LoginForm />
      </div>
    </div>
  );
}

function LoginForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState(null);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setGlobalError(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsLoading(true);
    setGlobalError(null);

    try {
      const response = await fetch("/api/v1/sessions", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const responseBody = await response.json();

      if (response.status === 201) {
        await mutate("/api/v1/user");
        router.push("/");
        return;
      }

      setGlobalError(responseBody.message || "Email ou senha inválidos.");
      setIsLoading(false);
    } catch {
      setGlobalError(
        "Não foi possível conectar ao servidor. Verifique sua conexão.",
      );
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <InputField
        label="Email"
        name="email"
        type="email"
        placeholder="voce@exemplo.com"
        value={formData.email}
        onChange={handleChange}
        autoComplete="username"
      />

      <InputField
        label="Senha"
        name="password"
        type="password"
        placeholder="********"
        value={formData.password}
        onChange={handleChange}
        autoComplete="current-password"
      />

      {globalError && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {globalError}
        </div>
      )}

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "Entrando..." : "Entrar"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Não tem uma conta?{" "}
        <Link href="/cadastro" className="text-primary underline">
          Cadastre-se
        </Link>
      </p>
    </form>
  );
}

function InputField({
  label,
  name,
  type,
  placeholder,
  value,
  onChange,
  autoComplete,
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
      />
    </div>
  );
}
