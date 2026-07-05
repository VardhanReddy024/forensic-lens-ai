"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Play, Cpu, CheckCircle2, ShieldAlert, ListChecks, Sparkles, GitCommitHorizontal } from "lucide-react";
import type { CaseData, Evidence } from "@/lib/types";
import type { AgentStep } from "@/lib/agent";
import { Card, Spinner } from "@/components/ui";
import { runCaseInvestigation, updateCaseSummary } from "@/lib/storage";
import { api } from "@/lib/api";

const SEV_COLOR: Record<string, string> = { Low: "#22c55e", Medium: "#eab308", High: "#f97316", Critical: "#ef4444" };

export default function InvestigationTab({ caseId, data, evidence, reload }: { caseId: number; data: CaseData; evidence: Evidence[]; reload: () => void }) {
  const [running, setRunning] = useState(false);
  const [visibleSteps, setVisibleSteps] = useState<AgentStep[]>([]);
  const [error, setError] = useState("");
  const report = data.report;

  async function run() {
    if (evidence.length === 0) { setError("Upload evidence before running the investigation."); return; }
    setError("");
    setRunning(true);
    setVisibleSteps([]);
    try {
      const updated = runCaseInvestigation(caseId);
      if (!updated?.report) throw new Error("Investigation failed");
      const steps = updated.report.agentSteps;
      for (let i = 0; i < steps.length; i++) {
        await new Promise((r) => setTimeout(r, 550));
        setVisibleSteps(steps.slice(0, i + 1));
      }
      const enriched = await api<{ summary: string | null }>("/api/ai/summary", {
        method: "POST",
        body: JSON.stringify({
          name: updated.name,
          description: updated.description,
          findings: updated.report.suspiciousFindings.map((finding) => finding.title),
          entities: updated.report.entities.map((entity) => `${entity.type}:${entity.value}`),
          riskScore: updated.report.riskScore,
        }),
      }).catch(() => ({ summary: null }));
      if (enriched.summary) updateCaseSummary(caseId, enriched.summary);
      await new Promise((r) => setTimeout(r, 400));
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Investigation failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-5">
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl btn-primary"><Brain size={26} /></div>
            <div>
              <h3 className="text-lg font-bold text-white">Forensic Investigation Agent</h3>
              <p className="text-sm text-[var(--muted)]">Autonomous multi-tool reasoning · {report?.aiEngine || "Gemini-compatible engine"}</p>
            </div>
          </div>
          <button onClick={run} disabled={running} className="btn-primary flex items-center gap-2 rounded-xl px-6 py-3 text-sm">
            {running ? <><Spinner size={16} /> Investigating...</> : <><Play size={16} /> {report ? "Re-run Investigation" : "Run Investigation"}</>}
          </button>
        </div>
        {error && <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}
      </Card>

      {(running || visibleSteps.length > 0) && (
        <Card className="p-6">
          <h3 className="mb-4 flex items-center gap-2 font-semibold text-white"><Cpu size={18} className="text-[var(--accent2)]" /> Agent Reasoning Trace</h3>
          <div className="relative space-y-3 pl-6">
            <div className="absolute bottom-2 left-[9px] top-2 w-px bg-white/10" />
            <AnimatePresence>
              {visibleSteps.map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="relative">
                  <div className="absolute -left-6 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent)]">
                    <GitCommitHorizontal size={10} className="text-[#04060f]" />
                  </div>
                  <div className="rounded-xl bg-white/5 p-3">
                    <div className="flex items-center gap-2">
                      <Sparkles size={13} className="text-[var(--accent2)]" />
                      <span className="text-sm font-semibold text-white">{s.tool}</span>
                      <span className="text-xs text-[var(--muted)]">→ {s.target}</span>
                    </div>
                    <p className="mt-1 text-xs italic text-[var(--muted)]">💭 {s.thought}</p>
                    <p className="mt-1 text-xs text-[var(--accent2)]">{s.output}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {running && (
              <div className="relative">
                <div className="absolute -left-6 top-1 h-4 w-4 animate-pulse rounded-full bg-[var(--accent2)]" />
                <p className="text-sm text-[var(--muted)]">Agent working...</p>
              </div>
            )}
          </div>
        </Card>
      )}

      {report && !running && (
        <>
          <Card className="p-6">
            <h3 className="mb-2 flex items-center gap-2 font-semibold text-white"><Brain size={18} className="text-[var(--accent)]" /> Executive Summary</h3>
            <p className="text-sm leading-relaxed text-[var(--muted)] whitespace-pre-wrap">{report.executiveSummary}</p>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-6">
              <h3 className="mb-3 flex items-center gap-2 font-semibold text-white"><ShieldAlert size={18} className="text-orange-400" /> Suspicious Findings</h3>
              <div className="space-y-2">
                {report.suspiciousFindings.map((f, i) => (
                  <div key={i} className="rounded-xl bg-white/5 p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-white">{f.title}</p>
                      <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: `${SEV_COLOR[f.severity]}22`, color: SEV_COLOR[f.severity] }}>{f.severity}</span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted)]">{f.detail}</p>
                  </div>
                ))}
                {!report.suspiciousFindings.length && <p className="text-sm text-[var(--muted)]">No suspicious findings detected.</p>}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="mb-3 flex items-center gap-2 font-semibold text-white"><CheckCircle2 size={18} className="text-[var(--accent2)]" /> Reasoning Chain</h3>
              <ul className="space-y-2">
                {report.reasoning.map((r, i) => (
                  <li key={i} className="flex gap-2 text-sm text-[var(--muted)]">
                    <span className="mt-0.5 text-[var(--accent)]">•</span> {r}
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <Card className="p-6">
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-white"><ListChecks size={18} className="text-[var(--accent)]" /> Recommended Next Steps</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {report.recommendations.map((r, i) => (
                <div key={i} className="flex items-start gap-2 rounded-xl bg-white/5 p-3 text-sm text-white">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full btn-primary text-[10px] font-bold">{i + 1}</span>
                  {r}
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
