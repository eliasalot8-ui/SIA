"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";

export default function IdentificarsePage() {
  return (
    <Suspense fallback={null}>
      <IdentificarseForm />
    </Suspense>
  );
}

function IdentificarseForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    const supabase = createClient();

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) {
        setError("Email o contraseña incorrectos.");
        return;
      }
      router.push(next);
      router.refresh();
      return;
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setNotice("¡Listo! Ya podés iniciar sesión con tu email y contraseña.");
    setMode("login");
  }

  return (
    <Container className="flex justify-center py-16 sm:py-24">
      <div className="w-full max-w-sm rounded-card border border-ink-100 bg-white p-8">
        <div className="mb-6 flex rounded-control bg-ink-50 p-1">
          {(["login", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError(null);
              }}
              className={cn(
                "flex-1 rounded-control py-2 text-sm font-semibold transition-colors",
                mode === m ? "bg-white text-brand-600 shadow-sm" : "text-ink-500"
              )}
            >
              {m === "login" ? "Iniciar sesión" : "Crear cuenta"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === "signup" && (
            <Field label="Nombre completo" htmlFor="fullName" required>
              <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </Field>
          )}

          <Field label="Email" htmlFor="email" required>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </Field>

          <Field label="Contraseña" htmlFor="password" required>
            <Input
              id="password"
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
            />
          </Field>

          {error && <p className="text-sm font-medium text-red-600">{error}</p>}
          {notice && <p className="text-sm font-medium text-emerald-600">{notice}</p>}

          <Button type="submit" fullWidth disabled={loading}>
            {loading ? "Un momento..." : mode === "login" ? "Iniciar sesión" : "Crear cuenta"}
          </Button>
        </form>
      </div>
    </Container>
  );
}
