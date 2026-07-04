import { db } from "@/db";
import { cases, evidence } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await db
    .select({
      id: cases.id,
      name: cases.name,
      description: cases.description,
      officerName: cases.officerName,
      priority: cases.priority,
      status: cases.status,
      riskScore: cases.riskScore,
      confidence: cases.confidence,
      hasReport: sql<boolean>`${cases.report} is not null`,
      createdAt: cases.createdAt,
      evidenceCount: sql<number>`(select count(*) from ${evidence} where ${evidence.caseId} = ${cases.id})`,
    })
    .from(cases)
    .where(eq(cases.userId, user.id))
    .orderBy(desc(cases.createdAt));

  return Response.json({ cases: rows });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { name, description, officerName, priority, status } = await req.json();
    if (!name) return Response.json({ error: "Case name is required." }, { status: 400 });
    const [row] = await db
      .insert(cases)
      .values({
        userId: user.id,
        name,
        description: description || "",
        officerName: officerName || "",
        priority: priority || "Medium",
        status: status || "Open",
      })
      .returning();
    return Response.json({ case: row });
  } catch {
    return Response.json({ error: "Failed to create case." }, { status: 500 });
  }
}
