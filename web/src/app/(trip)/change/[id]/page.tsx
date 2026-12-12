"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { dateLabel, localOf, times } from "@/components/format";
import { Back, Loading } from "@/components/ui";
import type { ChangeKind } from "@/lib/types";

export default function ChangePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, t, L, lang, send, toast } = useApp();
  const [picked, setPicked] = useState<ChangeKind | null>(null);
  if (!data) return <Loading />;
  const ev = data.events.find((e) => e.id === id);
  if (!ev?.changeable) return <Back href="/home" label={t("home")} />;
  const kind = picked && ev.changeable.includes(picked) ? picked : ev.changeable[0];
  const labels: Record<ChangeKind, string> = { flight: t("kFlight"), time: t("kTime"), companion: t("kCompanion") };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget));
    if (await send("/api/requests", "POST", { ...fd, eventId: ev.id, kind })) {
      toast(t("sent"));
      router.push(`/event/${ev.id}`);
    }
  };

  return (
    <>
      <header className="flex flex-col gap-1"><Back href={`/event/${ev.id}`} label={t("back")} /><h1 className="text-[22px] font-bold">{t("changeTitle")}</h1></header>
      <form className="card" onSubmit={submit}>
        <p className="text-muted">{t("changeFor")}: <b>{L(ev.title)}</b> · {dateLabel(lang, localOf(ev))} {times(ev, t).main}</p>
        <div className="grid gap-2">
          {ev.changeable.map((k) => (
            <label key={k} className="radio"><input type="radio" name="kindPick" checked={k === kind} onChange={() => setPicked(k)} /> {labels[k]}</label>
          ))}
        </div>
        {kind === "flight" && (
          <>
            <label className="field">{t("fFlightNo")}<input name="flightNo" required placeholder="XX 000" /></label>
            <label className="field">{t("fFlightAt")}<input name="newAt" type="datetime-local" required defaultValue={ev.flightAt ?? ev.at} /></label>
          </>
        )}
        {kind === "time" && <label className="field">{t("fTime")}<input name="newAt" type="datetime-local" required defaultValue={ev.at} /></label>}
        {kind === "companion" && <label className="field">{t("fCompanions")}<input name="companions" type="number" min={0} max={6} required defaultValue={data.trip.companions} /></label>}
        <label className="field">{t("fNote")}<textarea name="note" rows={2} /></label>
        <p className="text-[13px] text-muted">{t("changeHint")}</p>
        <button className="btn btn-primary" type="submit">{t("send")}</button>
      </form>
    </>
  );
}
