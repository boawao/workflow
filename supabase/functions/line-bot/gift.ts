// 聖誕禮物繳交一覽：12/11（含）前繳交 200 元，超過 12/11 每人加 50 元（例：12/12 繳交 = 200 + 50 元）

import type { GiftSubmission, Member } from "./db.ts";

export const GIFT_BASE = 200;
export const GIFT_LATE_FEE = 50;
const DEADLINE = "12-11"; // MM-DD，當天仍算準時

export function isLate(year: number, date: string): boolean {
  return date > `${year}-${DEADLINE}`;
}

export function giftAmount(year: number, date: string): number {
  return GIFT_BASE + (isLate(year, date) ? GIFT_LATE_FEE : 0);
}

// 「12/12」「12-12」「12月12日」「2026/12/12」→ YYYY-MM-DD；不像日期回傳 null
export function parseDate(s: string, year: number): string | null {
  const m = s.match(/^(?:(\d{4})[/\-.年])?(\d{1,2})[/\-.月](\d{1,2})日?$/);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1] ?? year), Number(m[2]), Number(m[3])];
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export const monthDay = (date: string) => `${Number(date.slice(5, 7))}/${Number(date.slice(8, 10))}`;

// 「$200」或「$200+50=$250」
export function amountLabel(year: number, date: string): string {
  return isLate(year, date) ? `$${GIFT_BASE}+${GIFT_LATE_FEE}=$${giftAmount(year, date)}` : `$${GIFT_BASE}`;
}

export function giftListText(year: number, subs: GiftSubmission[], missing: Member[], today: string): string {
  const sorted = [...subs].sort((a, b) => a.submitted_on.localeCompare(b.submitted_on) || a.name.localeCompare(b.name));
  const total = sorted.reduce((sum, s) => sum + giftAmount(year, s.submitted_on), 0);
  const late = sorted.filter((s) => isLate(year, s.submitted_on)).length;
  const lines = [
    `🎄 ${year} 聖誕禮物繳交一覽`,
    `12/11（含）前 $${GIFT_BASE}，超過 12/11 每人 +$${GIFT_LATE_FEE}`,
    "",
    `✅ 已繳交 ${sorted.length} 人${late ? `（逾期 ${late} 人）` : ""}，合計 $${total}`,
    ...(sorted.length
      ? sorted.map((s) => `・${s.name}　${monthDay(s.submitted_on)}　${amountLabel(year, s.submitted_on)}`)
      : ["・還沒有人繳交"]),
  ];
  if (missing.length) {
    lines.push("", `⏳ 尚未繳交 ${missing.length} 人（今天繳 ${amountLabel(year, today)}）`);
    lines.push(...missing.map((m) => `・${m.name || "（未命名）"}`));
  }
  return lines.join("\n");
}
