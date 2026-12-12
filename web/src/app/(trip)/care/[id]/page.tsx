"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { CancelBox, PayMethods, PolicyBox, PriceBreakdown, Receipt } from "@/components/commerce";
import { dateLabel, dayLabel, idr, krw } from "@/components/format";
import { Back, Loading } from "@/components/ui";
import { DOWNTIME } from "@/lib/seed";
import { DAY, P, hm } from "@/lib/time";
import type { PayMethod } from "@/lib/types";
import { Avail, Hospital, LeadChip, range } from "../page";

export default function CareItemPage() {
  const { id } = useParams<{ id: string }>();
  const { data, t, L, x, lang, send, toast, preset } = useApp();
  const [method, setMethod] = useState<PayMethod>("qris");
  if (!data) return <Loading />;
  const p = data.products.find((x) => x.id === id);
  if (!p) return <Back href="/care" label={t("careTitle")} />;
  const l = p.lead;
  const dayN = (d: string) => Math.round((Date.parse(d) - Date.parse(data.surgeryDate)) / DAY) - data.delay;
  const act = async (action: string, done?: string, date?: string) => { if ((await send("/api/leads", "POST", { productId: p.id, action, date, method, preset })) && done) toast(done); };
  const request = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); act("request", t("consultSent"), String(new FormData(e.currentTarget).get("date") ?? "")); };

  return (
    <>
      <Back href="/care" label={t("careTitle")} />
      <section className={`card card-top ${l && l.status !== "booked" ? "pending" : ""}`}>
        <div className="flex items-start justify-between gap-2"><h1 className="text-[21px] leading-snug font-bold">{L(p.name)}</h1><LeadChip lead={l} /></div>
        {L(p.desc) && <p>{L(p.desc)}</p>}
        <dl className="dl">
          <dt>{t("hospitalLbl")}</dt><dd><Hospital p={p} /></dd>
          <dt>{t("durationLbl")}</dt><dd>{p.minutes} {t("minutesLbl")} · {L(DOWNTIME[p.down])}</dd>
          <dt>{t("priceRange")}</dt><dd><b>{range(p)}</b></dd>
        </dl>
        {!l && <Avail p={p} />}
      </section>

      {!l && (p.slots.length ? (
        <form className="card" onSubmit={request}>
          <b>{t("pickDate")}</b>
          <div className="grid gap-2">
            {p.slots.map((d, i) => (
              <label key={d} className="radio"><input type="radio" name="date" value={d} defaultChecked={i === 0} /> {dayLabel(lang, d)} · {t("dayAfter").replace("{d}", String(dayN(d)))}</label>
            ))}
          </div>
          <p className="text-[13px] text-muted">{t("priceAfter")}{!p.same && ` ${t("leadCross")}`}</p>
          <button className="btn btn-primary" type="submit">{t("askConsult")}</button>
        </form>
      ) : (
        <button className="btn btn-wa" onClick={() => toast(t("demoOnly"))}>{p.home ? t("askHome") : t("askConcierge")}</button>
      ))}

      {l?.status === "requested" && (
        <>
          <p className="note pending">{t("leadPending")}{!p.same && ` ${t("leadCross")}`}</p>
          <button className="btn btn-ghost" onClick={() => act("remove")}>{t("cancel")}</button>
        </>
      )}
      {l?.status === "quoted" && l.at && (
        <section className="card">
          <span className="eyebrow">{t("quoteTitle")}</span>
          <dl className="dl">
            <dt>{t("when")}</dt><dd><b>{dateLabel(lang, P(l.at))} · {hm(P(l.at))} {t("kst")}</b></dd>
            <dt>{t("total")}</dt><dd><b>{krw(l.amount ?? 0)}</b><span className="block text-muted">{t("approx")} {idr(l.amount ?? 0)}</span></dd>
            <dt>{t("deposit")}</dt><dd><b>{krw(l.deposit ?? 0)}</b></dd>
          </dl>
          {l.memo && <p className="note">{l.memo}</p>}
          <PriceBreakdown label={x("오늘 낼 예약금", "Deposit hari ini")} amount={l.deposit ?? 0} method={method} />
          <p className="text-[13px] text-muted">{x(`나머지 ${krw((l.amount ?? 0) - (l.deposit ?? 0))}은 시술 당일 병원에서 냅니다.`, `Sisa ${krw((l.amount ?? 0) - (l.deposit ?? 0))} dibayar di klinik pada hari perawatan.`)}</p>
          <PayMethods value={method} onChange={setMethod} />
          <PolicyBox kind="lead" at={l.at} />
          <button className="btn btn-primary" onClick={() => act("pay", t("bookedToast"))}>{t("acceptPay")}</button>
          <button className="btn btn-ghost" onClick={() => act("remove")}>{t("cancel")}</button>
          <p className="text-[13px] text-muted">{t("payDemo")}</p>
        </section>
      )}
      {l?.status === "booked" && l.at && (
        <>
          <p className="note ok">{t("booked")} {dateLabel(lang, P(l.at))} · {hm(P(l.at))} {t("kst")}</p>
          <Receipt p={l} amount={l.deposit ?? 0} label={`${L(p.name)} · ${t("deposit")}`} />
          <CancelBox kind="lead" at={l.at} paid={l.deposit ?? 0} onCancel={() => act("cancel", x("취소했습니다. 예약금 환불은 3~5영업일 안에 들어갑니다.", "Dibatalkan. Refund deposit masuk dalam 3–5 hari kerja."))} />
        </>
      )}
      {l?.status === "refunded" && (
        <>
          <p className="note changed">{x(`시술 예약을 취소했습니다. 예약금 ${krw(l.refund ?? 0)}을 돌려드립니다.`, `Perawatan dibatalkan. Deposit ${krw(l.refund ?? 0)} dikembalikan.`)}</p>
          <Receipt p={l} amount={l.deposit ?? 0} label={`${L(p.name)} · ${t("deposit")}`} />
        </>
      )}
      {l && <Link className="btn btn-ghost" href={`/help?ctx=${p.id}`}>{x("이 시술에 대해 문의하기", "Tanya tentang perawatan ini")}</Link>}
      {l?.status === "declined" && (
        <>
          <p className="note changed">{t("leadDeclined")} {l.memo} {p.home && t("atHome")}</p>
          <button className="btn btn-ghost" onClick={() => act("remove")}>{t("back")}</button>
        </>
      )}
    </>
  );
}
