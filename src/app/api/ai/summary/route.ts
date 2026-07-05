import { geminiGenerate, hasGemini } from "@/lib/gemini";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  if (!hasGemini()) return Response.json({ summary: null });

  try {
    const body = (await req.json()) as {
      name?: string;
      description?: string;
      findings?: string[];
      entities?: string[];
      riskScore?: number;
    };
    const summary = await geminiGenerate(
      `Write a concise, professional 4-5 sentence executive summary for a digital forensic investigation.\nCase: ${body.name || ""}\nContext: ${body.description || ""}\nFindings: ${(body.findings || []).join("; ")}\nEntities: ${(body.entities || []).join(", ")}\nRisk: ${body.riskScore ?? 0}/100.`,
      "You are Forensic Lens AI, a professional digital investigation agent."
    );
    return Response.json({ summary });
  } catch {
    return Response.json({ summary: null });
  }
}
