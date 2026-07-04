"use client";
import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud, FileText, Image as ImageIcon, FileArchive, Video, File,
  Trash2, Plus, Sparkles, X,
} from "lucide-react";
import type { Evidence } from "@/db/schema";
import { Card, Spinner, EmptyState } from "@/components/ui";
import { api, typeFromFile } from "@/lib/api";

const ICONS: Record<string, React.ReactNode> = {
  image: <ImageIcon size={18} />, video: <Video size={18} />, pdf: <FileText size={18} />,
  docx: <FileText size={18} />, txt: <FileText size={18} />, zip: <FileArchive size={18} />,
};

interface Pending { name: string; type: string; size: number; content: string }

const SAMPLE: Pending[] = [
  { name: "whatsapp_chat.txt", type: "txt", size: 812, content: "[12/03/2024, 21:14] Suspect Ravi Kumar: bhai payment kaha bhejun\n[12/03/2024, 21:15] +91 9876543210: send to UPI fraud99@ybl\n[12/03/2024, 21:16] Suspect Ravi Kumar: done, sent Rs 45,000\n[12/03/2024, 21:18] +91 9876543210: account 123456789012 backup rakho\nMail confirmation: ravi.kumar99@gmail.com" },
  { name: "fake_invoice.pdf", type: "pdf", size: 44210, content: "INVOICE #INV-2024-442\nDate: 14/03/2024\nBilled To: Mr. Ravi Kumar\nAmount: Rs 45,000\nUPI: fraud99@ybl\nBank A/C: 123456789012\nVehicle used for delivery: MH12AB1234\nContact: +91 9876543210" },
  { name: "cctv_atm.jpg", type: "image", size: 1804233, content: "" },
  { name: "bank_statement.txt", type: "txt", size: 640, content: "Transaction 14/03/2024 - Debit Rs 45,000 to A/C 123456789012 via UPI fraud99@ybl. IP 192.168.14.9. Location Mumbai." },
];

