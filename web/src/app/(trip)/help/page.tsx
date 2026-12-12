"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { notifyChange, useApp } from "@/components/AppProvider";
import { dateLabel, localOf } from "@/components/format";
import { Back, Icon, Loading } from "@/components/ui";
import { OPS_ID } from "@/lib/ops-dict";
import { type CtxKind, RED_FLAGS, TOPICS } from "@/lib/support";
import type { Bi, JourneyView } from "@/lib/types";

// 도움말. 벤치마크: Uber 도움말은 "어떤 이용 건인지 → 어떤 문제인지 → 스스로 해결할 방법 → 그래도 안 되면 문의" 순서입니다.
// 상담원은 문의와 함께 고객이 고른 일정·예약을 받으므로 맥락을 다시 묻지 않습니다.
type Ctx = { id: string; kind: CtxKind; label: Bi; sub: string; icon: string; changeable?: boolean };

function contexts(data: JourneyView, lang: "id" | "ko"): Ctx[] {
  const evs = data.events.filter((e) => !e.id.startsWith("x-") && !e.id.startsWith("l-") && e.type !== "reco" && e.type !== "consult" && (!e.past || e.type === "surgery"));
  const out: Ctx[] = evs.slice(0, 5).map((e) => ({ id: e.id, kind: e.type as CtxKind, label: e.title, sub: dateLabel(lang, localOf(e)), icon: e.type, changeable: Boolean(e.changeable?.length && !e.past) }));
  for (const it of data.items) if (it.entry && it.entry.status !== "saved") out.push({ id: it.id, kind: "booking", label: it.name, sub: lang === "ko" ? "예약" : "Pemesanan", icon: it.cat === "trip" ? "map" : it.cat });
  for (const p of data.products) if (p.lead) out.push({ id: p.id, kind: "lead", label: p.name, sub: lang === "ko" ? "시술 상담" : "Konsultasi perawatan", icon: "sparkle" });
  out.push({ id: "general", kind: "general", label: { ko: "일정과 상관없는 문의", id: "Pertanyaan umum" }, sub: "", icon: "consult" });
  return out;
}

