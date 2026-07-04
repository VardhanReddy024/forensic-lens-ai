import { db } from "@/db";
import { cases, evidence, entities as entitiesTable } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { runInvestigation } from "@/lib/agent";
import { geminiGenerate, hasGemini } from "@/lib/gemini";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const caseId = Number(id);
  const [row] = await db
    .select()
    .from(cases)
    .where(and(eq(cases.id, caseId), eq(cases.userId, user.id)))
    .limit(1);
  if (!row) return Response.json({ error: "Not found" }, { status: 404 });

  const ev = await db.select().from(evidence).where(eq(evidence.caseId, caseId));
  if (!ev.length) return Response.json({ error: "Upload evidence before running the investigation." }, { status: 400 });

  const engine = hasGemini() ? "Gemini 2.5 Flash + Forensic Agent" : "Forensic Reasoning Engine";
  const report = runInvestigation(
    { name: row.name, description: row.description, officerName: row.officerName, priority: row.priority },
    ev.map((e) => ({ id: e.id, name: e.name, type: e.type, content: e.content, extractedText: e.extractedText })),
    engine
  );

  // Optional Gemini enrichment of the executive summary.
  if (hasGemini()) {
    const enriched = await geminiGenerate(
      `Write a concise, professional 4-5 sentence executive summary for a digital forensic investigation.\nCase: ${row.name}\nContext: ${row.description}\nFindings: ${report.suspiciousFindings.map((s) => s.title).join("; ")}\nEntities: ${report.entities.map((e) => e.type + ":" + e.value).join(", ")}\nRisk: ${report.riskScore}/100.`,
      "You are Forensic Lens AI, a professional digital investigation agent."
    );
    if (enriched) report.executiveSummary = enriched;
  }

  // Persist entities (replace)
  await db.delete(entitiesTable).where(eq(entitiesTable.caseId, caseId));
  if (report.entities.length) {
    const evByName = new Map(ev.map((e) => [e.name, e.id]));
    const rows = report.entities.map((en) => ({
      caseId,
      evidenceId: evByName.get(en.sources[0]) ?? ev[0].id,
      type: en.type,
      value: en.value,
    }));
    await db.insert(entitiesTable).values(rows);
  }

  const newStatus = report.riskScore >= 60 ? "High Risk" : row.status === "Open" ? "Analyzed" : row.status;
  await db
    .update(cases)
    .set({ report, riskScore: report.riskScore, confidence: report.confidence, status: newStatus })
    .where(eq(cases.id, caseId));

  return Response.json({ report, riskScore: report.riskScore, confidence: report.confidence, status: newStatus });
}