export default function UploadTab({ caseId, evidence, reload }: { caseId: number; evidence: Evidence[]; reload: () => void }) {
  const [pending, setPending] = useState<Pending[]>([]);
  const [drag, setDrag] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showText, setShowText] = useState(false);
  const [textForm, setTextForm] = useState({ name: "", type: "txt", content: "" });
  const inputRef = useRef<HTMLInputElement>(null);

  async function addFiles(files: FileList | File[]) {
    const arr = Array.from(files);
    const next: Pending[] = [];
    for (const f of arr) {
      const type = typeFromFile(f.name);
      let content = "";
      if (["txt", "docx", "pdf"].includes(type) && f.size < 200000) {
        try { content = await f.text(); } catch { content = ""; }
      }
      next.push({ name: f.name, type, size: f.size, content });
    }
    setPending((p) => [...p, ...next]);
  }

  async function upload(items: Pending[]) {
    if (!items.length) return;
    setUploading(true);
    setProgress(10);
    const timer = setInterval(() => setProgress((p) => Math.min(90, p + 12)), 150);
    try {
      await api(`/api/cases/${caseId}/evidence`, { method: "POST", body: JSON.stringify({ items }) });
      setProgress(100);
      setPending([]);
      reload();
    } finally {
      clearInterval(timer);
      setTimeout(() => { setUploading(false); setProgress(0); }, 500);
    }
  }

  async function removeEvidence(id: number) {
    await api(`/api/cases/${caseId}/evidence?evidenceId=${id}`, { method: "DELETE" });
    reload();
  }

  return (
    <div className="space-y-5">
      <Card className="p-6">
        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed py-12 transition ${drag ? "border-[var(--accent)] bg-[var(--accent)]/10" : "border-white/15 hover:border-[var(--accent)]/50"}`}
        >
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl btn-primary"><UploadCloud size={26} /></div>
          <p className="font-medium text-white">Drag & drop evidence here</p>
          <p className="mt-1 text-sm text-[var(--muted)]">Images · PDF · DOCX · TXT · ZIP · Video</p>
          <input ref={inputRef} type="file" multiple hidden onChange={(e) => e.target.files && addFiles(e.target.files)} />
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button onClick={() => setShowText(true)} className="glass glass-hover flex items-center gap-2 rounded-xl px-4 py-2 text-sm text-white">
            <Plus size={15} /> Add text evidence
          </button>
          <button onClick={() => upload(SAMPLE)} className="glass glass-hover flex items-center gap-2 rounded-xl px-4 py-2 text-sm text-[var(--accent2)]">
            <Sparkles size={15} /> Load sample case data
          </button>
        </div>

        {pending.length > 0 && (
          <div className="mt-5">
            <p className="mb-2 text-sm font-medium text-white">Ready to upload ({pending.length})</p>
            <div className="space-y-2">
              {pending.map((p, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2">
                  <span className="flex items-center gap-2 text-sm text-white">
                    <span className="text-[var(--accent)]">{ICONS[p.type] || <File size={18} />}</span>
                    {p.name} <span className="text-xs text-[var(--muted)]">({(p.size / 1024).toFixed(1)} KB)</span>
                  </span>
                  <button onClick={() => setPending(pending.filter((_, j) => j !== i))} className="text-[var(--muted)] hover:text-red-400"><X size={16} /></button>
                </div>
              ))}
            </div>
            {uploading ? (
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div className="h-full btn-primary" animate={{ width: `${progress}%` }} />
              </div>
            ) : (
              <button onClick={() => upload(pending)} className="btn-primary mt-3 flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm">
                <UploadCloud size={16} /> Upload {pending.length} item(s)
              </button>
            )}
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h3 className="mb-4 font-semibold text-white">Case Evidence ({evidence.length})</h3>
        {evidence.length === 0 ? (
          <EmptyState icon={<UploadCloud size={24} />} title="No evidence yet" subtitle="Upload files or load the sample case data to begin." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {evidence.map((e) => (
              <div key={e.id} className="flex items-start justify-between gap-2 rounded-xl bg-white/5 p-3">
                <div className="flex min-w-0 gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/5 text-[var(--accent)]">{ICONS[e.type] || <File size={18} />}</div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{e.name}</p>
                    <p className="text-xs text-[var(--muted)]">{e.type.toUpperCase()} · {(e.size / 1024).toFixed(1)} KB</p>
                    {e.content && <p className="mt-1 line-clamp-2 text-xs text-[var(--muted)]/70">{e.content}</p>}
                  </div>
                </div>
                <button onClick={() => removeEvidence(e.id)} className="text-[var(--muted)] hover:text-red-400"><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <AnimatePresence>
        {showText && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowText(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} onClick={(e) => e.stopPropagation()} className="glass w-full max-w-lg rounded-2xl p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-bold text-white">Add Text Evidence</h3>
                <button onClick={() => setShowText(false)} className="text-[var(--muted)] hover:text-white"><X size={18} /></button>
              </div>
              <input value={textForm.name} onChange={(e) => setTextForm({ ...textForm, name: e.target.value })} placeholder="Evidence name (e.g. chat_log.txt)"
                className="mb-3 w-full rounded-xl border bg-white/5 px-4 py-2.5 text-sm text-white placeholder-[var(--muted)] outline-none focus:border-[var(--accent)]" />
              <textarea value={textForm.content} onChange={(e) => setTextForm({ ...textForm, content: e.target.value })} rows={7} placeholder="Paste chat logs, document text, transaction data..."
                className="mb-3 w-full rounded-xl border bg-white/5 px-4 py-2.5 text-sm text-white placeholder-[var(--muted)] outline-none focus:border-[var(--accent)]" />
              <button
                onClick={() => {
                  if (!textForm.name.trim() || !textForm.content.trim()) return;
                  setPending((p) => [...p, { name: textForm.name, type: typeFromFile(textForm.name), size: textForm.content.length, content: textForm.content }]);
                  setTextForm({ name: "", type: "txt", content: "" });
                  setShowText(false);
                }}
                className="btn-primary w-full rounded-xl py-2.5 text-sm"
              >Add to upload queue</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {uploading && <div className="pointer-events-none fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl glass px-4 py-2 text-sm text-white"><Spinner size={16} /> Processing evidence...</div>}
    </div>
  );
}
