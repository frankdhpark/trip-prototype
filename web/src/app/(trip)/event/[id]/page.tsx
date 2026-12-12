"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { dateLabel, localOf, times } from "@/components/format";
import { Back, Chip, Icon, Loading } from "@/components/ui";
import { P, hm } from "@/lib/time";

export default function EventPage() {
  const { id } = useParams<{ id: string }>();
  const { data, t, L, lang, toast, verified, setVerified } = useApp();
  const [modal, setModal] = useState(false);
  if (!data) return <Loading />;
  const ev = data.events.find((e) => e.id === id);
  if (!ev) return <Back href="/timeline" label={t("timeline")} />;
  const tm = times(ev, t);
  const prev = ev.prevAt ? { ...ev, at: ev.prevAt } : null;

  const verify = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (new FormData(e.currentTarget).get("dob") === data.trip.dob) { setVerified(true); setModal(false); }
    else toast(t("verifyErr"));
  };

  return (
    <>
      <Back href="/timeline" label={t("timeline")} />
      <section className={`card card-top ${ev.status}`}>
        <div className="flex items-start justify-between gap-2"><h1 className="text-[21px] leading-snug font-bold"><Icon name={ev.type} /> {L(ev.title)}</h1><Chip status={ev.status} /></div>
        {ev.pendingNote && <p className="note pending">{L(ev.pendingNote)}</p>}
        {ev.status === "changed" && <p className="note changed">{prev && `${t("was")}: ${dateLabel(lang, localOf(prev))} · ${times(prev, t).main}. `}{L(ev.changeNote)}</p>}
        <dl className="dl">
          <dt>{t("when")}</dt><dd><b>{dateLabel(lang, localOf(ev))} · {tm.main}</b>{tm.sub && <span className="block text-muted">{tm.sub}</span>}</dd>
          <dt>{t("where")}</dt><dd>{L(ev.place)}</dd>
          {ev.who && <><dt>{t("who")}</dt><dd>{L(ev.who)}</dd></>}
          {ev.flightNo && <><dt>{t("flight")}</dt><dd>{ev.flightNo}{ev.flightAt && ` · ${ev.id === "p3" ? t("departs") : t("lands")} ${hm(P(ev.flightAt))} ${t("kst")}`}</dd></>}
          {ev.vehicle && <><dt>{t("vehicle")}</dt><dd>{L(ev.vehicle)}</dd></>}
          {ev.sensitive && <><dt>{t("procedure")}</dt><dd>{verified ? L(data.trip.procedure) : <>•••••• <button className="cursor-pointer text-accent underline" onClick={() => setModal(true)}>{t("show")}</button></>}</dd></>}
        </dl>
        {ev.note && <p className="note">{L(ev.note)}</p>}
      </section>
      {ev.type === "pickup" && <button className="btn btn-wa" onClick={() => toast(t("demoOnly"))}>{t("contact")}</button>}
      {ev.changeable && !ev.past && <Link className="btn btn-ghost" href={`/change/${ev.id}`}>{t("askChange")}</Link>}

      {modal && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-ink/50 p-5">
          <form className="card w-full max-w-[360px]" onSubmit={verify}>
            <h2 className="text-xl font-bold">{t("verifyTitle")}</h2>
            <p className="text-muted">{t("verifyBody")}</p>
            <label className="field"><input type="date" name="dob" required /></label>
            <p className="text-[13px] text-muted">Demo: {data.trip.dob}</p>
            <div className="flex gap-2"><button className="btn btn-primary" type="submit">{t("verifyBtn")}</button><button className="btn btn-ghost" type="button" onClick={() => setModal(false)}>{t("cancel")}</button></div>
          </form>
        </div>
      )}
    </>
  );
}
