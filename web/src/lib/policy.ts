import { HOUR, P } from "./time";
import type { Bi, Cat, PayMethod } from "./types";

// 취소·환불 규정과 결제 수단. 서버(환불액 계산)와 화면(규정 표시)이 같이 씁니다.
// 벤치마크: Airbnb는 예약 전에 "언제까지 무료 취소"와 구간별 환불 비율을 보여 주고,
// 결제 뒤에도 같은 규정으로 환불액을 미리 계산해 보여 줍니다. 비율과 기한은 모두 예시 값입니다.

export type PolicyKind = Cat["id"] | "lead";
// hours: 이용 시각 기준 몇 시간 전까지 취소하면 pct%를 돌려주는지. 위에서부터 처음 맞는 구간을 씁니다.
export interface Tier { hours: number; pct: number }

export const POLICIES: Record<PolicyKind, { name: Bi; tiers: Tier[] }> = {
  hotel: { name: { ko: "보통", id: "Sedang" }, tiers: [{ hours: 72, pct: 100 }, { hours: 24, pct: 50 }, { hours: 0, pct: 0 }] },
  trip: { name: { ko: "유연", id: "Fleksibel" }, tiers: [{ hours: 24, pct: 100 }, { hours: 3, pct: 50 }, { hours: 0, pct: 0 }] },
  gift: { name: { ko: "유연", id: "Fleksibel" }, tiers: [{ hours: 24, pct: 100 }, { hours: 0, pct: 0 }] },
  lead: { name: { ko: "예약금 규정", id: "Aturan deposit" }, tiers: [{ hours: 48, pct: 100 }, { hours: 24, pct: 50 }, { hours: 0, pct: 0 }] },
};

const pad = (n: number) => String(n).padStart(2, "0");
const fmt = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;

// 각 구간이 끝나는 시각(이 시각 전까지 취소하면 그 비율을 돌려받습니다)
export function policyRows(kind: PolicyKind, at: string): { until: string; pct: number }[] {
  return POLICIES[kind].tiers.map((t) => ({ until: fmt(new Date(P(at).getTime() - t.hours * HOUR)), pct: t.pct }));
}

// 전액 환불 기한. 없으면 null
export function freeUntil(kind: PolicyKind, at: string): string | null {
  const t = POLICIES[kind].tiers.find((x) => x.pct === 100);
  return t ? fmt(new Date(P(at).getTime() - t.hours * HOUR)) : null;
}

export function refundPct(kind: PolicyKind, at: string, now: string): number {
  if (P(now) >= P(at)) return 0;
  const left = (P(at).getTime() - P(now).getTime()) / HOUR;
  return POLICIES[kind].tiers.find((t) => left >= t.hours)?.pct ?? 0;
}

export const refundAmount = (kind: PolicyKind, at: string, now: string, paid: number) => Math.round((paid * refundPct(kind, at, now)) / 100 / 100) * 100;

// 벤치마크: Uber·Grab처럼 현지에서 많이 쓰는 결제 수단을 먼저 보여 줍니다. 수수료는 예시 값입니다.
export const METHODS: { id: PayMethod; name: string; sub: Bi; feePct: number }[] = [
  { id: "qris", name: "QRIS", sub: { ko: "인도네시아 은행·전자지갑 앱으로 QR 스캔", id: "Scan QR dari aplikasi bank atau e-wallet" }, feePct: 0 },
  { id: "gopay", name: "GoPay", sub: { ko: "GoPay 앱으로 바로 결제", id: "Bayar langsung di aplikasi GoPay" }, feePct: 0 },
  { id: "ovo", name: "OVO", sub: { ko: "OVO 앱으로 바로 결제", id: "Bayar langsung di aplikasi OVO" }, feePct: 0 },
  { id: "va", name: "Virtual Account (BCA · Mandiri · BNI)", sub: { ko: "은행 이체 번호 발급, 24시간 안에 입금", id: "Nomor transfer bank, bayar dalam 24 jam" }, feePct: 0 },
  { id: "card", name: "Kartu kredit / debit", sub: { ko: "Visa · Mastercard · JCB, 해외 결제 수수료 1.5%", id: "Visa · Mastercard · JCB, biaya transaksi luar negeri 1,5%" }, feePct: 1.5 },
];
export const isMethod = (m: unknown): m is PayMethod => METHODS.some((x) => x.id === m);
export const feeOf = (m: PayMethod | undefined, amount: number) => Math.round((amount * (METHODS.find((x) => x.id === m)?.feePct ?? 0)) / 100 / 100) * 100;
export const methodName = (m?: PayMethod) => METHODS.find((x) => x.id === m)?.name ?? "";
