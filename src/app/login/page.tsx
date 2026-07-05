"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ScanSearch, Lock, User, ArrowRight, ShieldCheck } from "lucide-react";
import { getCurrentUser, login } from "@/lib/storage";
import { Spinner } from "@/components/ui";

function AuthForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<"login" | "register">(params.get("mode") === "register" ? "register" : "login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getCurrentUser()) router.replace("/dashboard");
  }, [router]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    window.setTimeout(() => {
      if (login(username, password)) {
        router.replace("/dashboard");
      } else {
        setError("Use username admin and password forensic123.");
        setLoading(false);
      }
    }, 250);
  }

  function demo() {
    setError("");
    setLoading(true);
    window.setTimeout(() => {
      if (login("admin", "forensic123")) {
      router.replace("/dashboard");
      }
    }, 250);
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
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Sign in to access your investigations.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field icon={<User size={16} />} placeholder="Username" value={username} onChange={setUsername} />
          <Field icon={<Lock size={16} />} placeholder="Password" type="password" value={password} onChange={setPassword} />

          {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm">
            {loading ? <Spinner /> : <>Sign in <ArrowRight size={16} /></>}
          </button>
        </form>

        <button onClick={demo} disabled={loading} className="glass glass-hover mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-medium text-white">
          <ShieldCheck size={16} className="text-[var(--accent2)]" /> Use demo credentials
        </button>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          Competition demo access{" "}
          <button
            onClick={() => { setMode(mode === "login" ? "register" : "login"); setUsername("admin"); setPassword("forensic123"); setError(""); }}
            className="font-semibold text-[var(--accent)] hover:underline"
          >
            admin / forensic123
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
