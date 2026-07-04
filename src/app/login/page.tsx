"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ScanSearch, Mail, Lock, User, ArrowRight, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { Spinner } from "@/components/ui";

function AuthForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<"login" | "register">(params.get("mode") === "register" ? "register" : "login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api<{ user: unknown }>("/api/auth/me").then((d) => {
      if (d.user) router.replace("/dashboard");
    }).catch(() => {});
  }, [router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const url = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      await api(url, { method: "POST", body: JSON.stringify({ name, email, password }) });
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  async function demo() {
    setError("");
    setLoading(true);
    const creds = { name: "Demo Investigator", email: `demo${Date.now()}@forensiclens.ai`, password: "demo123456" };
    try {
      await api("/api/auth/register", { method: "POST", body: JSON.stringify(creds) });
      router.replace("/dashboard");
    } catch {
      setError("Could not start demo. Try again.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass w-full max-w-md rounded-3xl p-8"
      >
        <Link href="/" className="mb-6 flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl btn-primary">
            <ScanSearch size={22} />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight text-white">Forensic Lens AI</p>
            <p className="text-[10px] font-medium tracking-widest text-[var(--accent2)]">DIGITAL INVESTIGATION</p>
          </div>
        </Link>

        <h1 className="text-2xl font-bold text-white">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {mode === "login" ? "Sign in to access your investigations." : "Start investigating in seconds."}
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === "register" && (
            <Field icon={<User size={16} />} placeholder="Full name" value={name} onChange={setName} />
          )}
          <Field icon={<Mail size={16} />} placeholder="Email address" type="email" value={email} onChange={setEmail} />
          <Field icon={<Lock size={16} />} placeholder="Password (6+ chars)" type="password" value={password} onChange={setPassword} />

          {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm">
            {loading ? <Spinner /> : <>{mode === "login" ? "Sign in" : "Create account"} <ArrowRight size={16} /></>}
          </button>
        </form>

        <button onClick={demo} disabled={loading} className="glass glass-hover mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-medium text-white">
          <ShieldCheck size={16} className="text-[var(--accent2)]" /> Try a demo account
        </button>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          {mode === "login" ? "New here?" : "Already have an account?"}{" "}
          <button
            onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
            className="font-semibold text-[var(--accent)] hover:underline"
          >
            {mode === "login" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </motion.div>
    </div>
  );
}

function Field({ icon, placeholder, type = "text", value, onChange }: { icon: React.ReactNode; placeholder: string; type?: string; value: string; onChange: (v: string) => void; }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-white/5 px-4 py-3 focus-within:border-[var(--accent)]">
      <span className="text-[var(--muted)]">{icon}</span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        className="w-full bg-transparent text-sm text-white placeholder-[var(--muted)] outline-none"
      />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-[var(--accent)]"><Spinner size={30} /></div>}>
      <AuthForm />
    </Suspense>
  );
}