function Help({ data }: { data: JourneyView }) {
  const { x, L, lang, toast } = useApp();
  const router = useRouter();
  const list = contexts(data, lang);
  const [ctxId, setCtx] = useState<string | null>(useSearchParams().get("ctx"));
  const [topicId, setTopic] = useState<string | null>(null);
  const [flags, setFlags] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const ctx = list.find((c) => c.id === ctxId);
  const topic = TOPICS.find((t) => t.id === topicId);
  const urgent = Boolean(topic?.symptom && flags.length);
  // 스스로 해결할 화면. 예약 상세는 추천 항목이면 /item, 시술이면 /care로 갑니다.
  const link = topic?.link;
  const selfHref = !ctx || !link ? null
    : link.href.startsWith("/item") ? (ctx.kind === "booking" ? `/item/${ctx.id}` : ctx.kind === "lead" ? `/care/${ctx.id}` : null)
    : link.needs === "changeable" && !ctx.changeable ? null : link.href.replace("{id}", ctx.id);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/tickets", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ctx: ctx!.id, topic: topic!.id, flags, text: new FormData(e.currentTarget).get("text") }) });
    const out = await res.json().catch(() => null);
    setBusy(false);
    if (!res.ok) { toast(lang === "id" ? OPS_ID[out?.error] ?? out?.error : out?.error); return; }
    notifyChange();
    router.push(`/help/${out.id}`);
  };

  const row = "grid grid-cols-[28px_1fr_auto] items-center gap-2.5 py-2.5 text-left text-inherit no-underline w-full cursor-pointer";
  const mine = data.tickets;

  return (
    <>
      <header className="flex flex-col gap-1">
        <Back href={ctx ? "/help" : "/home"} label={x("뒤로", "Kembali")} />
        <h1 className="text-[22px] font-bold">{x("도움이 필요하신가요?", "Butuh bantuan?")}</h1>
      </header>

      {!ctx && (
        <>
          {mine.length > 0 && (
            <section className="card gap-0">
              <span className="eyebrow mb-1">{x("내 문의", "Pertanyaan saya")}</span>
              {mine.map((t) => (
                <Link key={t.id} href={`/help/${t.id}`} className={`${row} border-t border-line first-of-type:border-t-0`}>
                  <span className={`h-2.5 w-2.5 justify-self-center rounded-full ${t.unread ? "bg-pay" : "bg-transparent"}`} />
                  <span><b className="block text-[14.5px]">{L(TOPICS.find((p) => p.id === t.topic)?.title)}</b><small className="text-muted">{t.id} · {L(t.ctxLabel)}</small></span>
                  <span className={`chip ${t.status === "resolved" ? "done" : t.status === "answered" ? "pay" : t.urgent ? "changed" : "pending"}`}>{{ open: t.urgent ? x("긴급 접수", "Darurat") : x("확인 중", "Dicek"), answered: x("답변 도착", "Dijawab"), resolved: x("해결", "Selesai") }[t.status]}</span>
                </Link>
              ))}
            </section>
          )}
          <section className="card gap-0">
            <span className="eyebrow mb-1">{x("어떤 일정에 대한 문의인가요?", "Tentang jadwal yang mana?")}</span>
            {list.map((c) => (
              <button key={c.id} className={`${row} border-t border-line first-of-type:border-t-0`} onClick={() => { setCtx(c.id); setTopic(null); setFlags([]); }}>
                <Icon name={c.icon} className="text-accent" />
                <span><b className="block text-[14.5px]">{L(c.label)}</b>{c.sub && <small className="text-muted">{c.sub}</small>}</span>
                <span className="text-accent">→</span>
              </button>
            ))}
          </section>
          <p className="note changed">{x("숨쉬기 어렵거나 의식이 흐려지면 앱보다 먼저 119에 전화하세요.", "Jika sulit bernapas atau kesadaran menurun, telepon 119 lebih dulu.")}</p>
        </>
      )}

      {ctx && !topic && (
        <section className="card gap-0">
          <span className="eyebrow mb-1">{L(ctx.label)} · {x("어떤 문제인가요?", "Apa masalahnya?")}</span>
          {TOPICS.filter((t) => t.for.includes(ctx.kind)).map((t) => (
            <button key={t.id} className={`${row} border-t border-line first-of-type:border-t-0`} onClick={() => setTopic(t.id)}>
              <Icon name={t.symptom ? "surgery" : "consult"} className={t.symptom ? "text-chg" : "text-accent"} />
              <b className="text-[14.5px]">{L(t.title)}</b>
              <span className="text-accent">→</span>
            </button>
          ))}
        </section>
      )}

      {ctx && topic && (
        <>
          <section className="card">
            <span className="eyebrow">{L(ctx.label)}</span>
            <h2 className="text-lg font-bold">{L(topic.title)}</h2>
            <p className="text-[14.5px]">{L(topic.answer)}</p>
            {selfHref && <Link className="btn btn-ghost" href={selfHref}>{L(topic.link!.label)} →</Link>}
          </section>
          <form className="card" onSubmit={submit}>
            <b>{x("그래도 도움이 필요하면 컨시어지에게 남겨 주세요", "Masih butuh bantuan? Tulis untuk concierge")}</b>
            {topic.symptom && (
              <fieldset className="grid gap-2">
                <legend className="mb-1 text-sm font-semibold">{x("지금 이런 증상이 있나요?", "Apakah ada gejala ini sekarang?")}</legend>
                {RED_FLAGS.map((f) => (
                  <label key={f.id} className={`radio ${flags.includes(f.id) ? "border-chg bg-chg-soft" : ""}`}>
                    <input type="checkbox" checked={flags.includes(f.id)} onChange={(e) => setFlags((l) => (e.target.checked ? [...l, f.id] : l.filter((y) => y !== f.id)))} /> {L(f.label)}
                  </label>
                ))}
              </fieldset>
            )}
            {urgent && (
              <div className="grid gap-1.5 rounded-[10px] bg-chg px-3 py-2.5 text-white">
                <b>{x("긴급으로 접수됩니다", "Akan diproses sebagai darurat")}</b>
                <p className="text-[13.5px]">{x("당직 컨시어지와 집도 병원에 바로 알립니다. 기다리는 동안 상태가 나빠지면 전화하세요.", "Concierge jaga dan klinik operasi langsung diberi tahu. Jika memburuk sambil menunggu, segera telepon.")}</p>
                <p className="text-[13.5px] font-semibold">{x("병원 24시간 당직 (예시)", "Jaga klinik 24 jam (contoh)")}: +82-2-000-0000 · {x("구급", "Ambulans")}: 119</p>
              </div>
            )}
            <label className="field">{x("무슨 일인지 적어 주세요", "Ceritakan apa yang terjadi")}<textarea name="text" rows={3} maxLength={1000} required={!urgent} placeholder={x("예: 오른쪽 눈 붓기가 어제보다 심해졌어요", "Contoh: bengkak mata kanan lebih parah dari kemarin")} /></label>
            <button className={`btn ${urgent ? "btn-primary !bg-chg" : "btn-primary"}`} type="submit" disabled={busy}>{urgent ? x("긴급 문의 보내기", "Kirim permintaan darurat") : x("문의 보내기", "Kirim pertanyaan")}</button>
            <p className="text-[12.5px] text-muted">{urgent ? x("긴급 문의는 10분 안에 첫 답변을 목표로 합니다 (예시).", "Target jawaban pertama untuk darurat: 10 menit (contoh).") : x("보통 4시간 안에 답변합니다 (예시). 답변은 WhatsApp과 이 화면으로 옵니다.", "Biasanya dijawab dalam 4 jam (contoh). Jawaban masuk lewat WhatsApp dan layar ini.")}</p>
          </form>
        </>
      )}
    </>
  );
}

export default function HelpPage() {
  const { data } = useApp();
  if (!data) return <Loading />;
  return <Suspense fallback={<Loading />}><Help data={data} /></Suspense>;
}
