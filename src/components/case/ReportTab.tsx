"use client";
import { FileText, Download, ShieldAlert, ListChecks, Fingerprint, Clock } from "lucide-react";
import type { CaseData } from "@/app/cases/[id]/page";
import { Card, EmptyState } from "@/components/ui";
import { riskColor, riskLabel } from "@/lib/api";

const SEV_COLOR: Record<string, string> = { Low: "#22c55e", Medium: "#eab308", High: "#f97316", Critical: "#ef4444" };

export default function ReportTab({ data }: { data: CaseData }) {
  const r = data.report;
  if (!r)
    return <Card className="p-2"><EmptyState icon={<FileText size={24} />} title="No report yet" subtitle="Run the AI Investigation to generate a court-ready report." /></Card>;

  function downloadPDF() {
    const w = window.open("", "_blank");
    if (!w || !r) return;
    w.document.write(reportHTML(data));
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 400);
  }

  return (
    <div className="space-y-5">
      <Card className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl btn-primary"><FileText size={26} /></div>
          <div>
            <h3 className="text-lg font-bold text-white">Investigation Report</h3>
            <p className="text-sm text-[var(--muted)]">Generated {new Date(r.generatedAt).toLocaleString()} · {r.aiEngine}</p>
          </div>
        </div>
        <button onClick={downloadPDF} className="btn-primary flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm">
          <Download size={16} /> Download PDF
        </button>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex flex-col items-center justify-center p-6">
          <RiskMeter score={data.riskScore} />
          <p className="mt-2 text-sm font-medium text-white">Risk Score</p>
        </Card>
        <Card className="flex flex-col items-center justify-center p-6">
          <p className="text-4xl font-extrabold text-[var(--accent2)]">{data.confidence}%</p>
          <p className="mt-2 text-sm font-medium text-white">AI Confidence</p>
        </Card>
        <Card className="flex flex-col items-center justify-center p-6">
          <p className="text-4xl font-extrabold text-white">{r.evidenceInsights.length}</p>
          <p className="mt-2 text-sm font-medium text-white">Evidence Analyzed</p>
        </Card>
      </div>

      <Card className="p-6">
        <SectionH icon={<FileText size={16} />} title="Executive Summary" />
        <p className="text-sm leading-relaxed text-[var(--muted)] whitespace-pre-wrap">{r.executiveSummary}</p>
      </Card>

      <Card className="p-6">
        <SectionH icon={<Fingerprint size={16} />} title="Extracted Entities" />
        <div className="flex flex-wrap gap-2">
          {r.entities.map((e, i) => (
            <span key={i} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white">
              <span className="text-[var(--accent2)]">{e.type}</span>: {e.value}
            </span>
          ))}
          {!r.entities.length && <p className="text-sm text-[var(--muted)]">No entities extracted.</p>}
        </div>
      </Card>

      <Card className="p-6">
        <SectionH icon={<ShieldAlert size={16} />} title="Suspicious Findings" />
        <div className="space-y-2">
          {r.suspiciousFindings.map((f, i) => (
            <div key={i} className="rounded-xl bg-white/5 p-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-white">{f.title}</p>
                <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: `${SEV_COLOR[f.severity]}22`, color: SEV_COLOR[f.severity] }}>{f.severity}</span>
              </div>
              <p className="mt-1 text-xs text-[var(--muted)]">{f.detail}</p>
            </div>
          ))}
          {!r.suspiciousFindings.length && <p className="text-sm text-[var(--muted)]">None detected.</p>}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-6">
          <SectionH icon={<Clock size={16} />} title="Timeline" />
          <ul className="space-y-2">
            {r.timeline.map((t, i) => (
              <li key={i} className="flex gap-2 text-sm text-[var(--muted)]">
                <span className="font-mono text-xs text-[var(--accent2)]">{t.date}</span> {t.title}
              </li>
            ))}
            {!r.timeline.length && <p className="text-sm text-[var(--muted)]">No dated events.</p>}
          </ul>
        </Card>
        <Card className="p-6">
          <SectionH icon={<ListChecks size={16} />} title="Recommendations" />
          <ol className="space-y-2">
            {r.recommendations.map((rec, i) => (
              <li key={i} className="flex gap-2 text-sm text-[var(--muted)]">
                <span className="font-semibold text-[var(--accent)]">{i + 1}.</span> {rec}
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}

function SectionH({ icon, title }: { icon: React.ReactNode; title: string }) {
  return <h3 className="mb-3 flex items-center gap-2 font-semibold text-white"><span className="text-[var(--accent)]">{icon}</span> {title}</h3>;
}

function RiskMeter({ score }: { score: number }) {
  const color = riskColor(score);
  const r = 42;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  return (
    <div className="relative h-28 w-28">
      <svg className="h-full w-full -rotate-90">
        <circle cx="56" cy="56" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
        <circle cx="56" cy="56" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={offset} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold text-white">{score}</span>
        <span className="text-[10px] font-semibold" style={{ color }}>{riskLabel(score)}</span>
      </div>
    </div>
  );
}

function reportHTML(data: CaseData): string {
  const r = data.report!;
  const esc = (s: string) => s.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Forensic Lens AI — ${esc(data.name)}</title>
  <style>
    * { font-family: Arial, Helvetica, sans-serif; }
    body { color: #111; margin: 40px; line-height: 1.5; }
    h1 { color: #1e3a8a; margin-bottom: 4px; } h2 { color: #1e40af; border-bottom: 2px solid #dbeafe; padding-bottom: 6px; margin-top: 28px; }
    .muted { color: #555; font-size: 13px; } .badge { display:inline-block; padding:3px 10px; border-radius:20px; background:#dbeafe; color:#1e40af; font-size:12px; margin-right:6px; }
    .card { border:1px solid #e5e7eb; border-radius:10px; padding:12px 16px; margin:8px 0; }
    .kv { font-size:13px; } li { margin:4px 0; font-size:14px; }
    .head { display:flex; justify-content:space-between; align-items:flex-start; }
    .risk { font-size:40px; font-weight:800; color:${riskColor(data.riskScore)}; }
  </style></head><body>
  <div class="head">
    <div><h1>Forensic Lens AI</h1><div class="muted">AI-Powered Digital Investigation Report</div></div>
    <div style="text-align:right"><div class="risk">${data.riskScore}/100</div><div class="muted">${riskLabel(data.riskScore)} risk · ${data.confidence}% confidence</div></div>
  </div>
  <hr/>
  <p><span class="badge">${esc(data.status)}</span><span class="badge">${esc(data.priority)} priority</span></p>
  <p class="kv"><b>Case:</b> ${esc(data.name)}<br/><b>Officer:</b> ${esc(data.officerName || "—")}<br/><b>Generated:</b> ${new Date(r.generatedAt).toLocaleString()}<br/><b>Engine:</b> ${esc(r.aiEngine)}</p>
  <h2>Executive Summary</h2><p>${esc(r.executiveSummary)}</p>
  <h2>Suspicious Findings (${r.suspiciousFindings.length})</h2>
  ${r.suspiciousFindings.map((f) => `<div class="card"><b>${esc(f.title)}</b> — <i>${f.severity}</i><br/><span class="muted">${esc(f.detail)}</span></div>`).join("") || "<p>None.</p>"}
  <h2>Reasoning</h2><ul>${r.reasoning.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
  <h2>Extracted Entities</h2><p>${r.entities.map((e) => `<span class="badge">${esc(e.type)}: ${esc(e.value)}</span>`).join(" ") || "None."}</p>
  <h2>Timeline</h2><ul>${r.timeline.map((t) => `<li><b>${esc(t.date)}</b> — ${esc(t.title)}</li>`).join("") || "<li>No dated events.</li>"}</ul>
  <h2>Recommendations</h2><ol>${r.recommendations.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
  <hr/><p class="muted">This report was generated by Forensic Lens AI. Preserve original evidence with hash verification for chain-of-custody integrity.</p>
  </body></html>`;
}
