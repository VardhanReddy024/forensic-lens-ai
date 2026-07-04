import { db } from "@/db";
import { cases, chatMessages } from "@/db/schema";
import { and, eq, asc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { answerQuestion } from "@/lib/chat";
import { InvestigationReport } from "@/lib/agent";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

async function getCase(caseId: number, userId: number) {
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
  const row = await getCase(caseId, user.id);
  if (!row) return Response.json({ error: "Not found" }, { status: 404 });
  const msgs = await db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.caseId, caseId))
    .orderBy(asc(chatMessages.createdAt));
  return Response.json({ messages: msgs });
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const caseId = Number(id);
  const row = await getCase(caseId, user.id);
  if (!row) return Response.json({ error: "Not found" }, { status: 404 });

  const { message } = await req.json();
  if (!message?.trim()) return Response.json({ error: "Empty message." }, { status: 400 });

  await db.insert(chatMessages).values({ caseId, role: "user", content: message });

  const answer = await answerQuestion(message, {
    name: row.name,
    description: row.description,
    officerName: row.officerName,
    priority: row.priority,
    status: row.status,
    report: (row.report as InvestigationReport) ?? null,
  });

  const [saved] = await db
    .insert(chatMessages)
    .values({ caseId, role: "assistant", content: answer })
    .returning();
  return Response.json({ reply: saved });
}
