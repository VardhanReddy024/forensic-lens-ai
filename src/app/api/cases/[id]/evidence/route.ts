import { db } from "@/db";
import { cases, evidence } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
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

  try {
    const { items } = await req.json();
    if (!Array.isArray(items) || !items.length)
      return Response.json({ error: "No evidence provided." }, { status: 400 });

    const values = items.map((it: { name: string; type: string; size?: number; content?: string; url?: string }) => ({
      caseId,
      name: it.name,
      type: it.type || "txt",
      size: it.size || 0,
      content: it.content || null,
      url: it.url || null,
    }));
    const inserted = await db.insert(evidence).values(values).returning();
    return Response.json({ evidence: inserted });
  } catch {
    return Response.json({ error: "Failed to add evidence." }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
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
  const { searchParams } = new URL(req.url);
  const evId = Number(searchParams.get("evidenceId"));
  if (!evId) return Response.json({ error: "evidenceId required" }, { status: 400 });
  await db.delete(evidence).where(and(eq(evidence.id, evId), eq(evidence.caseId, caseId)));
  return Response.json({ ok: true });
}
