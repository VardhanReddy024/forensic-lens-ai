import type { InvestigationReport } from "./agent";

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
}

export interface Evidence {
  id: number;
  caseId: number;
  name: string;
  type: string;
  size: number;
  url: string | null;
  content: string | null;
  extractedText: string | null;
  metadata: Record<string, unknown> | null;
  analysis: Record<string, unknown> | null;
  createdAt: string;
}

export interface CaseData {
  id: number;
  name: string;
  description: string;
  officerName: string;
  priority: string;
  status: string;
  riskScore: number;
  confidence: number;
  report: InvestigationReport | null;
  createdAt: string;
}

export interface CaseRow extends CaseData {
  hasReport: boolean;
  evidenceCount: number;
}

export interface ChatMessage {
  id: number;
  caseId: number;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface AppSettings {
  darkMode: boolean;
  compactMode: boolean;
  officerName: string;
  autoSaveReports: boolean;
}

export interface ActivityItem {
  id: number;
  type: "case" | "evidence" | "report" | "chat" | "settings";
  label: string;
  createdAt: string;
}

export interface DashboardStats {
  totals: {
    activeCases: number;
    totalCases: number;
    evidenceUploaded: number;
    reportsGenerated: number;
    highRisk: number;
    entities: number;
  };
  evidenceTypes: { name: string; value: number }[];
  entityTypes: { name: string; value: number }[];
  riskBuckets: { name: string; value: number }[];
  activity: { day: string; cases: number; evidence: number }[];
  recentCases: CaseRow[];
}
