"use client";
import { useMemo } from "react";
import ReactFlow, { Background, Controls, MarkerType, Position, type Node, type Edge } from "reactflow";
import "reactflow/dist/style.css";
import { GitBranch } from "lucide-react";
import type { InvestigationReport } from "@/lib/agent";
import { Card, EmptyState } from "@/components/ui";

const KIND_COLOR: Record<string, string> = {
  image: "#4f7cff", video: "#4f7cff", pdf: "#a78bfa", docx: "#a78bfa", txt: "#a78bfa", zip: "#f472b6",
  phone: "#22d3ee", email: "#34d399", bank: "#ef4444", upi: "#f97316", vehicle: "#fbbf24",
  amount: "#ef4444", date: "#93a0c8", name: "#e879f9", location: "#22c55e", ip: "#60a5fa",
};

export default function GraphTab({ report }: { report: InvestigationReport | null }) {
  const { nodes, edges } = useMemo(() => {
    if (!report) return { nodes: [] as Node[], edges: [] as Edge[] };
    const g = report.graph;
    const evNodes = g.nodes.filter((n) => n.id.startsWith("ev-"));
    const entNodes = g.nodes.filter((n) => !n.id.startsWith("ev-"));

    const nodes: Node[] = [];
    evNodes.forEach((n, i) => {
      nodes.push({
        id: n.id,
        position: { x: 40, y: 60 + i * 130 },
        data: { label: `📄 ${n.label}` },
        style: nodeStyle(KIND_COLOR[n.kind] || "#4f7cff", true),
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
      });
    });
    const perCol = Math.max(1, Math.ceil(entNodes.length / 3));
    entNodes.forEach((n, i) => {
      const col = Math.floor(i / perCol);
      const row = i % perCol;
      nodes.push({
        id: n.id,
        position: { x: 420 + col * 240, y: 30 + row * 95 },
        data: { label: `${emojiFor(n.kind)} ${n.label}` },
        style: nodeStyle(KIND_COLOR[n.kind] || "#93a0c8", false),
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
      });
    });

    const edges: Edge[] = g.edges.map((e, i) => ({
      id: `e-${i}`,
      source: e.source,
      target: e.target,
      label: e.label,
      animated: true,
      style: { stroke: "rgba(120,160,255,0.4)" },
      labelStyle: { fill: "#93a0c8", fontSize: 10 },
      labelBgStyle: { fill: "#0a0f24" },
      markerEnd: { type: MarkerType.ArrowClosed, color: "#4f7cff" },
    }));

    return { nodes, edges };
  }, [report]);

  if (!report)
    return <Card className="p-2"><EmptyState icon={<GitBranch size={24} />} title="No graph yet" subtitle="Run the AI Investigation to auto-generate the evidence relationship graph." /></Card>;

  if (nodes.length === 0)
    return <Card className="p-2"><EmptyState icon={<GitBranch size={24} />} title="No connections found" subtitle="No entities were extracted to build a graph. Add richer evidence content." /></Card>;

  return (
    <Card className="overflow-hidden p-0">
      <div className="flex items-center justify-between border-b px-6 py-4">
        <h3 className="flex items-center gap-2 font-semibold text-white"><GitBranch size={18} className="text-[var(--accent)]" /> Evidence Relationship Graph</h3>
        <span className="text-xs text-[var(--muted)]">{nodes.length} nodes · {edges.length} links</span>
      </div>
      <div style={{ height: 560 }}>
        <ReactFlow nodes={nodes} edges={edges} fitView proOptions={{ hideAttribution: true }} minZoom={0.2}>
          <Background color="rgba(120,160,255,0.12)" gap={22} />
          <Controls className="!bg-white/5 !border-white/10" />
        </ReactFlow>
      </div>
    </Card>
  );
}

function nodeStyle(color: string, primary: boolean): React.CSSProperties {
  return {
    background: primary ? `${color}30` : "rgba(255,255,255,0.04)",
    border: `1px solid ${color}`,
    borderRadius: 12,
    color: "#e8edff",
    fontSize: 12,
    fontWeight: 500,
    padding: "8px 12px",
    width: 190,
    boxShadow: `0 4px 20px ${color}33`,
  };
}

function emojiFor(kind: string): string {
  const m: Record<string, string> = {
    phone: "📱", email: "✉️", bank: "🏦", upi: "💳", vehicle: "🚗",
    amount: "💰", date: "📅", name: "👤", location: "📍", ip: "🌐",
  };
  return m[kind] || "🔗";
}
