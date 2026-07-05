"use client";

import { answerQuestion } from "./chat";
import { runInvestigation } from "./agent";
import type { AppSettings, ActivityItem, CaseData, CaseRow, ChatMessage, DashboardStats, Evidence, User } from "./types";

const AUTH_KEY = "isLoggedIn";
const CASES_KEY = "forensicLens.cases";
const EVIDENCE_KEY = "forensicLens.evidence";
const CHAT_KEY = "forensicLens.chat";
const SETTINGS_KEY = "forensicLens.settings";
const ACTIVITY_KEY = "forensicLens.activity";

export const DEMO_USER: User = {
  id: 1,
  name: "Admin Investigator",
  username: "admin",
  email: "admin@forensiclens.ai",
};

const DEFAULT_SETTINGS: AppSettings = {
  darkMode: true,
  compactMode: false,
  officerName: "Admin Investigator",
  autoSaveReports: true,
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function nextId(items: { id: number }[]): number {
  return items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}

function addActivity(type: ActivityItem["type"], label: string) {
  const activity = read<ActivityItem[]>(ACTIVITY_KEY, []);
  const item: ActivityItem = { id: nextId(activity), type, label, createdAt: new Date().toISOString() };
  write(ACTIVITY_KEY, [item, ...activity].slice(0, 50));
}

export function isLoggedIn(): boolean {
  return typeof window !== "undefined" && window.localStorage.getItem(AUTH_KEY) === "true";
}

export function login(username: string, password: string): boolean {
  const ok = username.trim() === "admin" && password === "forensic123";
  if (ok) window.localStorage.setItem(AUTH_KEY, "true");
  return ok;
}

export function logout() {
  window.localStorage.removeItem(AUTH_KEY);
}

export function getCurrentUser(): User | null {
  return isLoggedIn() ? DEMO_USER : null;
}

export function getCases(): CaseRow[] {
  const cases = read<CaseData[]>(CASES_KEY, []);
  const evidence = getEvidence();
  return cases
    .map((item) => ({
      ...item,
      hasReport: item.report !== null,
      evidenceCount: evidence.filter((ev) => ev.caseId === item.id).length,
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getCase(id: number): CaseData | null {
  return read<CaseData[]>(CASES_KEY, []).find((item) => item.id === id) ?? null;
}

export function createCase(input: Pick<CaseData, "name" | "description" | "officerName" | "priority" | "status">): CaseData {
  const cases = read<CaseData[]>(CASES_KEY, []);
  const item: CaseData = {
    id: nextId(cases),
    name: input.name.trim(),
    description: input.description || "",
    officerName: input.officerName || "",
    priority: input.priority || "Medium",
    status: input.status || "Open",
    riskScore: 0,
    confidence: 0,
    report: null,
    createdAt: new Date().toISOString(),
  };
  write(CASES_KEY, [item, ...cases]);
  addActivity("case", `Created investigation "${item.name}"`);
  return item;
}

export function deleteCase(id: number) {
  write(CASES_KEY, read<CaseData[]>(CASES_KEY, []).filter((item) => item.id !== id));
  write(EVIDENCE_KEY, read<Evidence[]>(EVIDENCE_KEY, []).filter((item) => item.caseId !== id));
  write(CHAT_KEY, read<ChatMessage[]>(CHAT_KEY, []).filter((item) => item.caseId !== id));
  addActivity("case", `Deleted investigation #${id}`);
}

export function getEvidence(caseId?: number): Evidence[] {
  const evidence = read<Evidence[]>(EVIDENCE_KEY, []);
  return caseId ? evidence.filter((item) => item.caseId === caseId) : evidence;
}

export function addEvidence(caseId: number, items: { name: string; type: string; size?: number; content?: string; url?: string }[]): Evidence[] {
  const evidence = read<Evidence[]>(EVIDENCE_KEY, []);
  const created = items.map((item, index) => ({
    id: nextId(evidence) + index,
    caseId,
    name: item.name,
    type: item.type || "txt",
    size: item.size || 0,
    url: item.url || null,
    content: item.content || null,
    extractedText: item.content || null,
    metadata: null,
    analysis: null,
    createdAt: new Date().toISOString(),
  }));
  write(EVIDENCE_KEY, [...evidence, ...created]);
  addActivity("evidence", `Added ${created.length} evidence item(s)`);
  return created;
}

export function deleteEvidence(caseId: number, evidenceId: number) {
  write(EVIDENCE_KEY, read<Evidence[]>(EVIDENCE_KEY, []).filter((item) => !(item.caseId === caseId && item.id === evidenceId)));
  addActivity("evidence", `Removed evidence #${evidenceId}`);
}

export function runCaseInvestigation(caseId: number, summaryOverride?: string): CaseData | null {
  const cases = read<CaseData[]>(CASES_KEY, []);
  const index = cases.findIndex((item) => item.id === caseId);
  if (index < 0) return null;
  const item = cases[index];
  const evidence = getEvidence(caseId);
  const report = runInvestigation(
    { name: item.name, description: item.description, officerName: item.officerName, priority: item.priority },
    evidence.map((ev) => ({ id: ev.id, name: ev.name, type: ev.type, content: ev.content, extractedText: ev.extractedText })),
    "Gemini 2.5 Flash + Forensic Agent"
  );
  if (summaryOverride) report.executiveSummary = summaryOverride;
  const updated: CaseData = {
    ...item,
    report,
    riskScore: report.riskScore,
    confidence: report.confidence,
    status: report.riskScore >= 60 ? "High Risk" : item.status === "Open" ? "Analyzed" : item.status,
  };
  cases[index] = updated;
  write(CASES_KEY, cases);
  addActivity("report", `Generated report for "${item.name}"`);
  return updated;
}

export function updateCaseSummary(caseId: number, summary: string): CaseData | null {
  const cases = read<CaseData[]>(CASES_KEY, []);
  const index = cases.findIndex((item) => item.id === caseId);
  if (index < 0 || !cases[index].report) return null;
  const updated = { ...cases[index], report: { ...cases[index].report, executiveSummary: summary } };
  cases[index] = updated;
  write(CASES_KEY, cases);
  return updated;
}

export function getChat(caseId: number): ChatMessage[] {
  return read<ChatMessage[]>(CHAT_KEY, []).filter((item) => item.caseId === caseId);
}

export function saveChatMessage(caseId: number, role: ChatMessage["role"], content: string): ChatMessage {
  const messages = read<ChatMessage[]>(CHAT_KEY, []);
  const item: ChatMessage = { id: nextId(messages), caseId, role, content, createdAt: new Date().toISOString() };
  write(CHAT_KEY, [...messages, item]);
  if (role === "assistant") addActivity("chat", `Answered a question for case #${caseId}`);
  return item;
}

export function answerCaseQuestion(caseId: number, message: string): ChatMessage {
  const item = getCase(caseId);
  if (!item) {
    return saveChatMessage(caseId, "assistant", "Case not found.");
  }
  const answer = answerQuestion(message, {
    name: item.name,
    description: item.description,
    officerName: item.officerName,
    priority: item.priority,
    status: item.status,
    report: item.report,
  });
  return saveChatMessage(caseId, "assistant", answer);
}

export function replaceChatMessage(id: number, content: string): ChatMessage | null {
  const messages = read<ChatMessage[]>(CHAT_KEY, []);
  const index = messages.findIndex((item) => item.id === id);
  if (index < 0) return null;
  messages[index] = { ...messages[index], content };
  write(CHAT_KEY, messages);
  return messages[index];
}

export function getSettings(): AppSettings {
  return read<AppSettings>(SETTINGS_KEY, DEFAULT_SETTINGS);
}

export function saveSettings(settings: AppSettings) {
  write(SETTINGS_KEY, settings);
  addActivity("settings", "Updated local demo settings");
}

export function getActivity(): ActivityItem[] {
  return read<ActivityItem[]>(ACTIVITY_KEY, []);
}

export function getDashboardStats(): DashboardStats {
  const cases = getCases();
  const evidence = getEvidence();
  const reports = cases.map((item) => item.report).filter((report) => report !== null);
  const entities = reports.flatMap((report) => report.entities);
  const evidenceTypes = countBy(evidence, (item) => item.type);
  const entityTypes = countBy(entities, (item) => item.type);
  const riskBuckets = { Low: 0, Medium: 0, High: 0, Critical: 0 };

  for (const item of cases) {
    if (item.riskScore >= 75) riskBuckets.Critical++;
    else if (item.riskScore >= 55) riskBuckets.High++;
    else if (item.riskScore >= 30) riskBuckets.Medium++;
    else riskBuckets.Low++;
  }

  const activity = Array.from({ length: 7 }, (_, index) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - index));
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    return {
      day: d.toLocaleDateString("en-US", { weekday: "short" }),
      cases: cases.filter((item) => inRange(item.createdAt, d, next)).length,
      evidence: evidence.filter((item) => inRange(item.createdAt, d, next)).length,
    };
  });

  return {
    totals: {
      activeCases: cases.filter((item) => item.status !== "Closed").length,
      totalCases: cases.length,
      evidenceUploaded: evidence.length,
      reportsGenerated: reports.length,
      highRisk: cases.filter((item) => item.riskScore >= 55).length,
      entities: entities.length,
    },
    evidenceTypes,
    entityTypes,
    riskBuckets: Object.entries(riskBuckets).map(([name, value]) => ({ name, value })),
    activity,
    recentCases: cases.slice(0, 5),
  };
}

function countBy<T>(items: T[], getKey: (item: T) => string): { name: string; value: number }[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const key = getKey(item);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return Array.from(counts, ([name, value]) => ({ name, value }));
}

function inRange(value: string, start: Date, end: Date): boolean {
  const time = new Date(value).getTime();
  return time >= start.getTime() && time < end.getTime();
}
