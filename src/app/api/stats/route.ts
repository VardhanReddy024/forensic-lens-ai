import { db } from "@/db";
import { cases, evidence, entities } from "@/db/schema";
import { eq, inArray, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const myCases = await db.select().from(cases).where(eq(cases.userId, user.id)).orderBy(desc(cases.createdAt));
  const caseIds = myCases.map((c) => c.id);

  const ev = caseIds.length ? await db.select().from(evidence).where(inArray(evidence.caseId, caseIds)) : [];
  const ents = caseIds.length ? await db.select().from(entities).where(inArray(entities.caseId, caseIds)) : [];

  const evidenceTypes: Record<string, number> = {};
  for (const e of ev) evidenceTypes[e.type] = (evidenceTypes[e.type] || 0) + 1;

  const entityTypes: Record<string, number> = {};
  for (const e of ents) entityTypes[e.type] = (entityTypes[e.type] || 0) + 1;

  const riskBuckets = { Low: 0, Medium: 0, High: 0, Critical: 0 };
  for (const c of myCases) {
    if (c.riskScore >= 75) riskBuckets.Critical++;
    else if (c.riskScore >= 55) riskBuckets.High++;
    else if (c.riskScore >= 30) riskBuckets.Medium++;
    else riskBuckets.Low++;
  }

  const reportsGenerated = myCases.filter((c) => c.report != null).length;
  const highRisk = myCases.filter((c) => c.riskScore >= 55).length;

  // Activity over last 7 days
  const activity: { day: string; cases: number; evidence: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    activity.push({
      day: d.toLocaleDateString("en-US", { weekday: "short" }),
      cases: myCases.filter((c) => c.createdAt >= d && c.createdAt < next).length,
      evidence: ev.filter((e) => e.createdAt >= d && e.createdAt < next).length,
    });
  }

  return Response.json({
    totals: {
      activeCases: myCases.filter((c) => c.status !== "Closed").length,
      totalCases: myCases.length,
      evidenceUploaded: ev.length,
      reportsGenerated,
      highRisk,
      entities: ents.length,
    },
    evidenceTypes: Object.entries(evidenceTypes).map(([name, value]) => ({ name, value })),
    entityTypes: Object.entries(entityTypes).map(([name, value]) => ({ name, value })),
    riskBuckets: Object.entries(riskBuckets).map(([name, value]) => ({ name, value })),
    activity,
    recentCases: myCases.slice(0, 5),
  });
}
