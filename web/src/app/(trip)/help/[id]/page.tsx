"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";
import { useApp } from "@/components/AppProvider";
import { Stars } from "@/components/commerce";
import { Back, Loading } from "@/components/ui";
import { RED_FLAGS, TOPICS } from "@/lib/support";

const clock = (ts: number) => new Date(ts).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

// 문의 한 건의 대화. 해결되면 만족도(CSAT)를 묻습니다 (Uber·Airbnb 상담 뒤 평가와 같은 방식).
export default function TicketPage() {
  const { id } = useParams<{ id: string }>();
  const { data, x, L, send, toast } = useApp();
  const t = data?.tickets.find((y) => y.id === id);
  const unread = t?.unread;
  useEffect(() => { if (unread) send("/api/tickets", "POST", { id, action: "read" }); }, [unread, id, send]);
  if (!data) return <Loading />;
  if (!t) return <Back href="/help" label={x("도움말", "Bantuan")} />;
  const reply = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (await send("/api/tickets", "POST", { id, action: "reply", text: new FormData(form).get("text") })) form.reset();
  };
  const bubble = { customer: "ml-auto bg-accent text-white", agent: "bg-white border border-line", system: "mx-auto bg-chg-soft text-[#7c171c] text-center text-[13px]" };
  return (
    <>
      <header className="flex flex-col gap-1">
        <Back href="/help" label={x("도움말", "Bantuan")} />
        <h1 className="text-[20px] font-bold">{L(TOPICS.find((p) => p.id === t.topic)?.title)}</h1>
        <p className="text-[13px] text-muted">{t.id} · {L(t.ctxLabel)} · {{ open: x("컨시어지 확인 중", "Sedang dicek concierge"), answered: x("답변 도착", "Sudah dijawab"), resolved: x("해결됨", "Selesai") }[t.status]}</p>
      </header>
      {t.urgent && <p className="note changed"><b>{x("긴급 문의", "Darurat")}</b> · {t.flags.map((f) => L(RED_FLAGS.find((r) => r.id === f)?.label)).join(", ")}<br />{x("병원 24시간 당직 (예시)", "Jaga klinik 24 jam (contoh)")}: +82-2-000-0000 · 119</p>}
      <div className="grid gap-2">
        {t.msgs.map((m, i) => (
          <div key={i} className={`max-w-[85%] rounded-2xl px-3 py-2 text-[14.5px] ${bubble[m.from]}`}>
            {m.from === "agent" && <b className="block text-[12px] text-accent">Ayu · Concierge</b>}
            <p className="whitespace-pre-wrap">{m.text}</p>
            <small className={`block text-right text-[11px] ${m.from === "customer" ? "text-white/70" : "text-muted"}`}>{clock(m.ts)}</small>
          </div>
        ))}
      </div>
      {t.status !== "resolved" ? (
        <form className="card" onSubmit={reply}>
          <label className="field">{x("추가로 보낼 내용", "Tambahkan pesan")}<textarea name="text" rows={2} required maxLength={1000} /></label>
          <button className="btn btn-primary" type="submit">{x("보내기", "Kirim")}</button>
        </form>
      ) : t.csat ? (
        <p className="note ok">{x("평가해 주셔서 고맙습니다.", "Terima kasih atas penilaian Anda.")} <Stars n={t.csat} /></p>
      ) : (
        <section className="card">
          <b>{x("상담은 어떠셨나요?", "Bagaimana layanan kami?")}</b>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => <button key={n} aria-label={`${n}`} className="cursor-pointer" onClick={async () => { if (await send("/api/tickets", "POST", { id, action: "rate", csat: n })) toast(x("고맙습니다!", "Terima kasih!")); }}><Stars n={n} size={28} /></button>)}
          </div>
          <p className="text-[12.5px] text-muted">{x("별을 누르면 바로 저장됩니다. 1개는 아주 불만, 5개는 아주 만족입니다.", "Tekan bintang untuk menyimpan. 1 sangat tidak puas, 5 sangat puas.")}</p>
        </section>
      )}
    </>
  );
}
