import { db } from "@/db";
import { cases, evidence, entities as entitiesTable } from "@/db/schema";
import { and, eq, asc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function owned(caseId: number, userId: number) {
  const [row] = await db
    .select()
    .from(cases)
    .where(and(eq(cases.id, caseId), eq(cases.userId, userId)))
    .limit(1);
  return row;
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const caseId = Number(id);
  const row = await owned(caseId, user.id);
  if (!row) return Response.json({ error: "Not found" }, { status: 404 });

  const ev = await db.select().from(evidence).where(eq(evidence.caseId, caseId)).orderBy(asc(evidence.createdAt));
  const ents = await db.select().from(entitiesTable).where(eq(entitiesTable.caseId, caseId));
  return Response.json({ case: row, evidence: ev, entities: ents });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const caseId = Number(id);
  const row = await owned(caseId, user.id);
  if (!row) return Response.json({ error: "Not found" }, { status: 404 });
  await db.delete(evidence).where(eq(evidence.caseId, caseId));
  await db.delete(entitiesTable).where(eq(entitiesTable.caseId, caseId));
  await db.delete(cases).where(eq(cases.id, caseId));
  return Response.json({ ok: true });
}
