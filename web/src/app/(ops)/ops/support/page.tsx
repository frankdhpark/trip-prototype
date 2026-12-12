"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { Empty, H2 } from "@/components/ops-sections";
import { useOps } from "@/components/OpsProvider";
import { mmss, useNow } from "@/components/useNow";
import { MACROS, RED_FLAGS, SLA_MIN, TOPICS } from "@/lib/support";
import type { Ticket } from "@/lib/types";

// 운영팀 문의함. 벤치마크:
// - Uber·Airbnb 상담 콘솔: 문의마다 고객이 고른 이용 건(맥락)이 붙어 오고, 긴급 건이 큐 맨 앞에 옵니다.
// - 첫 응답 목표 시간(SLA)을 타이머로 보여 주고 넘기면 빨갛게 표시합니다.
// - 저장 답변(매크로)으로 자주 쓰는 인도네시아어 답을 바로 넣습니다. 해결 뒤 고객 만족도(CSAT)를 모읍니다.
function slaOf(t: Ticket) { return (t.urgent ? SLA_MIN.urgent : SLA_MIN.normal) * 60e3; }

function Reply({ t }: { t: Ticket }) {
  const { x } = useApp();
  const { submit } = useOps();
  const [text, setText] = useState("");
  const onSubmit = submit("/api/tickets", { id: t.id });
  return (
    <form className="grid gap-2" onSubmit={async (e) => { await onSubmit(e); setText(""); }}>
      <div className="flex flex-wrap gap-1.5">
        {MACROS.map((m) => <button key={m.id} type="button" className="cursor-pointer rounded-full border border-line bg-bg px-2.5 py-1 text-[12.5px]" onClick={() => setText(m.text)}>{x(m.ko, m.text.split(" ").slice(0, 3).join(" ") + "…")}</button>)}
      </div>
      <label className="field">{x("답변 (고객에게 인도네시아어로 나갑니다)", "Jawaban (dikirim ke pelanggan)")}<textarea name="text" rows={3} value={text} onChange={(e) => setText(e.target.value)} /></label>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary w-auto" value="reply" disabled={!text.trim()}>{x("답변 보내기", "Kirim jawaban")}</button>
        <button className="btn btn-ghost w-auto" value="reply-resolve" disabled={!text.trim()}>{x("답변하고 해결", "Jawab dan selesaikan")}</button>
        <button className="btn btn-ghost w-auto" value="resolve" formNoValidate>{x("해결 처리만", "Tandai selesai")}</button>
      </div>
    </form>
  );
}

function TicketCard({ t, now }: { t: Ticket; now: number }) {
  const { x, L } = useApp();
  const topic = TOPICS.find((p) => p.id === t.topic);
  const left = slaOf(t) - ((t.firstReplyAt ?? now) - t.createdAt);
  const breached = left < 0;
  const clock = (ts: number) => new Date(ts).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  return (
    <div className={`ops-card ${t.urgent && t.status !== "resolved" ? "border-chg ring-1 ring-chg" : ""}`}>
      <div className="flex flex-wrap items-center gap-2">
        {t.urgent ? <span className="chip changed">P1 · {x("긴급", "Darurat")}</span> : <span className="chip done">P3</span>}
        <b>{t.id}</b><span>{L(topic?.title)}</span>
        <span className="ml-auto text-[12.5px]">
          {t.status === "resolved" ? <span className="chip confirmed">{x("해결", "Selesai")}{t.csat ? ` · CSAT ${t.csat}/5` : ""}</span>
            : t.firstReplyAt ? <span className={`chip ${breached ? "changed" : "confirmed"}`}>{x("첫 응답", "Respons pertama")} {mmss(t.firstReplyAt - t.createdAt)}{breached ? x(" · 목표 초과", " · lewat target") : ""}</span>
            : now ? <span className={`chip tabular-nums ${breached ? "changed" : "pending"}`}>{breached ? x(`SLA 초과 ${mmss(-left)}`, `Lewat SLA ${mmss(-left)}`) : x(`첫 응답까지 ${mmss(left)}`, `Sisa ${mmss(left)}`)}</span> : null}
        </span>
      </div>
      <p className="text-muted">Maya K. · {x("문의 대상", "Tentang")}: <b className="text-ink">{L(t.ctxLabel)}</b>{t.flags.length > 0 && <> · <span className="font-semibold text-chg">{t.flags.map((f) => RED_FLAGS.find((r) => r.id === f)?.label.ko).join(", ")}</span></>}</p>
      <div className="grid gap-1.5 rounded-lg bg-bg p-2.5">
        {t.msgs.map((m, i) => (
          <p key={i} className={m.from === "system" ? "text-[12.5px] text-chg" : ""}><b className="mr-1 text-[12px] text-muted">{{ customer: x("고객", "Pelanggan"), agent: x("상담원", "Agen"), system: x("자동", "Sistem") }[m.from]} {clock(m.ts)}</b>{m.text}</p>
        ))}
      </div>
      {t.status !== "resolved" && <Reply t={t} />}
    </div>
  );
}

