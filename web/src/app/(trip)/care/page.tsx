"use client";

import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { dayLabel, krw } from "@/components/format";
import { Back, Chip, Loading } from "@/components/ui";
import { DOWNTIME, HOSPITALS } from "@/lib/seed";
import type { Lead, Status, ViewProduct } from "@/lib/types";

export const LEAD_CHIP: Record<string, Status> = { requested: "pending", quoted: "pay", booked: "confirmed" };
export const range = (p: ViewProduct) => `${krw(p.min)} – ${krw(p.max)}`;

export function LeadChip({ lead }: { lead?: Lead }) {
  const { t, lang } = useApp();
  if (!lead) return null;
  if (lead.status === "quoted") return <Chip status="pay" label={t("quoteChip")} />;
  if (lead.status === "refunded") return <Chip status="done" label={lang === "ko" ? "취소·환불" : "Dibatalkan"} />;
  if (lead.status === "declined") return <Chip status="done" label={lang === "ko" ? "불가" : "Tidak tersedia"} />;
  return <Chip status={LEAD_CHIP[lead.status]} />;
}

export function Hospital({ p }: { p: ViewProduct }) {
  const { L } = useApp();
  return <>{p.hospitalName ?? L(HOSPITALS[p.hospital])}</>;
}

export function Avail({ p }: { p: ViewProduct }) {
  const { t, lang } = useApp();
  if (p.slots.length) return <p className="text-sm"><b className="text-accent">{t("canOn")}</b> {p.slots.map((d) => dayLabel(lang, d)).join(" · ")}</p>;
  return <p className="text-sm text-muted">{t("noDate")} {p.home ? t("atHome") : t("nextVisit")}</p>;
}

export default function CarePage() {
  const { data, t, L } = useApp();
  if (!data) return <Loading />;
  const list = [...data.products].sort((a, b) => Number(!a.slots.length) - Number(!b.slots.length));
  return (
    <>
      <header className="flex flex-col gap-1"><Back href="/home" label={t("home")} /><h1 className="text-[22px] font-bold">{t("careTitle")}</h1></header>
      <p className="note">{t("careNote")}</p>
      {list.map((p) => (
        <Link key={p.id} href={`/care/${p.id}`} className={`card gap-1.5 text-inherit no-underline ${p.slots.length ? "" : "opacity-70"}`}>
          <div className="flex items-start justify-between gap-2"><h2 className="text-[17px] font-bold">{L(p.name)}</h2><LeadChip lead={p.lead} /></div>
          <p className="text-muted"><Hospital p={p} /></p>
          <p className="text-muted">{p.minutes} {t("minutesLbl")} · {L(DOWNTIME[p.down])}</p>
          <Avail p={p} />
          <p className="font-bold">{range(p)}</p>
        </Link>
      ))}
      <p className="text-[13px] text-muted">{t("exampleRule")} {t("rateNote")}</p>
    </>
  );
}
