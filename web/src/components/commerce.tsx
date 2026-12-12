"use client";

import { useState } from "react";
import { METHODS, type PolicyKind, POLICIES, feeOf, freeUntil, methodName, policyRows, refundAmount, refundPct } from "@/lib/policy";
import { P, hm } from "@/lib/time";
import type { Payment, PayMethod, Rating, Review } from "@/lib/types";
import { useApp } from "./AppProvider";
import { dateLabel, idr, krw } from "./format";

// 예약·결제·후기 화면이 같이 쓰는 조각들입니다.

export function useWhen() {
  const { lang, t } = useApp();
  return (at: string) => `${dateLabel(lang, P(at))} · ${hm(P(at))} ${t("kst")}`;
}

export function Stars({ n, size = 14 }: { n: number; size?: number }) {
  return (
    <span aria-hidden className="inline-flex align-[-2px] text-[#e0a100]">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 20 20" width={size} height={size} fill={i <= Math.round(n) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.4"><path d="M10 1.8l2.5 5.3 5.7.7-4.2 4 1.1 5.7L10 14.7l-5.1 2.8 1.1-5.7-4.2-4 5.7-.7z" /></svg>
      ))}
    </span>
  );
}

// 평점 줄. Airbnb "게스트 선호"처럼 평점이 높고 후기가 충분하면 배지를 붙입니다.
export function RatingLine({ r }: { r: Rating }) {
  const { x } = useApp();
  if (!r.count) return <span className="text-[13px] text-muted">{x("아직 후기 없음", "Belum ada ulasan")}</span>;
  return (
    <span className="flex flex-wrap items-center gap-1.5 text-[13px]">
      <Stars n={r.avg} /><b>{r.avg.toFixed(1)}</b><span className="text-muted">({x(`후기 ${r.count}개`, `${r.count} ulasan`)})</span>
      {r.fav && <span className="rounded-full bg-[#fff4d6] px-2 py-0.5 text-[11.5px] font-bold text-[#7a5200]">★ {x("인도네시아 환자 선호", "Favorit pasien Indonesia")}</span>}
    </span>
  );
}

export function ReviewList({ list }: { list: Review[] }) {
  const { L, x } = useApp();
  if (!list.length) return null;
  return (
    <section className="card gap-3">
      <span className="eyebrow">{x("다녀온 환자 후기", "Ulasan pasien")}</span>
      {list.map((r, i) => (
        <div key={i} className="grid gap-0.5 border-t border-line pt-2.5 first-of-type:border-t-0 first-of-type:pt-0">
          <p className="flex items-center gap-1.5 text-[13px]"><Stars n={r.stars} size={12} /><b>{r.name}</b><span className="text-muted">· {r.city}{r.mine && ` · ${x("내 후기", "Ulasan saya")}`}</span></p>
          {L(r.text) && <p className="text-[14px]">{L(r.text)}</p>}
        </div>
      ))}
      <p className="text-[12px] text-muted">{x("예시 후기입니다. 결제하고 이용을 마친 고객만 후기를 남길 수 있습니다.", "Ulasan contoh. Hanya pelanggan yang sudah membayar dan memakai layanan yang bisa memberi ulasan.")}</p>
    </section>
  );
}

// 무료 취소 한 줄 (Airbnb 목록·상세의 "○일까지 무료 취소")
export function FreeCancel({ kind, at }: { kind: PolicyKind; at: string }) {
  const { x, data } = useApp();
  const when = useWhen();
  const until = freeUntil(kind, at);
  if (!until || !data) return null;
  const open = P(data.now) < P(until);
  return <p className={`text-[13px] font-semibold ${open ? "text-accent" : "text-muted"}`}>{open ? x(`${when(until)}까지 무료 취소`, `Gratis dibatalkan sampai ${when(until)}`) : x("무료 취소 기한이 지났습니다", "Batas pembatalan gratis sudah lewat")}</p>;
}

// 구간별 환불 규정. 지금 시점이 어느 구간인지 표시합니다.
export function PolicyBox({ kind, at }: { kind: PolicyKind; at: string }) {
  const { x, L, data } = useApp();
  const when = useWhen();
  if (!data) return null;
  const rows = policyRows(kind, at);
  const nowPct = refundPct(kind, at, data.now);
  const cur = rows.findIndex((r) => r.pct === nowPct && P(data.now) < P(at));
  return (
    <div className="grid gap-1.5 rounded-[10px] bg-[#f5f7f6] px-3 py-2.5 text-[13.5px]">
      <b>{x("취소·환불 규정", "Aturan pembatalan & refund")} · {L(POLICIES[kind].name)}</b>
      <ol className="grid gap-1">
        {rows.map((r, i) => (
          <li key={i} className={`flex justify-between gap-2 ${i === cur ? "font-bold text-accent" : ""}`}>
            <span>{r.pct === 0 && i === rows.length - 1 ? x("그 이후", "Setelah itu") : x(`${when(r.until)} 전`, `Sebelum ${when(r.until)}`)}</span>
            <span className="tabular-nums">{r.pct ? x(`${r.pct}% 환불`, `refund ${r.pct}%`) : x("환불 없음", "tanpa refund")}{i === cur && " ←"}</span>
          </li>
        ))}
      </ol>
      <p className="text-[12px] text-muted">{x("예시 규정입니다. 결제 수수료는 돌려드리지 않습니다.", "Aturan contoh. Biaya transaksi tidak dikembalikan.")}</p>
    </div>
  );
}