export default function SupportPage() {
  const { x } = useApp();
  const { ops } = useOps();
  const now = useNow();
  if (!ops) return <p className="py-10 text-center text-sm text-muted">…</p>;
  const all = ops.tickets;
  const open = all.filter((t) => t.status !== "resolved").sort((a, b) => Number(b.urgent) - Number(a.urgent) || a.createdAt - b.createdAt);
  const done = all.filter((t) => t.status === "resolved");
  const replied = all.filter((t) => t.firstReplyAt);
  const avgFirst = replied.length ? replied.reduce((s, t) => s + (t.firstReplyAt! - t.createdAt), 0) / replied.length : 0;
  const rated = all.filter((t) => t.csat);
  const csat = rated.length ? rated.reduce((s, t) => s + t.csat!, 0) / rated.length : 0;
  const tile = "ops-card gap-0.5", cap = "text-[12.5px] text-muted";
  return (
    <>
      <header className="grid gap-1.5">
        <p className="text-[12.5px] font-bold tracking-wide text-accent">{x("고객 지원", "Dukungan pelanggan")}</p>
        <h1 className="text-2xl font-bold">{x("문의함", "Kotak pertanyaan")}</h1>
        <p className="text-sm text-muted">{x("고객 화면의 도움말에서 남긴 문의가 들어옵니다. 긴급 증상 문의는 맨 위로 오고 첫 응답 목표는 10분, 보통 문의는 4시간입니다 (예시 값).", "Pertanyaan dari menu bantuan di layar pelanggan masuk ke sini. Gejala darurat ada di paling atas dengan target respons 10 menit, pertanyaan biasa 4 jam (contoh).")}</p>
      </header>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className={tile}><span className={cap}>{x("열린 문의", "Terbuka")}</span><b className="text-2xl tabular-nums">{open.length}</b></div>
        <div className={tile}><span className={cap}>{x("긴급", "Darurat")}</span><b className="text-2xl text-chg tabular-nums">{open.filter((t) => t.urgent).length}</b></div>
        <div className={tile}><span className={cap}>{x("평균 첫 응답", "Rata-rata respons pertama")}</span><b className="text-2xl tabular-nums">{replied.length ? mmss(avgFirst) : "–"}</b></div>
        <div className={tile}><span className={cap}>{x("상담 만족도 (CSAT)", "Kepuasan (CSAT)")}</span><b className="text-2xl tabular-nums">{rated.length ? csat.toFixed(1) : "–"}<span className="text-sm font-normal text-muted"> / 5</span></b></div>
      </div>
      <H2 n={open.length}>{x("처리할 문의", "Perlu ditangani")}</H2>
      {open.length === 0 && <Empty>{x("열린 문의가 없습니다. 오른쪽 고객 화면 홈의 \"도움이 필요하면\" 버튼에서 문의를 남겨 보세요. 회복 증상을 고르고 증상 항목을 체크하면 긴급 문의가 됩니다.", "Tidak ada pertanyaan terbuka. Coba kirim dari tombol bantuan di beranda layar pelanggan. Pilih gejala pemulihan dan centang gejala untuk membuat permintaan darurat.")}</Empty>}
      {open.map((t) => <TicketCard key={t.id} t={t} now={now} />)}
      {done.length > 0 && <><H2>{x("해결한 문의", "Sudah selesai")}</H2>{done.map((t) => <TicketCard key={t.id} t={t} now={now} />)}</>}
    </>
  );
}
