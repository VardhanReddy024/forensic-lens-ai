"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, FolderKanban, X, Search, FileStack } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Skeleton, Badge, EmptyState } from "@/components/ui";
import { api, riskColor, riskLabel } from "@/lib/api";
import { Spinner } from "@/components/ui";

interface CaseRow {
  id: number;
  name: string;
  description: string;
  officerName: string;
  priority: string;
  status: string;
  riskScore: number;
  hasReport: boolean;
  evidenceCount: number;
  createdAt: string;
}

const PRIORITY_COLORS: Record<string, string> = { Low: "#22c55e", Medium: "#eab308", High: "#f97316", Critical: "#ef4444" };
const STATUS_COLORS: Record<string, string> = { Open: "#4f7cff", Analyzed: "#22d3ee", "High Risk": "#ef4444", Closed: "#93a0c8" };

function CasesInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [cases, setCases] = useState<CaseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(params.get("new") === "1");
  const [query, setQuery] = useState("");

  function load() {
    api<{ cases: CaseRow[] }>("/api/cases").then((d) => setCases(d.cases)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  const filtered = cases.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()) || c.officerName.toLowerCase().includes(query.toLowerCase()));

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Investigations</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Manage and analyze your forensic cases.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm">
          <Plus size={16} /> New Investigation
        </button>
      </div>

      <div className="mb-5 flex items-center gap-3 rounded-xl border bg-white/5 px-4 py-2.5">
        <Search size={16} className="text-[var(--muted)]" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by case name or officer..."
          className="w-full bg-transparent text-sm text-white placeholder-[var(--muted)] outline-none"
        />
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-44" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<FolderKanban size={26} />}
          title={query ? "No matching cases" : "No investigations yet"}
          subtitle={query ? "Try a different search term." : "Create your first case to begin analyzing digital evidence with the AI agent."}
          action={!query && <button onClick={() => setShowModal(true)} className="btn-primary rounded-xl px-5 py-2.5 text-sm">Create Investigation</button>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Link href={`/cases/${c.id}`} className="glass glass-hover block h-full rounded-2xl p-5">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-white line-clamp-1">{c.name}</h3>
                  <Badge color={STATUS_COLORS[c.status] || "#4f7cff"}>{c.status}</Badge>
                </div>
                <p className="mb-4 line-clamp-2 min-h-[2.5rem] text-sm text-[var(--muted)]">{c.description || "No description provided."}</p>
                <div className="mb-3 flex flex-wrap gap-2">
                  <Badge color={PRIORITY_COLORS[c.priority] || "#eab308"}>{c.priority} priority</Badge>
                  {c.hasReport && <Badge color={riskColor(c.riskScore)}>Risk {c.riskScore} · {riskLabel(c.riskScore)}</Badge>}
                </div>
                <div className="flex items-center justify-between border-t pt-3 text-xs text-[var(--muted)]">
                  <span className="flex items-center gap-1.5"><FileStack size={13} /> {c.evidenceCount} evidence</span>
                  <span>{c.officerName || "Unassigned"}</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <CreateModal
            onClose={() => { setShowModal(false); router.replace("/cases"); }}
            onCreated={(id) => router.push(`/cases/${id}`)}
          />
        )}
      </AnimatePresence>
    </AppShell>
  );
}

function CreateModal({ onClose, onCreated }: { onClose: () => void; onCreated: (id: number) => void }) {
  const [form, setForm] = useState({ name: "", description: "", officerName: "", priority: "Medium", status: "Open" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return setError("Case name is required.");
    setLoading(true);
    setError("");
    try {
      const d = await api<{ case: { id: number } }>("/api/cases", { method: "POST", body: JSON.stringify(form) });
      onCreated(d.case.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create case");
      setLoading(false);
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="glass w-full max-w-lg rounded-2xl p-6"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Create Investigation</h2>
          <button onClick={onClose} className="text-[var(--muted)] hover:text-white"><X size={20} /></button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Input label="Case Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="e.g. Online UPI Fraud — Case #2401" />
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--muted)]">Case Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              placeholder="Brief context of the incident..."
              className="w-full rounded-xl border bg-white/5 px-4 py-2.5 text-sm text-white placeholder-[var(--muted)] outline-none focus:border-[var(--accent)]"
            />
          </div>
          <Input label="Officer Name" value={form.officerName} onChange={(v) => setForm({ ...form, officerName: v })} placeholder="Investigating officer" />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Priority" value={form.priority} onChange={(v) => setForm({ ...form, priority: v })} options={["Low", "Medium", "High", "Critical"]} />
            <Select label="Status" value={form.status} onChange={(v) => setForm({ ...form, status: v })} options={["Open", "Analyzed", "Closed"]} />
          </div>
          {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm">
            {loading ? <Spinner /> : "Create Investigation"}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

function Input({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-[var(--muted)]">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full rounded-xl border bg-white/5 px-4 py-2.5 text-sm text-white placeholder-[var(--muted)] outline-none focus:border-[var(--accent)]" />
    </div>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-[var(--muted)]">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border bg-white/5 px-4 py-2.5 text-sm text-white outline-none focus:border-[var(--accent)]">
        {options.map((o) => <option key={o} value={o} className="bg-[#0a0f24]">{o}</option>)}
      </select>
    </div>
  );
}

export default function CasesPage() {
  return (
    <Suspense fallback={<AppShell><div className="flex justify-center py-20 text-[var(--accent)]"><Spinner size={30} /></div></AppShell>}>
      <CasesInner />
    </Suspense>
  );
}
