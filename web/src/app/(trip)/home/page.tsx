"use client";

import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { dayLabel, dateLabel, localOf, times } from "@/components/format";
import { Chip, Icon, Loading } from "@/components/ui";

export default function HomePage() {
  const { data, t, L, x, lang } = useApp();
  if (!data) return <Loading />;
  const next = data.events.find((e) => e.id === data.nextId);
  const tm = next ? times(next, t) : null;
  const s = data.tripStatus;
  const status = s.kind === "before" ? `${s.n}${lang === "ko" ? "" : " "}${t("dMinus")}` : s.kind === "after" ? t("tripDone") : `${t("dDay")}${s.n}${t("dOf")}`;
  const careCount = data.products.filter((p) => p.slots.length).length;
  return (
    <>
      <header>
        <p className="text-muted">{t("hello")}, {data.trip.name}</p>
        <h1 className="mt-0.5 mb-2 text-2xl leading-tight font-bold">{t("tripTo")} {L(data.trip.city)}</h1>
        <p className="inline-block rounded-full bg-accent-soft px-2.5 py-0.5 text-[13px] font-semibold text-accent">{status}</p>
      </header>

      {next && tm && (
        <section className={`card card-top ${next.status}`}>
          <div className="flex items-start justify-between gap-2"><span className="eyebrow">{t("next")}</span><Chip status={next.status} /></div>
          <h2 className="text-xl leading-snug font-bold"><Icon name={next.type} /> {L(next.title)}</h2>
          <p className="text-[19px] font-bold">{dateLabel(lang, localOf(next))} · {tm.main}</p>
          {tm.sub && <p className="text-muted">{tm.sub}</p>}
          <dl className="dl">
            <dt>{t("where")}</dt><dd>{L(next.place)}</dd>
            {next.who && <><dt>{t("who")}</dt><dd>{L(next.who)}</dd></>}
          </dl>
          {next.pendingNote && <p className="note pending">{L(next.pendingNote)}</p>}
          <Link className="btn btn-primary" href={next.href ?? `/event/${next.id}`}>{t("seeDetail")}</Link>
        </section>
      )}

      <section className="card">
        <span className="eyebrow">{t("today")}</span>
        <ul className="grid list-disc gap-1.5 pl-5">{data.checklist.map((x) => <li key={x.id}>{L(x)}</li>)}</ul>
      </section>

      {data.tickets.filter((k) => k.unread).map((k) => <Link key={k.id} className="banner" href={`/help/${k.id}`}>{x(`컨시어지 답변이 도착했습니다 (${k.id})`, `Concierge sudah menjawab (${k.id})`)} →</Link>)}
      {data.payableItemId && <Link className="banner" href={`/pay/${data.payableItemId}`}>{t("payBanner")} →</Link>}
      <section className="card">
        <span className="eyebrow">{t("recoTitle")}</span>
        <div className="divide-y divide-line">
          {data.cats.map((c) => {
            const right = c.open ? `${c.count} ${t("options")} →` : c.closed ? t("closed") : `${t("opensOn")} ${dayLabel(lang, c.opens!)}`;
            const inner = (
              <>
                <Icon name={c.icon} className="text-accent" />
                <span><b className="block text-[15px]">{L(c.title)}</b><small className="text-[12.5px] text-muted">{L(c.sub)}</small></span>
                <span className={`max-w-[110px] text-right text-[12.5px] ${c.open ? "font-semibold text-accent" : "text-muted"}`}>{right}</span>
              </>
            );
            const cls = "grid grid-cols-[28px_1fr_auto] items-center gap-2.5 py-2.5 text-inherit no-underline";
            return c.open ? <Link key={c.id} className={cls} href={`/reco/${c.id}`}>{inner}</Link> : <div key={c.id} className={`${cls} opacity-60`}>{inner}</div>;
          })}
        </div>
      </section>

      {s.kind !== "after" && (
        <>
          {data.quotedLeadId && <Link className="banner" href={`/care/${data.quotedLeadId}`}>{t("quoteTitle")} →</Link>}
          <section className="card">
            <span className="eyebrow">{t("careTitle")}</span>
            <Link className="grid grid-cols-[28px_1fr_auto] items-center gap-2.5 text-inherit no-underline" href="/care">
              <Icon name="sparkle" className="text-accent" />
              <b className="text-[15px]">{t("careSub")}</b>
              <span className="text-[12.5px] font-semibold text-accent">{careCount} {t("options")} →</span>
            </Link>
          </section>
        </>
      )}

      <Link className="btn btn-ghost" href="/timeline">{t("timeline")} →</Link>
      <Link className="btn btn-wa" href="/help">{t("help")}</Link>
    </>
  );
}
