import { useState, useEffect } from "react";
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

export default function CadastroPage() {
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
          <h1 className="text-2xl font-bold">Criar conta</h1>
          <p className="text-muted-foreground mt-2">
            Preencha os dados abaixo para se cadastrar
          </p>
        </div>

        <CadastroForm />
      </div>
    </div>
  );
}

function CadastroForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: null }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsLoading(true);
    setGlobalError(null);
    setFieldErrors({});

    try {
      const response = await fetch("/api/v1/users", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const responseBody = await response.json();

      if (response.status === 201) {
        localStorage.setItem("registrationEmail", formData.email);
        router.push("/cadastro/confirmar");
        return;
      }

      if (response.status === 400) {
        const key = ["username", "email", "password"].includes(responseBody.key)
          ? responseBody.key
          : null;

        if (key) {
          setFieldErrors({ [key]: responseBody.message });
        } else {
          setGlobalError(responseBody.message);
        }
        setIsLoading(false);
        return;
      }

      setGlobalError(responseBody.message || "Erro ao criar conta.");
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
        label="Nome de usuário"
        name="username"
        type="text"
        placeholder="seu_usuario"
        value={formData.username}
        onChange={handleChange}
        error={fieldErrors.username}
        autoComplete="off"
      />

      <InputField
        label="Email"
        name="email"
        type="email"
        placeholder="voce@exemplo.com"
        value={formData.email}
        onChange={handleChange}
        error={fieldErrors.email}
        autoComplete="username"
      />

      <InputField
        label="Senha"
        name="password"
        type="password"
        placeholder="********"
        value={formData.password}
        onChange={handleChange}
        error={fieldErrors.password}
        autoComplete="new-password"
      />

      {globalError && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {globalError}
        </div>
      )}

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "Criando conta..." : "Criar conta"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Já tem uma conta?{" "}
        <Link href="/login" className="text-primary underline">
          Entrar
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
  error,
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
        className={`flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${
          error ? "border-destructive" : "border-input"
        }`}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
