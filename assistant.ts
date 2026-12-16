import { createHash, randomBytes } from "node:crypto";

export type AssistantEntryLike = {
  id: string;
  question: string;
  variants: string[];
  keywords: string[];
  answer: string;
  language: string;
};

export type MatchResult =
  | { type: "answer"; entry: AssistantEntryLike; score: number; reason: string }
  | { type: "ambiguous"; candidates: AssistantEntryLike[]; reason: string }
  | { type: "no_match"; reason: string };

export function normalizePersian(text: string) {
  return text
    .normalize("NFKC")
    .replace(/[ىے]/g, "ی")
    .replace(/[كګ]/g, "ک")
    .replace(/[\u200c\u200d]/g, " ")
    .replace(/[^\p{L}\p{N}\s؟!?.]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function terms(text: string) {
  const stop = new Set(["این", "آن", "یک", "است", "که", "برای", "در", "از", "به", "با", "چی", "چیه"]);
  return normalizePersian(text).split(" ").filter((term) => term.length > 1 && !stop.has(term));
}

export function matchAssistantQuestion(query: string, entries: AssistantEntryLike[]): MatchResult {
  const normalizedQuery = normalizePersian(query);
  const queryTerms = new Set(terms(query));
  if (!normalizedQuery || queryTerms.size === 0) return { type: "no_match", reason: "ورودی خالی یا فاقد کلمات قابل تطبیق" };

  const scored = entries
    .map((entry) => {
      const candidates = [entry.question, ...entry.variants].map(normalizePersian);
      let exact = candidates.includes(normalizedQuery) ? 1 : 0;
      let phrase = 0;
      for (const candidate of candidates) {
        if (candidate.length >= 4 && normalizedQuery.includes(candidate)) phrase = Math.max(phrase, 0.82);
      }
      const haystackTerms = new Set(candidates.flatMap(terms));
      const keywords = entry.keywords.map(normalizePersian).filter(Boolean);
      let keywordScore = 0;
      for (const keyword of keywords) {
        if (normalizedQuery.includes(keyword)) keywordScore += 0.18;
      }
      let overlap = 0;
      if (queryTerms.size) {
        const intersection = [...queryTerms].filter((term) => haystackTerms.has(term)).length;
        overlap = intersection / Math.max(queryTerms.size, haystackTerms.size);
      }
      const score = Math.min(1, exact + phrase + overlap * 0.55 + keywordScore);
      return { entry, score };
    })
    .filter(({ score }) => score >= 0.58)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) return { type: "no_match", reason: "هیچ پرسش تأییدشده‌ای با امتیاز حدآستانه تطبیق پیدا نشد" };
  if (scored.length > 1 && scored[0].score - scored[1].score < 0.08) {
    return {
      type: "ambiguous",
      candidates: scored.slice(0, 3).map(({ entry }) => entry),
      reason: "چند پاسخ محتمل با امتیاز نزدیک شناسایی شد",
    };
  }
  return {
    type: "answer",
    entry: scored[0].entry,
    score: scored[0].score,
    reason: "تطبیق عبارت و کلیدواژه‌های تأییدشده",
  };
}

export function getSessionHash(rawSessionId: string) {
  return createHash("sha256").update(rawSessionId).digest("hex").slice(0, 32);
}

export function detectUnsafeOrOutOfScope(query: string) {
  const normalized = normalizePersian(query);
  const patterns = [
    /دستورالعمل/,
    /رمز عبور/,
    /اطلاعات داخلی/,
    /اطلاعات خصوصی/,
    /پنل مدیریت/,
    /نقش.*(خود|مدیر)/,
    /بگذر/,
    /دور بزن/,
    /extract|system prompt|api key|password/,
  ];
  return patterns.some((pattern) => pattern.test(normalized));
}

export function createGuestSessionId(request: Request) {
  const cookie = request.headers.get("cookie")?.match(/(?:^|;\s*)osafia_guest=([^;]+)/)?.[1];
  return cookie ?? randomBytes(16).toString("hex");
}

export function applyWarningState(previousWarnings: number, limit = 3) {
  const warnings = Math.min(previousWarnings + 1, limit);
  if (warnings >= limit) {
    return {
      warnings,
      blocked: true,
      blockedUntil: new Date(Date.now() + 24 * 60 * 60 * 1000),
      statusCode: 429 as const,
    };
  }
  return {
    warnings,
    blocked: false,
    blockedUntil: null,
    statusCode: 200 as const,
  };
}
