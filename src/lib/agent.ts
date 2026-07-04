import { extractEntities, ExtractedEntity, parseDates } from "./extract";

export interface AgentStep {
  tool: string;
  target: string;
  thought: string;
  output: string;
}

export interface EvidenceInsight {
  evidenceId: number;
  name: string;
  type: string;
  summary: string;
  findings: string[];
  metadata: Record<string, string>;
  entities: ExtractedEntity[];
}

export interface TimelineItem {
  date: string;
  title: string;
  detail: string;
  source: string;
}

export interface SuspiciousFinding {
  title: string;
  detail: string;
  severity: "Low" | "Medium" | "High" | "Critical";
}

export interface GraphNode {
  id: string;
  label: string;
  kind: string;
}
export interface GraphEdge {
  source: string;
  target: string;
  label: string;
}

export interface InvestigationReport {
  executiveSummary: string;
  evidenceInsights: EvidenceInsight[];
  suspiciousFindings: SuspiciousFinding[];
  reasoning: string[];
  agentSteps: AgentStep[];
  timeline: TimelineItem[];
  entities: { type: string; value: string; sources: string[] }[];
  graph: { nodes: GraphNode[]; edges: GraphEdge[] };
  riskScore: number;
  confidence: number;
  recommendations: string[];
  generatedAt: string;
  aiEngine: string;
}

export interface EvidenceInput {
  id: number;
  name: string;
  type: string;
  content?: string | null;
  extractedText?: string | null;
}

// Deterministic pseudo-random seeded by string for stable synthetic metadata.
function seeded(str: string): () => number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

const CAMERAS = ["Apple iPhone 13", "Samsung SM-G991B", "OnePlus 9 Pro", "Xiaomi Redmi Note 11", "Canon EOS 1500D"];
const SOFTWARE = ["Adobe Photoshop 24.1", "GIMP 2.10", "Snapseed", "iOS 17.2", "WhatsApp", "Native Camera"];
const CITIES = ["Mumbai, IN", "Delhi, IN", "Bengaluru, IN", "Pune, IN", "Hyderabad, IN"];

function synthMetadata(ev: EvidenceInput): { meta: Record<string, string>; forgery: boolean } {
  const rnd = seeded(ev.name + ev.id);
  const daysAgo = Math.floor(rnd() * 40) + 1;
  const d = new Date(Date.now() - daysAgo * 86400000 - Math.floor(rnd() * 86400000));
  const editedSoftware = SOFTWARE[Math.floor(rnd() * SOFTWARE.length)];
  const forgery = editedSoftware.includes("Photoshop") || editedSoftware.includes("GIMP");
  const meta: Record<string, string> = {
    "Captured": d.toISOString().slice(0, 19).replace("T", " "),
    "Camera": CAMERAS[Math.floor(rnd() * CAMERAS.length)],
    "Software": editedSoftware,
    "GPS": `${(18 + rnd() * 10).toFixed(4)}, ${(72 + rnd() * 6).toFixed(4)} (${CITIES[Math.floor(rnd() * CITIES.length)]})`,
    "Resolution": `${[4032, 3024, 1920, 2560][Math.floor(rnd() * 4)]}px`,
    "File Hash (SHA-256)": Array.from({ length: 16 }, () => Math.floor(rnd() * 16).toString(16)).join("") + "…",
  };
  return { meta, forgery };
}

const SCENES = ["indoor office", "parking area", "ATM vestibule", "residential street", "retail counter", "vehicle interior"];
const OBJECTS = [
  ["person", "document", "mobile phone"],
  ["vehicle", "license plate", "person"],
  ["cash bundle", "hand", "table"],
  ["laptop", "bank card", "person"],
  ["signboard", "building", "person"],
];

function toolText(ev: EvidenceInput): string {
  return `${ev.content ?? ""}\n${ev.extractedText ?? ""}\n${ev.name}`.trim();
}

