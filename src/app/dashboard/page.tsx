"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FolderKanban,
  FileStack,
  FileCheck2,
  AlertTriangle,
  Plus,
  ArrowRight,
  Network,
} from "lucide-react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  AreaChart, Area, CartesianGrid,
} from "recharts";
import AppShell from "@/components/AppShell";
import { Card, Skeleton, Badge } from "@/components/ui";
import { api, riskColor, riskLabel } from "@/lib/api";

interface Stats {
  totals: { activeCases: number; totalCases: number; evidenceUploaded: number; reportsGenerated: number; highRisk: number; entities: number };
  evidenceTypes: { name: string; value: number }[];
  entityTypes: { name: string; value: number }[];
  riskBuckets: { name: string; value: number }[];
  activity: { day: string; cases: number; evidence: number }[];
  recentCases: { id: number; name: string; status: string; priority: string; riskScore: number; createdAt: string }[];
}

const PIE_COLORS = ["#4f7cff", "#22d3ee", "#a78bfa", "#f472b6", "#34d399", "#fbbf24"];

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<Stats>("/api/stats").then(setStats).finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Investigation Dashboard</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Overview of your active forensic cases and AI activity.</p>
        </div>
        <Link href="/cases?new=1" className="btn-primary flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm">
          <Plus size={16} /> New Investigation
        </Link>
      </div>

      {loading || !stats ? (
        <SkeletonGrid />
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat icon={<FolderKanban />} label="Active Cases" value={stats.totals.activeCases} sub={`${stats.totals.totalCases} total`} color="#4f7cff" delay={0} />
            <Stat icon={<FileStack />} label="Evidence Uploaded" value={stats.totals.evidenceUploaded} sub={`${stats.totals.entities} entities`} color="#22d3ee" delay={0.05} />
            <Stat icon={<FileCheck2 />} label="Reports Generated" value={stats.totals.reportsGenerated} sub="AI reasoned" color="#a78bfa" delay={0.1} />
            <Stat icon={<AlertTriangle />} label="High Risk Cases" value={stats.totals.highRisk} sub="≥ 55 risk score" color="#f97316" delay={0.15} />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="p-6 lg:col-span-2" delay={0.1}>
              <h3 className="mb-4 font-semibold text-white">Activity (last 7 days)</h3>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={stats.activity}>
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4f7cff" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#4f7cff" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" stroke="#93a0c8" fontSize={12} />
                  <YAxis stroke="#93a0c8" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="cases" stroke="#4f7cff" fill="url(#g1)" strokeWidth={2} name="Cases" />
                  <Area type="monotone" dataKey="evidence" stroke="#22d3ee" fill="url(#g2)" strokeWidth={2} name="Evidence" />
                </AreaChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-6" delay={0.15}>
              <h3 className="mb-4 font-semibold text-white">Evidence Types</h3>
              {stats.evidenceTypes.length ? (
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={stats.evidenceTypes} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                      {stats.evidenceTypes.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart />
              )}
              <div className="mt-2 flex flex-wrap gap-2">
                {stats.evidenceTypes.map((e, i) => (
                  <span key={e.name} className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                    <span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    {e.name} ({e.value})
                  </span>
                ))}
              </div>
            </Card>

            <Card className="p-6" delay={0.2}>
              <h3 className="mb-4 font-semibold text-white">Risk Analysis</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={stats.riskBuckets}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" stroke="#93a0c8" fontSize={12} />
                  <YAxis stroke="#93a0c8" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {stats.riskBuckets.map((b) => (
                      <Cell key={b.name} fill={b.name === "Critical" ? "#ef4444" : b.name === "High" ? "#f97316" : b.name === "Medium" ? "#eab308" : "#22c55e"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-6 lg:col-span-2" delay={0.25}>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-white">Recent Investigations</h3>
                <Link href="/cases" className="flex items-center gap-1 text-xs text-[var(--accent)] hover:underline">
                  View all <ArrowRight size={12} />
                </Link>
              </div>
              {stats.recentCases.length ? (
                <div className="space-y-2">
                  {stats.recentCases.map((c) => (
                    <Link
                      key={c.id}
                      href={`/cases/${c.id}`}
                      className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 transition hover:bg-white/10"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-[var(--accent)]">
                          <Network size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{c.name}</p>
                          <p className="text-xs text-[var(--muted)]">{c.status} · {c.priority} priority</p>
                        </div>
                      </div>
                      <Badge color={riskColor(c.riskScore)}>{riskLabel(c.riskScore)} · {c.riskScore}</Badge>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-sm text-[var(--muted)]">
                  No investigations yet. <Link href="/cases?new=1" className="text-[var(--accent)] hover:underline">Create your first case</Link>.
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </AppShell>
  );
}

const tooltipStyle = {
  background: "rgba(10,15,36,0.95)",
  border: "1px solid rgba(120,160,255,0.3)",
  borderRadius: 12,
  color: "#e8edff",
  fontSize: 12,
};

function Stat({ icon, label, value, sub, color, delay }: { icon: React.ReactNode; label: string; value: number; sub: string; color: string; delay: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className="glass glass-hover rounded-2xl p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: `${color}22`, color }}>
          {icon}
        </div>
      </div>
      <p className="text-3xl font-extrabold text-white">{value}</p>
      <p className="mt-1 text-sm font-medium text-white">{label}</p>
      <p className="text-xs text-[var(--muted)]">{sub}</p>
    </motion.div>
  );
}

function EmptyChart() {
  return <div className="flex h-[240px] items-center justify-center text-sm text-[var(--muted)]">No data yet</div>;
}

function SkeletonGrid() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-72 lg:col-span-2" />
        <Skeleton className="h-72" />
      </div>
    </div>
  );
}
