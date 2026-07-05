import { geminiGenerate, hasGemini } from "@/lib/gemini";
import type { InvestigationReport } from "@/lib/agent";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  if (!hasGemini()) return Response.json({ answer: null });

  try {
    const body = (await req.json()) as {
      question?: string;
      caseName?: string;
      description?: string;
      officerName?: string;
      report?: InvestigationReport | null;
    };
    if (!body.question?.trim() || !body.report) return Response.json({ answer: null });
    const r = body.report;
    const answer = await geminiGenerate(
      `You are Forensic Lens AI, an investigation agent. Answer the investigator's question using ONLY the case data below. Be precise, professional and cite evidence.\n\nCASE: ${body.caseName || ""}\nDESCRIPTION: ${body.description || ""}\nOFFICER: ${body.officerName || ""}\nRISK: ${r.riskScore}/100  CONFIDENCE: ${r.confidence}%\nEXECUTIVE SUMMARY: ${r.executiveSummary}\nSUSPICIOUS FINDINGS: ${r.suspiciousFindings.map((s) => `${s.title} - ${s.detail}`).join("; ")}\nENTITIES: ${r.entities.map((e) => `${e.type}:${e.value}`).join(", ")}\nRECOMMENDATIONS: ${r.recommendations.join("; ")}\n\nQUESTION: ${body.question}`,
      "You are a careful digital-forensics assistant. Do not invent facts outside the supplied case data."
    );
    return Response.json({ answer });
  } catch {
    return Response.json({ answer: null });
  }
}
