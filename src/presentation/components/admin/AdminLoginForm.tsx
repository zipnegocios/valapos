"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import { useState } from "react";
import { ValaLogo } from "@/presentation/components/shared/ValaBrand";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json?.error?.message || "Credenciales incorrectas");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de autenticación");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[var(--vala-indigo)] via-[#221057] to-[#111E3C] px-4 py-12">
      <div className="w-full max-w-md rounded-[2rem] border border-white/15 bg-white p-7 shadow-2xl sm:p-8">
        <div className="flex items-center justify-between">
          <ValaLogo variant="dark" />
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--vala-indigo)]/8 px-2.5 py-1 text-[11px] font-extrabold text-[var(--vala-indigo)]">
            <Lock className="h-3 w-3" />
            Admin
          </span>
        </div>

        <h1 className="mt-6 text-2xl font-extrabold text-[var(--vala-indigo)]">
          Panel de Leads y Medios
        </h1>
        <p className="mt-1 text-sm text-[var(--vala-muted)]">
          Acceso reservado para el equipo de Solutions Systems 2526 C.A.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-bold text-[var(--vala-indigo)]"
            >
              Correo electrónico
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@valapos.com"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-3.5 text-sm focus:border-[var(--vala-violet)] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-bold text-[var(--vala-indigo)]"
            >
              Contraseña
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-3.5 text-sm focus:border-[var(--vala-violet)] focus:bg-white focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="vala-btn-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl text-sm font-extrabold disabled:opacity-65"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Ingresando...
              </>
            ) : (
              "Iniciar sesión"
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-[var(--vala-indigo)]/10 pt-4 text-center">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-xs font-bold text-[var(--vala-muted)] hover:text-[var(--vala-indigo)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al sitio público de VALA POS
          </Link>
        </div>
      </div>
    </div>
  );
}
