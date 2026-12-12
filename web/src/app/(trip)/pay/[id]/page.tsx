"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { PayMethods, PolicyBox, PriceBreakdown } from "@/components/commerce";
import { dateLabel } from "@/components/format";
import { Back, Loading } from "@/components/ui";
import { P } from "@/lib/time";
import type { PayMethod } from "@/lib/types";

// 모의 결제 화면. 실제 결제는 일어나지 않습니다.
// 벤치마크: 결제 전에 수수료까지 합친 총액(Airbnb), 현지 결제 수단(Uber·Grab), 취소 규정을 한 화면에 둡니다.
export default function PayPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, t, L, lang, send, toast, preset } = useApp();
  const [method, setMethod] = useState<PayMethod>("qris");
  if (!data) return <Loading />;
  const it = data.items.find((i) => i.id === id);
  if (!it || it.entry?.status !== "payable") return <Back href={`/item/${id}`} label={t("back")} />;
  const amount = it.entry.amount ?? it.price;
  const pay = async () => {
    if (await send("/api/bookings", "POST", { itemId: it.id, action: "pay", method, preset })) { toast(t("paidToast")); router.push(`/item/${it.id}`); }
  };
  return (
    <>
      <header className="flex flex-col gap-1"><Back href={`/item/${it.id}`} label={t("back")} /><h1 className="text-[22px] font-bold">{t("payTitle")}</h1></header>
      <section className="card">
        <h2 className="text-xl font-bold">{L(it.name)}</h2>
        <p className="text-muted">{dateLabel(lang, P(it.at))} · {L(it.unit)}</p>
        <PriceBreakdown label={L(it.name)} amount={amount} method={method} />
        <p className="text-[13px] text-muted">{t("rateNote")}</p>
      </section>
      <section className="card"><PayMethods value={method} onChange={setMethod} /></section>
      <PolicyBox kind={it.cat} at={it.at} />
      <button className="btn btn-primary" onClick={pay}>{t("payBtn")}</button>
      <p className="text-[13px] text-muted">{t("payDemo")}</p>
    </>
  );
}
