"use client";
import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft, Upload, Brain, GitBranch, Clock, FileText, MessageSquareText,
  LayoutList, Trash2,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge, Spinner } from "@/components/ui";
import { api, riskColor, riskLabel } from "@/lib/api";
import type { Evidence } from "@/db/schema";
import type { InvestigationReport } from "@/lib/agent";
import OverviewTab from "@/components/case/OverviewTab";
import UploadTab from "@/components/case/UploadTab";
import InvestigationTab from "@/components/case/InvestigationTab";
import GraphTab from "@/components/case/GraphTab";
import TimelineTab from "@/components/case/TimelineTab";
import ReportTab from "@/components/case/ReportTab";
import ChatTab from "@/components/case/ChatTab";

export interface CaseData {
  id: number;
  name: string;
  description: string;
  officerName: string;
  priority: string;
  status: string;
  riskScore: number;
  confidence: number;
  report: InvestigationReport | null;
  createdAt: string;
}

const TABS = [
  { key: "overview", label: "Overview", icon: LayoutList },
  { key: "upload", label: "Evidence", icon: Upload },
  { key: "investigation", label: "AI Agent", icon: Brain },
  { key: "graph", label: "Graph", icon: GitBranch },
  { key: "timeline", label: "Timeline", icon: Clock },
  { key: "report", label: "Report", icon: FileText },
  { key: "chat", label: "Chat", icon: MessageSquareText },
];

export default function CaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [data, setData] = useState<CaseData | null>(null);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("overview");
  const [notFound, setNotFound] = useState(false);

  const load = useCallback(async () => {
    try {
      const d = await api<{ case: CaseData; evidence: Evidence[] }>(`/api/cases/${id}`);
      setData(d.case);
      setEvidence(d.evidence);
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function deleteCase() {
    if (!confirm("Delete this investigation and all its evidence? This cannot be undone.")) return;
    await api(`/api/cases/${id}`, { method: "DELETE" });
    router.push("/cases");
  }

  if (loading)
    return <AppShell><div className="flex justify-center py-24 text-[var(--accent)]"><Spinner size={30} /></div></AppShell>;
  if (notFound || !data)
    return <AppShell><div className="py-24 text-center text-[var(--muted)]">Case not found. <Link href="/cases" className="text-[var(--accent)]">Back to cases</Link></div></AppShell>;

  return (
    <AppShell>
      <Link href="/cases" className="mb-4 inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-white">
        <ArrowLeft size={16} /> All investigations
      </Link>

      <div className="glass mb-5 rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-white">{data.name}</h1>
              <Badge>{data.status}</Badge>
              <Badge color="#a78bfa">{data.priority} priority</Badge>
              {data.report && <Badge color={riskColor(data.riskScore)}>Risk {data.riskScore} · {riskLabel(data.riskScore)}</Badge>}
            </div>
            <p className="max-w-2xl text-sm text-[var(--muted)]">{data.description || "No description provided."}</p>
            <p className="mt-2 text-xs text-[var(--muted)]">Officer: {data.officerName || "Unassigned"} · {evidence.length} evidence item(s)</p>
          </div>
          <button onClick={deleteCase} className="glass glass-hover flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-400">
            <Trash2 size={15} /> Delete
          </button>
        </div>
      </div>

      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                active ? "btn-primary" : "glass text-[var(--muted)] hover:text-white"
              }`}
            >
              <t.icon size={15} /> {t.label}
            </button>
          );
        })}
      </div>

      <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        {tab === "overview" && <OverviewTab data={data} evidence={evidence} goTo={setTab} />}
        {tab === "upload" && <UploadTab caseId={data.id} evidence={evidence} reload={load} />}
        {tab === "investigation" && <InvestigationTab caseId={data.id} data={data} evidenceCount={evidence.length} reload={load} />}
        {tab === "graph" && <GraphTab report={data.report} />}
        {tab === "timeline" && <TimelineTab report={data.report} />}
        {tab === "report" && <ReportTab data={data} />}
        {tab === "chat" && <ChatTab caseId={data.id} hasReport={!!data.report} />}
      </motion.div>
    </AppShell>
  );
}
