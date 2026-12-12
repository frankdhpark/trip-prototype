import { RATE } from "@/lib/seed";
import { P, hm, toWib } from "@/lib/time";
import type { Lang, TripEvent } from "@/lib/types";

const DAYS: Record<Lang, string[]> = { id: ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"], ko: ["일", "월", "화", "수", "목", "금", "토"] };
const MONTHS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function dateLabel(lang: Lang, d: Date) {
  const w = DAYS[lang][d.getUTCDay()];
  return lang === "ko" ? `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 (${w})` : `${w}, ${d.getUTCDate()} ${MONTHS_ID[d.getUTCMonth()]}`;
}
export const dayLabel = (lang: Lang, isoDate: string) => dateLabel(lang, P(isoDate + "T00:00"));

// 일정이 일어나는 곳의 시간으로 본 날짜와 시각
export const localOf = (ev: TripEvent) => (ev.tz === "WIB" ? toWib(P(ev.at)) : P(ev.at));

export function times(ev: TripEvent, t: (k: string) => string) {
  if (ev.timeTbd) return { main: t("tbd"), sub: "" };
  const k = `${hm(P(ev.at))} ${t("kst")}`, w = `${hm(toWib(P(ev.at)))} ${t("wib")}`;
  return ev.tz === "WIB" ? { main: w, sub: k } : { main: k, sub: w };
}

export const krw = (n: number) => "₩" + Number(n).toLocaleString("id-ID");
export const idr = (n: number) => "Rp " + (Math.round((n * RATE) / 1000) * 1000).toLocaleString("id-ID");
