"use client";
import { motion } from "framer-motion";
import { Clock, Calendar } from "lucide-react";
import type { InvestigationReport } from "@/lib/agent";
import { Card, EmptyState } from "@/components/ui";

export default function TimelineTab({ report }: { report: InvestigationReport | null }) {
  if (!report)
    return <Card className="p-2"><EmptyState icon={<Clock size={24} />} title="No timeline yet" subtitle="Run the AI Investigation to reconstruct the chronological timeline." /></Card>;
  if (!report.timeline.length)
    return <Card className="p-2"><EmptyState icon={<Clock size={24} />} title="No dated events" subtitle="No dates were extracted from the evidence to build a timeline." /></Card>;

  return (
    <Card className="p-6">
      <h3 className="mb-6 flex items-center gap-2 font-semibold text-white"><Clock size={18} className="text-[var(--accent)]" /> Investigation Timeline</h3>
      <div className="relative pl-8">
        <div className="absolute bottom-2 left-3 top-2 w-0.5 bg-gradient-to-b from-[#4f7cff] via-[#22d3ee] to-transparent" />
        {report.timeline.map((t, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06 }}
            className="relative mb-6 last:mb-0"
          >
            <div className="absolute -left-[22px] top-1 flex h-5 w-5 items-center justify-center rounded-full btn-primary">
              <Calendar size={11} className="text-[#04060f]" />
            </div>
            <div className="glass rounded-xl p-4">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 text-xs font-semibold text-[var(--accent2)]">{t.date}</span>
                <span className="text-xs text-[var(--muted)]">from {t.source}</span>
              </div>
              <p className="text-sm font-medium text-white">{t.title}</p>
              {t.detail && <p className="mt-1 text-xs text-[var(--muted)]">{t.detail}</p>}
            </div>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}
