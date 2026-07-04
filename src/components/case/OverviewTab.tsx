"use client";
import { Brain, Upload, ShieldAlert, Target, Gauge, FileStack, Fingerprint } from "lucide-react";
import type { CaseData } from "@/app/cases/[id]/page";
import type { Evidence } from "@/db/schema";
import { Card } from "@/components/ui";
import { riskColor } from "@/lib/api";

export default function OverviewTab({ data, evidence, goTo }: { data: CaseData; evidence: Evidence[]; goTo: (t: string) => void }) {
  const r = data.report;

  if (!r) {
    return (
      <Card className="p-10 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 text-[var(--accent)]">
          <Brain size={28} />
        </div>
        <h3 className="text-lg font-semibold text-white">This case hasn&apos;t been investigated yet</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">
          {evidence.length === 0
            ? "Start by uploading evidence, then run the AI Investigation Agent."
            : `${evidence.length} evidence item(s) ready. Run the AI agent to generate findings, correlations and a report.`}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={() => goTo("upload")} className="glass glass-hover flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm text-white">
            <Upload size={16} /> Upload Evidence
          </button>
          <button onClick={() => goTo("investigation")} className="btn-primary flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm">
            <Brain size={16} /> Run AI Agent
          </button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric icon={<Gauge />} label="Risk Score" value={`${data.riskScore}/100`} color={riskColor(data.riskScore)} />
        <Metric icon={<Target />} label="Confidence" value={`${data.confidence}%`} color="#22d3ee" />
        <Metric icon={<ShieldAlert />} label="Findings" value={String(r.suspiciousFindings.length)} color="#f97316" />
        <Metric icon={<Fingerprint />} label="Entities" value={String(r.entities.length)} color="#a78bfa" />
      </div>

      <Card className="p-6">
        <h3 className="mb-2 flex items-center gap-2 font-semibold text-white"><Brain size={18} className="text-[var(--accent)]" /> Executive Summary</h3>
        <p className="text-sm leading-relaxed text-[var(--muted)] whitespace-pre-wrap">{r.executiveSummary}</p>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-white"><ShieldAlert size={18} className="text-orange-400" /> Top Findings</h3>
          <div className="space-y-2">
            {r.suspiciousFindings.slice(0, 4).map((f, i) => (
              <div key={i} className="rounded-xl bg-white/5 p-3">
                <p className="text-sm font-medium text-white">{f.title}</p>
                <p className="text-xs text-[var(--muted)]">{f.detail}</p>
              </div>
            ))}
            {!r.suspiciousFindings.length && <p className="text-sm text-[var(--muted)]">No suspicious findings.</p>}
          </div>
        </Card>
        <Card className="p-6">
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-white"><FileStack size={18} className="text-[var(--accent2)]" /> Evidence Analyzed</h3>
          <div className="space-y-2">
            {r.evidenceInsights.slice(0, 5).map((e) => (
              <div key={e.evidenceId} className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2">
                <span className="text-sm text-white line-clamp-1">{e.name}</span>
                <span className="text-xs uppercase text-[var(--muted)]">{e.type}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Metric({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <Card className="p-5">
      <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `${color}22`, color }}>{icon}</div>
      <p className="text-2xl font-extrabold text-white">{value}</p>
      <p className="text-xs text-[var(--muted)]">{label}</p>
    </Card>
  );
}