// 결제 수단 선택 (Uber·Grab처럼 현지 결제 수단을 먼저)
export function PayMethods({ value, onChange }: { value: PayMethod; onChange: (m: PayMethod) => void }) {
  const { L, x } = useApp();
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-sm font-semibold">{x("결제 수단", "Metode pembayaran")}</legend>
      {METHODS.map((m) => (
        <label key={m.id} className={`radio items-start ${value === m.id ? "border-accent bg-accent-soft/50" : ""}`}>
          <input type="radio" name="method" className="mt-1" checked={value === m.id} onChange={() => onChange(m.id)} />
          <span><b className="block">{m.name}</b><small className="text-[12.5px] font-normal text-muted">{L(m.sub)}</small></span>
        </label>
      ))}
    </fieldset>
  );
}

// 총액 내역 (Airbnb의 "총액 표시": 결제 전에 수수료까지 합친 금액을 보여 줍니다)
export function PriceBreakdown({ label, amount, method }: { label: string; amount: number; method: PayMethod }) {
  const { x, t } = useApp();
  const fee = feeOf(method, amount);
  const row = "flex justify-between gap-2";
  return (
    <div className="grid gap-1 text-[14.5px]">
      <p className={row}><span>{label}</span><span className="tabular-nums">{krw(amount)}</span></p>
      <p className={row}><span>{x("MyVenus 서비스 수수료", "Biaya layanan MyVenus")}</span><span className="tabular-nums">{krw(0)}</span></p>
      <p className={row}><span>{x("결제 수수료", "Biaya transaksi")} ({methodName(method)})</span><span className="tabular-nums">{krw(fee)}</span></p>
      <p className={`${row} border-t border-line pt-1.5 text-[17px] font-bold`}><span>{t("total")}</span><span className="tabular-nums">{krw(amount + fee)}</span></p>
      <p className="text-right text-[13px] text-muted">{t("approx")} {idr(amount + fee)}</p>
    </div>
  );
}

// 영수증 (Uber 이용 뒤 영수증처럼 결제 수단, 시각, 번호를 남깁니다)
export function Receipt({ p, amount, label }: { p: Payment; amount: number; label: string }) {
  const { x } = useApp();
  const when = useWhen();
  const fee = feeOf(p.method, amount);
  return (
    <section className="card gap-1.5">
      <span className="eyebrow">{x("영수증", "Struk")} · {p.receipt}</span>
      <dl className="dl text-[14px]">
        <dt>{x("항목", "Item")}</dt><dd>{label}</dd>
        <dt>{x("결제 금액", "Dibayar")}</dt><dd><b>{krw(amount + fee)}</b>{fee > 0 && <span className="block text-muted">{x(`수수료 ${krw(fee)} 포함`, `termasuk biaya ${krw(fee)}`)}</span>}</dd>
        <dt>{x("결제 수단", "Metode")}</dt><dd>{methodName(p.method)}</dd>
        {p.paidAt && <><dt>{x("결제 시각", "Waktu bayar")}</dt><dd>{when(p.paidAt)}</dd></>}
        {p.refund !== undefined && <><dt>{x("환불", "Refund")}</dt><dd><b className="text-chg">{krw(p.refund)}</b>{p.cancelledAt && <span className="block text-muted">{x("취소", "Dibatalkan")} {when(p.cancelledAt)}</span>}</dd></>}
      </dl>
      <p className="text-[12px] text-muted">{x("모의 영수증입니다.", "Struk simulasi.")}</p>
    </section>
  );
}

// 결제 뒤 직접 취소. 지금 취소하면 얼마를 돌려받는지 먼저 보여 주고 한 번 더 확인합니다.
export function CancelBox({ kind, at, paid, onCancel }: { kind: PolicyKind; at: string; paid: number; onCancel: () => void }) {
  const { x, data } = useApp();
  const [ask, setAsk] = useState(false);
  if (!data || P(data.now) >= P(at)) return null;
  const refund = refundAmount(kind, at, data.now, paid);
  const pct = refundPct(kind, at, data.now);
  if (!ask) return <button className="btn btn-ghost" onClick={() => setAsk(true)}>{x("예약 취소", "Batalkan pemesanan")} · {x(`지금 취소하면 ${krw(refund)} 환불`, `refund ${krw(refund)} jika batal sekarang`)}</button>;
  return (
    <div className={`note ${pct === 100 ? "ok" : "pending"} grid gap-2`}>
      <p>{x(`지금 취소하면 ${pct}%인 ${krw(refund)}을 결제한 수단으로 돌려드립니다.`, `Jika dibatalkan sekarang, ${pct}% (${krw(refund)}) dikembalikan ke metode pembayaran Anda.`)}</p>
      <div className="flex gap-2">
        <button className="btn btn-primary !bg-chg" onClick={onCancel}>{x("취소 확정", "Ya, batalkan")}</button>
        <button className="btn btn-ghost" onClick={() => setAsk(false)}>{x("유지", "Tidak jadi")}</button>
      </div>
    </div>
  );
}
