import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import useSWR from "swr";
import { Button } from "components/ui/button";

export default function NovoMercadoPage() {
  const router = useRouter();

  const { data: user, isLoading: userLoading } = useSWR(
    "/api/v1/user",
    async (key) => {
      const res = await fetch(key);
      return res.status === 200 ? res.json() : null;
    },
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

  return (
    <div className="mx-auto max-w-2xl p-4 space-y-6">
      <div className="space-y-1">
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          &larr; Voltar
        </Link>
        <h1 className="text-2xl font-bold">Criar um espaço</h1>
        <p className="text-muted-foreground">
          Conecte pessoas que oferecem com quem precisa
        </p>
      </div>

      <MercadoForm />
    </div>
  );
}

function MercadoForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [step, setStep] = useState(1);
  const [fieldErrors, setFieldErrors] = useState({ offer: [], demand: [] });

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const [offerFields, setOfferFields] = useState([
    { name: "campo_1", title: "", type: "string", required: false },
  ]);

  const [demandFields, setDemandFields] = useState([
    { name: "campo_1", title: "", type: "string", required: false },
  ]);

  const [matchingRules, setMatchingRules] = useState([]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(null);
  }

  function generateSlug(name) {
    return name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function validateFields(fields) {
    const errors = fields.map((field) => {
      if (!field.title.trim()) {
        return "Nome obrigatório";
      }
      return null;
    });
    return errors;
  }

  function goToStep3() {
    const errors = validateFields(offerFields);
    setFieldErrors((prev) => ({ ...prev, offer: errors }));
    if (errors.every((e) => e === null) && offerFields.length > 0) {
      setStep(3);
    }
  }

  function goToStep4() {
    const errors = validateFields(demandFields);
    setFieldErrors((prev) => ({ ...prev, demand: errors }));
    if (errors.every((e) => e === null) && demandFields.length > 0) {
      setStep(4);
    }
  }

  function buildSchema(fields) {
    const properties = {
      title: { title: "Título", type: "string" },
    };
    const required = ["title"];

    fields.forEach((field) => {
      properties[field.name] = {
        title: field.title,
        type: field.type === "number" ? "number" : "string",
      };

      if (field.required) {
        required.push(field.name);
      }
    });

    return { type: "object", properties, required };
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/v1/apps", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          slug: generateSlug(formData.name),
          description: formData.description,
          offer_schema: buildSchema(offerFields),
          demand_schema: buildSchema(demandFields),
          matching_rules: matchingRules,
        }),
      });

      const responseBody = await response.json();

      if (response.status === 201) {
        router.push(`/mercados/${responseBody.slug}`);
        return;
      }

      setError(responseBody.message || "Erro ao criar.");
      setIsLoading(false);
    } catch {
      setError("Não foi possível conectar ao servidor.");
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {step === 1 && (
        <div className="rounded-lg border p-6 space-y-4">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">
              Como vai se chamar?
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Ex: Aulas de Música, Serviços de TI..."
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Uma breve descrição
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={2}
              placeholder="Opcional"
              className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="button"
              onClick={() => setStep(2)}
              disabled={!formData.name}
            >
              Continuar
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="rounded-lg border p-6 space-y-4">
          <div>
            <h2 className="font-medium">Quem oferece vai preencher:</h2>
            <p className="text-sm text-muted-foreground">
              Defina os campos do formulário
            </p>
          </div>

          <FieldsList
            fields={offerFields}
            onChange={setOfferFields}
            errors={fieldErrors.offer}
          />

          {offerFields.length === 0 && (
            <p className="text-sm text-destructive">
              Adicione pelo menos um campo
            </p>
          )}

          <div className="flex justify-between pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(1)}>
              Voltar
            </Button>
            <Button
              type="button"
              onClick={goToStep3}
              disabled={offerFields.length === 0}
            >
              Continuar
            </Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="rounded-lg border p-6 space-y-4">
          <div>
            <h2 className="font-medium">Quem busca vai preencher:</h2>
            <p className="text-sm text-muted-foreground">
              Defina os campos do formulário
            </p>
          </div>

          <FieldsList
            fields={demandFields}
            onChange={setDemandFields}
            errors={fieldErrors.demand}
          />

          {demandFields.length === 0 && (
            <p className="text-sm text-destructive">
              Adicione pelo menos um campo
            </p>
          )}

          <div className="flex justify-between pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(2)}>
              Voltar
            </Button>
            <Button
              type="button"
              onClick={goToStep4}
              disabled={demandFields.length === 0}
            >
              Continuar
            </Button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="rounded-lg border p-6 space-y-4">
          <div>
            <h2 className="font-medium">Regras de Matching</h2>
            <p className="text-sm text-muted-foreground">
              Defina como o sistema calcula a compatibilidade entre ofertas e
              demandas
            </p>
          </div>

          <MatchingRulesList
            rules={matchingRules}
            onChange={setMatchingRules}
            offerFields={offerFields}
            demandFields={demandFields}
          />

          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="flex justify-between pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(3)}>
              Voltar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Criando..." : "Criar espaço"}
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}

function FieldsList({ fields, onChange, errors = [] }) {
  function addField() {
    const id = Date.now();
    onChange([
      ...fields,
      { name: `campo_${id}`, title: "", type: "string", required: false },
    ]);
  }

  function updateField(index, updates) {
    const newFields = [...fields];
    newFields[index] = { ...newFields[index], ...updates };

    if (updates.title) {
      newFields[index].name =
        updates.title
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "_")
          .replace(/^_|_$/g, "") || newFields[index].name;
    }

    onChange(newFields);
  }

  function removeField(index) {
    onChange(fields.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-3">
      {fields.map((field, index) => (
        <div key={index} className="space-y-1">
          <div
            className={`flex items-center gap-3 p-3 border rounded-lg ${errors[index] ? "border-destructive" : ""}`}
          >
            <input
              type="text"
              value={field.title}
              onChange={(e) => updateField(index, { title: e.target.value })}
              placeholder="Nome do campo"
              className="flex-1 h-9 px-3 text-sm border rounded-md bg-background placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-ring"
            />
            <select
              value={field.type || "string"}
              onChange={(e) => updateField(index, { type: e.target.value })}
              className="h-9 px-2 text-sm border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="string">Texto</option>
              <option value="number">Número</option>
            </select>
            <label className="flex items-center gap-1.5 text-sm cursor-pointer whitespace-nowrap">
              <input
                type="checkbox"
                checked={field.required}
                onChange={(e) =>
                  updateField(index, { required: e.target.checked })
                }
                className="h-4 w-4 rounded"
              />
              Obrigatório
            </label>
            <button
              type="button"
              onClick={() => removeField(index)}
              className="h-9 w-9 flex items-center justify-center rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
          {errors[index] && (
            <p className="text-xs text-destructive pl-3">{errors[index]}</p>
          )}
        </div>
      ))}

      <button
        type="button"
        onClick={addField}
        className="w-full py-3 rounded-lg border border-dashed text-sm text-muted-foreground hover:text-primary hover:border-primary transition-colors"
      >
        + Adicionar
      </button>
    </div>
  );
}

const OPERATIONS = [
  { value: "equals", label: "Igual a" },
  { value: "contains", label: "Contém" },
  { value: "less_than_or_equal", label: "Menor ou igual" },
  { value: "greater_than_or_equal", label: "Maior ou igual" },
  { value: "array_intersects", label: "Tem itens em comum" },
];

function MatchingRulesList({ rules, onChange, offerFields, demandFields }) {
  function addRule() {
    onChange([
      ...rules,
      {
        offer_field: offerFields[0]?.name || "",
        demand_field: demandFields[0]?.name || "",
        operation: "equals",
        weight: 10,
      },
    ]);
  }

  function updateRule(index, updates) {
    const newRules = [...rules];
    newRules[index] = { ...newRules[index], ...updates };
    onChange(newRules);
  }

  function removeRule(index) {
    onChange(rules.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-3">
      {rules.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-4">
          Nenhuma regra definida. Adicione regras para calcular o score de
          compatibilidade.
        </p>
      )}

      {rules.map((rule, index) => (
        <div
          key={index}
          className="p-4 border rounded-lg space-y-3 bg-muted/30"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Regra {index + 1}</span>
            <button
              type="button"
              onClick={() => removeRule(index)}
              className="h-8 w-8 flex items-center justify-center rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">
                Campo da Oferta
              </label>
              <select
                value={rule.offer_field}
                onChange={(e) =>
                  updateRule(index, { offer_field: e.target.value })
                }
                className="w-full h-9 px-2 text-sm border rounded-md bg-background"
              >
                {offerFields.map((f) => (
                  <option key={f.name} value={f.name}>
                    {f.title || f.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">
                Campo da Demanda
              </label>
              <select
                value={rule.demand_field}
                onChange={(e) =>
                  updateRule(index, { demand_field: e.target.value })
                }
                className="w-full h-9 px-2 text-sm border rounded-md bg-background"
              >
                {demandFields.map((f) => (
                  <option key={f.name} value={f.name}>
                    {f.title || f.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Operação</label>
              <select
                value={rule.operation}
                onChange={(e) =>
                  updateRule(index, { operation: e.target.value })
                }
                className="w-full h-9 px-2 text-sm border rounded-md bg-background"
              >
                {OPERATIONS.map((op) => (
                  <option key={op.value} value={op.value}>
                    {op.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">
                Peso (pontos)
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={rule.weight}
                onChange={(e) =>
                  updateRule(index, { weight: parseInt(e.target.value) || 1 })
                }
                className="w-full h-9 px-2 text-sm border rounded-md bg-background"
              />
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addRule}
        className="w-full py-3 rounded-lg border border-dashed text-sm text-muted-foreground hover:text-primary hover:border-primary transition-colors"
      >
        + Adicionar regra
      </button>
    </div>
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
