"use client";

import { useApp } from "@/components/AppProvider";
import { Stars } from "@/components/commerce";
import { Empty, H2 } from "@/components/ops-sections";
import { useOps } from "@/components/OpsProvider";
import { lifecycle } from "@/lib/lifecycle";
import { TAGS } from "@/lib/reco";
import { PRESETS } from "@/lib/seed";
import type { ActivityKind } from "@/lib/types";

// 고객 360. 벤치마크: CRM의 고객 한 장 보기(Salesforce·Airbnb 호스트 화면의 게스트 정보).
// 취향, 결제·환불 합계, 후기, 상담 만족도, 활동 기록, 앞으로 나갈 자동 메시지를 한 화면에 모읍니다.
// 활동 기록과 합계는 이 서버에서 실제로 주고받은 값이고, 자동 메시지는 발송되지 않습니다.
const KIND: Record<ActivityKind, [string, string, string]> = {
  booking: ["예약", "Pemesanan", "pending"],
  payment: ["결제", "Pembayaran", "pay"],
  refund: ["환불", "Refund", "changed"],
  request: ["일정", "Jadwal", "draft"],
  lead: ["시술", "Perawatan", "pending"],
  support: ["문의", "Bantuan", "changed"],
  review: ["후기", "Ulasan", "confirmed"],
  prefs: ["취향", "Preferensi", "done"],
};

