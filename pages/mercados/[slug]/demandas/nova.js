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
  throw new Error("Não encontrado");
}

export default function NovaDemandaPage() {
  const router = useRouter();
  const { slug } = router.query;

  const { data: user, isLoading: userLoading } = useSWR(
    "/api/v1/user",
    async (key) => {
      const res = await fetch(key);
      return res.status === 200 ? res.json() : null;
    },
  );

  const {
    data: app,
    isLoading: appLoading,
    error,
  } = useSWR(slug ? `/api/v1/apps/${slug}` : null, fetchAPI);

  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/login");
    }
  }, [user, userLoading, router]);

  if (userLoading || appLoading || !user) {
    return (
      <div className="flex h-[calc(100svh-3.5rem)] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error || !app) {
    return (
      <div className="flex h-[calc(100svh-3.5rem)] items-center justify-center p-4">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">Mercado não encontrado</h1>
          <Button asChild variant="outline">
            <Link href="/">Voltar ao início</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl p-4 space-y-6">
      <div className="space-y-1">
        <Link
          href={`/mercados/${slug}`}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          &larr; Voltar para {app.name}
        </Link>
        <h1 className="text-2xl font-bold">O que você precisa?</h1>
      </div>

      <DemandForm app={app} />
    </div>
  );
}

function DemandForm({ app }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formData, setFormData] = useState({});

  const schema = app.demand_schema || {};
  const properties = schema.properties || {};
  const required = schema.required || [];

  function handleChange(name, value) {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: null }));
    setError(null);
  }

  function validate() {
    const errors = {};

    Object.entries(properties).forEach(([name, field]) => {
      const value = formData[name] || "";

      if (field.type === "number" && value && isNaN(Number(value))) {
        errors[name] = "Digite apenas números";
      }

      if (required.includes(name) && !value) {
        errors[name] = "Campo obrigatório";
      }
    });

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/v1/demands", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          app_id: app.id,
          data: formData,
          status: "open",
        }),
      });

      const responseBody = await response.json();

      if (response.status === 201) {
        router.push(`/mercados/${app.slug}`);
        return;
      }

      setError(responseBody.message || "Erro ao criar demanda.");
      setIsLoading(false);
    } catch {
      setError("Não foi possível conectar ao servidor.");
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-lg border p-6 space-y-4">
        {Object.entries(properties).map(([name, field]) => (
          <SchemaField
            key={name}
            name={name}
            field={field}
            value={formData[name] || ""}
            onChange={(value) => handleChange(name, value)}
            required={required.includes(name)}
            error={fieldErrors[name]}
          />
        ))}

        {Object.keys(properties).length === 0 && (
          <p className="text-muted-foreground text-center py-4">
            Este mercado não possui campos configurados para demandas.
          </p>
        )}
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Publicando..." : "Publicar"}
        </Button>
        <Button type="button" variant="outline" asChild>
          <Link href={`/mercados/${app.slug}`}>Cancelar</Link>
        </Button>
      </div>
    </form>
  );
}

function SchemaField({ name, field, value, onChange, required, error }) {
  const label = field.title || name;
  const inputId = `field-${name}`;
  const isNumber = field.type === "number";

  return (
    <div className="space-y-1">
      <label htmlFor={inputId} className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </label>
      <input
        id={inputId}
        type="text"
        inputMode={isNumber ? "numeric" : "text"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
          error ? "border-destructive" : "border-input"
        }`}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