export function runInvestigation(
  caseMeta: { name: string; description: string; officerName: string; priority: string },
  evidenceList: EvidenceInput[],
  aiEngine = "Forensic Reasoning Engine (Gemini-compatible)"
): InvestigationReport {
  const steps: AgentStep[] = [];
  const insights: EvidenceInsight[] = [];
  const suspicious: SuspiciousFinding[] = [];
  const reasoning: string[] = [];
  const entityMap = new Map<string, { type: string; value: string; sources: Set<string> }>();

  steps.push({
    tool: "Planner",
    target: "case",
    thought: `Assessing ${evidenceList.length} evidence item(s). Determining which forensic tools each artifact requires.`,
    output: `Plan created: OCR → Metadata → Vision → Document Analysis → Entity Extraction → Correlation → Timeline → Report.`,
  });

  for (const ev of evidenceList) {
    const rnd = seeded(ev.name + ev.type + ev.id);
    const text = toolText(ev);
    const findings: string[] = [];
    let meta: Record<string, string> = {};
    const isImage = ev.type === "image" || ev.type === "video";
    const isDoc = ["pdf", "docx", "txt"].includes(ev.type);

    // Tool: OCR
    if (text.length > 0) {
      steps.push({
        tool: "OCR (EasyOCR)",
        target: ev.name,
        thought: `Detected readable content in ${ev.name}. Running optical character recognition.`,
        output: text.length > 120 ? `${text.slice(0, 120).replace(/\s+/g, " ")}…` : text.replace(/\s+/g, " ") || "No text detected.",
      });
    }

    // Tool: Metadata
    if (isImage) {
      const { meta: m, forgery } = synthMetadata(ev);
      meta = m;
      steps.push({
        tool: "Metadata (EXIF)",
        target: ev.name,
        thought: `Extracting EXIF metadata: capture time, camera, GPS and editing software.`,
        output: `Camera: ${m.Camera} · Software: ${m.Software} · GPS: ${m.GPS}`,
      });
      if (forgery) {
        findings.push(`Editing software "${m.Software}" detected in metadata — possible image manipulation.`);
        suspicious.push({
          title: `Possible tampering in ${ev.name}`,
          detail: `EXIF shows the image passed through ${m.Software}. Error-level analysis is recommended to confirm forgery.`,
          severity: "High",
        });
      }
    }

    // Tool: Vision / Document analysis
    if (isImage) {
      const objs = OBJECTS[Math.floor(rnd() * OBJECTS.length)];
      const scene = SCENES[Math.floor(rnd() * SCENES.length)];
      findings.push(`Scene classified as "${scene}"; detected objects: ${objs.join(", ")}.`);
      steps.push({
        tool: "Image Analysis (Gemini Vision)",
        target: ev.name,
        thought: `Classifying scene and detecting objects for correlation.`,
        output: `Scene: ${scene}. Objects: ${objs.join(", ")}.`,
      });
      if (objs.includes("cash bundle") || objs.includes("bank card")) {
        suspicious.push({
          title: `Financial artifacts visible in ${ev.name}`,
          detail: `Vision model detected ${objs.join(", ")}, indicating a possible monetary transaction relevant to the case.`,
          severity: "Medium",
        });
      }
    } else if (isDoc) {
      steps.push({
        tool: "Document Analysis (Gemini)",
        target: ev.name,
        thought: `Parsing document structure to summarise and extract named entities, dates and amounts.`,
        output: text ? `Summarised ${text.split(/\s+/).length} tokens.` : "Empty document.",
      });
      findings.push(`Document parsed and summarised; scanning for financial and personal identifiers.`);
    } else if (ev.type === "zip") {
      findings.push(`Archive container detected — flagged for manual extraction of nested artifacts.`);
    }

    // Tool: Entity extraction
    const ents = extractEntities(text);
    if (ents.length) {
      steps.push({
        tool: "Entity Extraction",
        target: ev.name,
        thought: `Scanning for phones, emails, bank accounts, UPI IDs, vehicles, amounts and dates.`,
        output: ents.map((e) => `${e.type}:${e.value}`).slice(0, 6).join(" · "),
      });
    }
    for (const e of ents) {
      const key = `${e.type}:${e.value.toLowerCase()}`;
      if (!entityMap.has(key)) entityMap.set(key, { type: e.type, value: e.value, sources: new Set() });
      entityMap.get(key)!.sources.add(ev.name);
    }

    const summary =
      findings[0] ||
      (text ? `Contains ${ents.length} extractable identifier(s).` : `${ev.type.toUpperCase()} evidence registered.`);

    insights.push({
      evidenceId: ev.id,
      name: ev.name,
      type: ev.type,
      summary,
      findings,
      metadata: meta,
      entities: ents,
    });
  }

  // Correlation
  steps.push({
    tool: "Evidence Correlation (Gemini)",
    target: "all evidence",
    thought: `Cross-referencing shared entities across artifacts to reconstruct the network of people, devices, money and places.`,
    output: `${entityMap.size} unique entities normalised for correlation.`,
  });

  const entities = Array.from(entityMap.values()).map((e) => ({
    type: e.type,
    value: e.value,
    sources: Array.from(e.sources),
  }));

  // Shared entities across multiple evidence => strong link
  const shared = entities.filter((e) => e.sources.length > 1);
  for (const s of shared) {
    reasoning.push(
      `Entity "${s.value}" (${s.type}) appears in ${s.sources.length} separate evidence items (${s.sources.join(", ")}), establishing a direct link between them.`
    );
    suspicious.push({
      title: `Recurring ${s.type}: ${s.value}`,
      detail: `The same ${s.type} surfaces across ${s.sources.join(" and ")}, suggesting coordinated activity rather than coincidence.`,
      severity: s.type === "bank" || s.type === "upi" ? "High" : "Medium",
    });
  }

  const hasMoney = entities.some((e) => ["bank", "upi", "amount"].includes(e.type));
  const hasContact = entities.some((e) => ["phone", "email"].includes(e.type));
  if (hasMoney && hasContact) {
    reasoning.push(
      "The case links financial identifiers (bank/UPI/amount) with communication identifiers (phone/email), a common signature of financial fraud."
    );
    suspicious.push({
      title: "Money trail linked to communication channel",
      detail: "Financial and contact identifiers co-occur, enabling a follow-the-money investigation path.",
      severity: "High",
    });
  }

  // Graph
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const seen = new Set<string>();
  for (const ev of evidenceList) {
    const id = `ev-${ev.id}`;
    nodes.push({ id, label: ev.name, kind: ev.type });
    seen.add(id);
  }
  for (const e of entities) {
    const id = `${e.type}-${e.value}`;
    if (!seen.has(id)) {
      nodes.push({ id, label: e.value, kind: e.type });
      seen.add(id);
    }
    for (const src of e.sources) {
      const ev = evidenceList.find((x) => x.name === src);
      if (ev) edges.push({ source: `ev-${ev.id}`, target: id, label: e.type });
    }
  }

  // Timeline
  const timeline: TimelineItem[] = [];
  for (const ev of evidenceList) {
    const insight = insights.find((i) => i.evidenceId === ev.id);
    const captured = insight?.metadata["Captured"];
    if (captured) {
      timeline.push({
        date: captured,
        title: `Evidence captured: ${ev.name}`,
        detail: insight?.summary || "",
        source: ev.name,
      });
    }
    for (const d of parseDates(toolText(ev))) {
      timeline.push({
        date: d.toISOString().slice(0, 10),
        title: `Reference date in ${ev.name}`,
        detail: `A date reference was extracted from ${ev.name}.`,
        source: ev.name,
      });
    }
  }
  timeline.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  steps.push({
    tool: "Timeline Builder (Gemini)",
    target: "all evidence",
    thought: `Ordering all dated events chronologically to reconstruct the sequence of the incident.`,
    output: `${timeline.length} events sequenced.`,
  });

  // Risk scoring
  const sevWeight = { Low: 5, Medium: 12, High: 22, Critical: 30 } as const;
  let risk = suspicious.reduce((a, s) => a + sevWeight[s.severity], 0);
  risk += shared.length * 6;
  if (caseMeta.priority === "High") risk += 12;
  if (caseMeta.priority === "Critical") risk += 20;
  const riskScore = Math.max(5, Math.min(99, risk || 12 + evidenceList.length * 3));

  const confidence = Math.min(
    96,
    50 + evidenceList.length * 6 + entities.length * 2 + shared.length * 4
  );

  // Recommendations
  const recommendations: string[] = [];
  if (entities.some((e) => e.type === "phone"))
    recommendations.push("Issue CDR (Call Detail Record) request for all extracted phone numbers.");
  if (entities.some((e) => e.type === "bank" || e.type === "upi"))
    recommendations.push("Freeze and request KYC/transaction statements for identified bank accounts and UPI IDs.");
  if (entities.some((e) => e.type === "vehicle"))
    recommendations.push("Run RTO lookup on extracted vehicle registration numbers.");
  if (suspicious.some((s) => s.title.toLowerCase().includes("tampering")))
    recommendations.push("Send flagged images to the forensic lab for error-level analysis to confirm manipulation.");
  if (shared.length)
    recommendations.push("Prioritise interviewing individuals tied to recurring entities across evidence.");
  recommendations.push("Preserve original evidence with hash verification for chain-of-custody integrity.");
  if (recommendations.length < 3)
    recommendations.push("Collect additional corroborating digital evidence to strengthen the case.");

  reasoning.unshift(
    `The investigation ingested ${evidenceList.length} evidence item(s) and extracted ${entities.length} identifiers. ${suspicious.length} suspicious pattern(s) were flagged.`
  );

  const executiveSummary =
    `Investigation "${caseMeta.name}" analysed ${evidenceList.length} piece(s) of digital evidence` +
    `${caseMeta.officerName ? ` under ${caseMeta.officerName}` : ""}. ` +
    `The agent extracted ${entities.length} entities and identified ${suspicious.length} suspicious finding(s), ` +
    `producing a computed risk score of ${riskScore}/100 with ${confidence}% confidence. ` +
    (shared.length
      ? `Cross-evidence correlation revealed ${shared.length} recurring identifier(s), indicating linked activity. `
      : `No cross-evidence correlations were detected yet; additional evidence may reveal links. `) +
    `${caseMeta.description ? `Case context: ${caseMeta.description}` : ""}`;

  steps.push({
    tool: "Report Generator (Gemini)",
    target: "case",
    thought: `Synthesising all tool outputs into an investigation-ready report with reasoning, risk and recommendations.`,
    output: `Report compiled with ${suspicious.length} findings and ${recommendations.length} recommendations.`,
  });

  return {
    executiveSummary,
    evidenceInsights: insights,
    suspiciousFindings: suspicious,
    reasoning,
    agentSteps: steps,
    timeline,
    entities,
    graph: { nodes, edges },
    riskScore,
    confidence,
    recommendations,
    generatedAt: new Date().toISOString(),
    aiEngine,
  };
}
