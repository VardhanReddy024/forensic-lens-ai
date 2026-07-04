export type EntityType =
  | "phone"
  | "email"
  | "bank"
  | "vehicle"
  | "upi"
  | "amount"
  | "date"
  | "name"
  | "location"
  | "ip";

export interface ExtractedEntity {
  type: EntityType;
  value: string;
}

const PATTERNS: { type: EntityType; regex: RegExp }[] = [
  { type: "email", regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g },
  { type: "upi", regex: /\b[\w.-]{2,}@(?:okhdfcbank|okaxis|oksbi|okicici|paytm|ybl|ibl|apl|upi|axl|hdfcbank)\b/gi },
  { type: "phone", regex: /(?:\+?91[-\s]?)?\b[6-9]\d{9}\b/g },
  { type: "bank", regex: /\b\d{9,18}\b/g },
  { type: "vehicle", regex: /\b[A-Z]{2}[\s-]?\d{1,2}[\s-]?[A-Z]{1,3}[\s-]?\d{3,4}\b/g },
  { type: "ip", regex: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g },
  { type: "amount", regex: /(?:₹|Rs\.?|INR|\$)\s?\d{1,3}(?:[,\d]{0,12})(?:\.\d{1,2})?/gi },
  {
    type: "date",
    regex: /\b(?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4}-\d{2}-\d{2}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},?\s+\d{4})\b/gi,
  },
];

const NAME_HINTS = /\b(?:Mr|Mrs|Ms|Dr|Shri|Smt|Suspect|Accused|Officer|Inspector)\.?\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+){0,2})/g;
const LOCATION_HINTS = /\b(?:at|near|from|in|location|GPS|address)[:\s]+([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+){0,3})/g;

export function extractEntities(text: string): ExtractedEntity[] {
  if (!text) return [];
  const found = new Map<string, ExtractedEntity>();
  const claimed = new Set<string>();

  for (const { type, regex } of PATTERNS) {
    const matches = text.match(regex) || [];
    for (const raw of matches) {
      const value = raw.trim();
      // Avoid double-claiming digit strings (e.g. phone captured as bank)
      if (type === "bank") {
        const digits = value.replace(/\D/g, "");
        if (digits.length === 10 && /^[6-9]/.test(digits)) continue;
        if (claimed.has(digits)) continue;
      }
      if (type === "phone") claimed.add(value.replace(/\D/g, ""));
      const key = `${type}:${value.toLowerCase()}`;
      if (!found.has(key)) found.set(key, { type, value });
    }
  }

  let m: RegExpExecArray | null;
  const nameRe = new RegExp(NAME_HINTS);
  while ((m = nameRe.exec(text))) {
    const key = `name:${m[1].toLowerCase()}`;
    if (!found.has(key)) found.set(key, { type: "name", value: m[1] });
  }
  const locRe = new RegExp(LOCATION_HINTS);
  while ((m = locRe.exec(text))) {
    const key = `location:${m[1].toLowerCase()}`;
    if (!found.has(key)) found.set(key, { type: "location", value: m[1] });
  }

  return Array.from(found.values());
}

export function parseDates(text: string): Date[] {
  const ents = extractEntities(text).filter((e) => e.type === "date");
  const dates: Date[] = [];
  for (const e of ents) {
    const d = new Date(e.value.replace(/(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/, "$3-$2-$1"));
    if (!isNaN(d.getTime())) dates.push(d);
  }
  return dates;
}
