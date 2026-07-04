import { InvestigationReport } from "./agent";
import { geminiGenerate, hasGemini } from "./gemini";

interface CaseCtx {
  name: string;
  description: string;
  officerName: string;
  priority: string;
  status: string;
  report: InvestigationReport | null;
}

export async function answerQuestion(question: string, ctx: CaseCtx): Promise<string> {
  const r = ctx.report;
  if (hasGemini() && r) {
    const prompt = `You are Forensic Lens AI, an investigation agent. Answer the investigator's question using ONLY the case data below. Be precise, professional and cite evidence.\n\nCASE: ${ctx.name}\nDESCRIPTION: ${ctx.description}\nOFFICER: ${ctx.officerName}\nRISK: ${r.riskScore}/100  CONFIDENCE: ${r.confidence}%\nEXECUTIVE SUMMARY: ${r.executiveSummary}\nSUSPICIOUS FINDINGS: ${r.suspiciousFindings.map((s) => s.title + " - " + s.detail).join("; ")}\nENTITIES: ${r.entities.map((e) => e.type + ":" + e.value).join(", ")}\nRECOMMENDATIONS: ${r.recommendations.join("; ")}\n\nQUESTION: ${question}`;
    const ai = await geminiGenerate(prompt);
    if (ai) return ai;
  }
  return localAnswer(question, ctx);
}

function localAnswer(q: string, ctx: CaseCtx): string {
  const r = ctx.report;
  const ql = q.toLowerCase();

  if (!r) {
    return `The case "${ctx.name}" has not been analysed yet. Upload evidence and run the AI Investigation to unlock summaries, findings, timeline and recommendations.`;
  }

  if (ql.includes("summar") && ql.includes("case")) {
    return `**Case Summary — ${ctx.name}**\n\n${r.executiveSummary}\n\nStatus: ${ctx.status} · Priority: ${ctx.priority} · Risk: ${r.riskScore}/100 · Confidence: ${r.confidence}%.`;
  }
  if (ql.includes("why") && ql.includes("suspicious")) {
    if (!r.suspiciousFindings.length) return "No suspicious patterns were detected in the current evidence set.";
    return `This case is flagged suspicious for ${r.suspiciousFindings.length} reason(s):\n\n${r.suspiciousFindings
      .map((s, i) => `${i + 1}. **${s.title}** (${s.severity}) — ${s.detail}`)
      .join("\n")}`;
  }
  if (ql.includes("evidence") && (ql.includes("support") || ql.includes("conclusion"))) {
    return `The conclusion is supported by:\n\n${r.reasoning.map((x, i) => `${i + 1}. ${x}`).join("\n")}\n\nKey entities: ${r.entities.map((e) => `${e.value} (${e.type})`).join(", ") || "none extracted"}.`;
  }
  if (ql.includes("fir")) {
    return `**FIR Summary Draft**\n\nComplainant/Officer: ${ctx.officerName || "—"}\nOffence context: ${ctx.description || ctx.name}\n\nBrief: ${r.executiveSummary}\n\nSuspected offences are supported by ${r.suspiciousFindings.length} finding(s). Identified parties/identifiers: ${r.entities.map((e) => e.value).slice(0, 8).join(", ") || "under investigation"}. Recommended immediate action: ${r.recommendations[0] || "preserve evidence"}.`;
  }
  if (ql.includes("court") || ql.includes("report")) {
    return `**Court Report Overview**\n\n1. Executive Summary: ${r.executiveSummary}\n2. Evidence analysed: ${r.evidenceInsights.length} item(s).\n3. Findings: ${r.suspiciousFindings.length}.\n4. Risk score: ${r.riskScore}/100 (confidence ${r.confidence}%).\n5. Recommendations: ${r.recommendations.length}.\n\nUse the Report tab to export the full formatted PDF.`;
  }
  if (ql.includes("next step") || ql.includes("recommend")) {
    return `**Recommended Next Steps**\n\n${r.recommendations.map((x, i) => `${i + 1}. ${x}`).join("\n")}`;
  }
  if (ql.includes("timeline")) {
    if (!r.timeline.length) return "No dated events were extracted to build a timeline.";
    return `**Investigation Timeline**\n\n${r.timeline.map((t) => `• ${t.date} — ${t.title}`).join("\n")}`;
  }
  if (ql.includes("entit") || ql.includes("phone") || ql.includes("bank") || ql.includes("upi")) {
    return `Extracted entities:\n\n${r.entities.map((e) => `• **${e.type}**: ${e.value} (from ${e.sources.join(", ")})`).join("\n") || "None extracted."}`;
  }
  if (ql.includes("risk")) {
    return `The computed risk score is **${r.riskScore}/100** with **${r.confidence}%** confidence. This reflects ${r.suspiciousFindings.length} suspicious finding(s) and cross-evidence correlations detected by the agent.`;
  }

  return `Here is what I know about "${ctx.name}":\n\n${r.executiveSummary}\n\nAsk me to *summarise the case*, explain *why it is suspicious*, draft an *FIR summary*, generate a *court report*, or recommend *next steps*.`;
}