export default function CustomerPage() {
  const { x, L, preset } = useApp();
  const { ops } = useOps();
  if (!ops) return <p className="py-10 text-center text-sm text-muted">…</p>;
  const won = (n: number) => "₩" + n.toLocaleString("ko-KR");
  const p = ops.prefs;
  const rated = ops.tickets.filter((t) => t.csat);
  const csat = rated.length ? (rated.reduce((s, t) => s + t.csat!, 0) / rated.length).toFixed(1) : "–";
  const stars = ops.reviews.length ? (ops.reviews.reduce((s, r) => s + r.stars, 0) / ops.reviews.length).toFixed(1) : "–";
  const now = (PRESETS.find((q) => q.id === preset) ?? PRESETS[0]);
  const msgs = lifecycle(ops.trip, now.at);
  const tile = "ops-card gap-0.5", cap = "text-[12.5px] text-muted";
  const time = (ts: number) => new Date(ts).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  return (
    <>
      <header className="grid gap-1.5">
        <p className="text-[12.5px] font-bold tracking-wide text-accent">CRM</p>
        <h1 className="text-2xl font-bold">{x("고객 360", "Pelanggan 360")} · {ops.customer}</h1>
        <p className="text-sm text-muted">{L(ops.procedure)} · {L(ops.trip.city)} · {ops.trip.start.slice(0, 10)} ~ {ops.trip.end.slice(0, 10)} · {x("담당", "Concierge")} {ops.trip.concierge}</p>
      </header>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 2xl:grid-cols-5">
        <div className={tile}><span className={cap}>{x("결제 합계", "Total dibayar")}</span><b className="text-lg tabular-nums break-all">{won(ops.money.paid)}</b><span className={cap}>{x(`${ops.money.count}건`, `${ops.money.count} transaksi`)}</span></div>
        <div className={tile}><span className={cap}>{x("환불", "Refund")}</span><b className="text-xl text-chg tabular-nums">{won(ops.money.refunded)}</b></div>
        <div className={tile}><span className={cap}>{x("순매출 (LTV)", "Pendapatan bersih")}</span><b className="text-lg tabular-nums break-all">{won(ops.money.paid - ops.money.refunded)}</b></div>
        <div className={tile}><span className={cap}>{x("남긴 후기 평균", "Rata-rata ulasan")}</span><b className="text-lg tabular-nums break-all">{stars}</b><span className={cap}>{x(`${ops.reviews.length}개`, `${ops.reviews.length} ulasan`)}</span></div>
        <div className={tile}><span className={cap}>{x("상담 만족도", "Kepuasan layanan")}</span><b className="text-lg tabular-nums break-all">{csat}</b><span className={cap}>{x(`열린 문의 ${ops.tickets.filter((t) => t.status !== "resolved").length}건`, `${ops.tickets.filter((t) => t.status !== "resolved").length} terbuka`)}</span></div>
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-2">
        <div className="grid gap-3">
          <H2>{x("취향", "Preferensi")}</H2>
          <div className="ops-card">
            {p.set ? (
              <p className="flex flex-wrap gap-1.5">
                {p.halal && <span className="chip confirmed">Halal</span>}
                <span className="chip done">{x("예산", "Anggaran")} · {{ low: x("알뜰", "Hemat"), mid: x("보통", "Sedang"), high: x("여유", "Premium") }[p.budget]}</span>
                {p.likes.map((g) => <span key={g} className="chip pay">{L(TAGS[g])}</span>)}
              </p>
            ) : <Empty>{x("고객이 아직 취향을 저장하지 않았습니다. 고객 화면의 추천 목록에서 설정할 수 있습니다.", "Pelanggan belum menyimpan preferensi. Bisa diatur dari daftar rekomendasi di layar pelanggan.")}</Empty>}
            <p className="text-[12.5px] text-muted">{x("추천 목록의 순서와 '맞춤 %'가 이 값으로 바뀝니다.", "Urutan rekomendasi dan skor 'cocok' mengikuti nilai ini.")}</p>
          </div>

          <H2>{x("자동 메시지 일정", "Jadwal pesan otomatis")}</H2>
          <div className="ops-card">
            <p className={cap}>{x(`기준 시점: ${now.label.ko} (고객 화면에서 고른 시점)`, `Waktu acuan: ${now.label.id}`)}</p>
            <table className="w-full text-left text-[13.5px]">
              <tbody>
                {msgs.map((m) => (
                  <tr key={m.key} className="border-t border-line first:border-t-0">
                    <td className="py-1.5 pr-3 align-top whitespace-nowrap tabular-nums">{m.at.replace("T", " ")}</td>
                    <td className="py-1.5 pr-3 align-top">{L(m.title)}<span className="block text-[12px] text-muted">{m.channel}</span></td>
                    <td className="py-1.5 text-right align-top"><span className={`chip ${m.sent ? "confirmed" : "draft"}`}>{m.sent ? x("보냄", "Terkirim") : x("예정", "Terjadwal")}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-[12.5px] text-muted">{x("여정 날짜(출국, 수술, 귀국)를 기준으로 자동 계산합니다. 수술일이 바뀌면 회복 메시지 시점도 함께 바뀝니다. 실제 발송은 일어나지 않습니다.", "Dihitung otomatis dari tanggal perjalanan. Jika tanggal operasi berubah, jadwal pesan pemulihan ikut berubah. Tidak ada pesan yang benar-benar dikirim.")}</p>
          </div>

          <H2>{x("남긴 후기", "Ulasan pelanggan")}</H2>
          {ops.reviews.length === 0 ? <Empty>{x("아직 없습니다. 결제한 나들이·기념품의 이용 시각이 지난 시점에서 고객이 후기를 남길 수 있습니다.", "Belum ada. Pelanggan bisa memberi ulasan setelah waktu layanan yang dibayar lewat.")}</Empty> : (
            <div className="ops-card">{ops.reviews.map((r, i) => <p key={i}><Stars n={r.stars} /> <b>{L(r.itemName)}</b>{r.text.ko && <span className="block text-muted">“{r.text.ko}”</span>}</p>)}</div>
          )}
        </div>

        <div className="grid gap-3">
          <H2>{x("활동 기록", "Riwayat aktivitas")}</H2>
          {ops.activity.length === 0 ? <Empty>{x("아직 없습니다. 고객 화면에서 예약·결제·문의를 하거나 운영 화면에서 처리하면 시간순으로 쌓입니다.", "Belum ada. Pemesanan, pembayaran, dan pertanyaan akan tercatat di sini berurutan.")}</Empty> : (
            <ol className="ops-card gap-0">
              {ops.activity.map((a, i) => (
                <li key={i} className="grid grid-cols-[64px_58px_1fr] items-start gap-2 border-t border-line py-1.5 first:border-t-0">
                  <span className="text-[12px] text-muted tabular-nums">{time(a.ts)}</span>
                  <span className={`chip ${KIND[a.kind][2]} justify-self-start`}>{x(KIND[a.kind][0], KIND[a.kind][1])}</span>
                  <span>{L(a.text)}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </>
  );
}
