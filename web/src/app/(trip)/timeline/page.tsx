"use client";

import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { dayLabel, localOf } from "@/components/format";
import { Back, Chip, Icon, Loading } from "@/components/ui";
import { hm, iso } from "@/lib/time";
import type { ViewEvent } from "@/lib/types";

export default function TimelinePage() {
  const { data, t, L, lang } = useApp();
  if (!data) return <Loading />;
  const groups = new Map<string, ViewEvent[]>();
  for (const ev of data.events) {
    const k = iso(localOf(ev));
    groups.set(k, [...(groups.get(k) ?? []), ev]);
  }
  return (
    <>
      <header className="flex flex-col gap-1"><Back href="/home" label={t("home")} /><h1 className="text-[22px] font-bold">{t("timeline")}</h1></header>
      <details className="rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm">
        <summary className="cursor-pointer font-semibold">{t("legend")}</summary>
        <p className="mt-2"><Chip status="confirmed" /> {t("lConfirmed")}</p>
        <p className="mt-2"><Chip status="pending" /> {t("lPending")}</p>
        <p className="mt-2"><Chip status="changed" /> {t("lChanged")}</p>
      </details>
      {[...groups.entries()].map(([day, list]) => (
        <div key={day}>
          <h3 className="mx-0.5 mt-1.5 mb-2 text-sm font-semibold text-muted">{dayLabel(lang, day)}</h3>
          {list.map((ev) => (
            <Link key={ev.id} href={ev.href ?? `/event/${ev.id}`} className={`mb-2 grid grid-cols-[62px_1fr_auto] items-center gap-2.5 rounded-xl border border-line bg-white px-3 py-2.5 text-inherit no-underline ${ev.past ? "opacity-55" : ""}`}>
              <div><b className="block text-[17px]">{ev.timeTbd ? "--.--" : hm(localOf(ev))}</b><small className="block text-[12.5px] text-muted">{ev.timeTbd ? t("tbd") : ev.tz === "WIB" ? "WIB" : "KST"}</small></div>
              <div><b className="block text-[15px] leading-snug"><Icon name={ev.type} className="text-muted" /> {L(ev.title)}</b><small className="block text-[12.5px] text-muted">{L(ev.place)}</small></div>
              {ev.past ? <Chip status="done" label={t("past")} /> : <Chip status={ev.status} />}
            </Link>
          ))}
        </div>
      ))}
    </>
  );
}
