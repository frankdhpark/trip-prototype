"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { dateLabel, idr, krw } from "@/components/format";
import { CancelBox, FreeCancel, PolicyBox, RatingLine, Receipt, ReviewList, Stars } from "@/components/commerce";
import { Back, Loading } from "@/components/ui";
import { useState } from "react";
import { LEVELS } from "@/lib/seed";
import { P, hm } from "@/lib/time";
import { CART_CHIP, ItemChip } from "../../reco/[cat]/page";

export default function ItemPage() {
  const { id } = useParams<{ id: string }>();
  const { data, t, L, x, lang, send, toast, preset } = useApp();
  const [stars, setStars] = useState(0);
  if (!data) return <Loading />;
  const it = data.items.find((i) => i.id === id);
  if (!it) return <Back href="/home" label={t("home")} />;
  const st = it.entry?.status;
  const amount = it.entry?.amount ?? it.price;
  const act = async (action: string, done?: string) => { if ((await send("/api/bookings", "POST", { itemId: it.id, action, preset })) && done) toast(done); };
  const used = P(data.now) >= P(it.at);
  const review = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (await send("/api/reviews", "POST", { itemId: it.id, stars, text: new FormData(e.currentTarget).get("text"), preset })) toast(x("후기를 남겼습니다. 고마워요!", "Terima kasih atas ulasan Anda!"));
  };
  const top = st ? CART_CHIP[st] ?? "pending" : "";
  return (
    <>
      <Back href={`/reco/${it.cat}`} label={t("back")} />
      <section className={`card card-top ${top}`}>
        <div className="flex items-start justify-between gap-2"><h1 className="text-[21px] leading-snug font-bold">{L(it.name)}</h1><ItemChip entry={it.entry} /></div>
        <RatingLine r={it.rating} />
        {it.locked && <p className="note pending">{st ? t("recheck") : t("lockedNote")}</p>}
        <p className="text-[14.5px]"><b className="mr-1 text-xs tracking-wide text-accent uppercase">{t("why")}</b>{L(it.reason)}</p>
        <dl className="dl">
          <dt>{t("dateLbl")}</dt>
          <dd>
            {dateLabel(lang, P(it.at))}{it.cat !== "hotel" && ` · ${hm(P(it.at))} ${t("kst")}`}
            {it.cat === "trip" && <span className="block text-muted">{t("dayAfter").replace("{d}", String(it.dayAfter))}{it.level ? ` · ${L(LEVELS[it.level])}` : ""}</span>}
          </dd>
          <dt>{t("where")}</dt><dd>{L(it.place)}</dd>
          <dt>{t("forLbl")}</dt><dd>{L(it.unit)}</dd>
          <dt>{st === "payable" || st === "paid" || st === "refunded" ? t("total") : t("price")}</dt>
          <dd><b>{krw(amount)}</b><span className="block text-muted">{t("approx")} {idr(amount)}</span></dd>
        </dl>
        <ul className="grid list-disc gap-1.5 pl-5">{it.facts.map((f) => <li key={f.id}>{L(f)}</li>)}</ul>
        {(!st || st === "saved" || st === "requested" || st === "payable") && <FreeCancel kind={it.cat} at={it.at} />}
      </section>

      {!st && (it.locked
        ? <button className="btn btn-wa" onClick={() => toast(t("demoOnly"))}>{t("askConcierge")}</button>
        : <button className="btn btn-primary" onClick={() => act("save", t("addedToast"))}>{t("addPlan")}</button>)}
      {st === "saved" && (
        <>
          <p className="note">{t("savedNote")}</p>
          <PolicyBox kind={it.cat} at={it.at} />
          <button className="btn btn-primary" onClick={() => act("request", t("reqToast"))}>{t("reqBook")}</button>
          <button className="btn btn-ghost" onClick={() => act("remove")}>{t("remove")}</button>
        </>
      )}
      {st === "requested" && <p className="note pending">{t("reqNote")}</p>}
      {st === "payable" && (
        <>
          <p className="note">{t("payableNote")} {it.entry?.memo}</p>
          <Link className="btn btn-primary" href={`/pay/${it.id}`}>{t("payNow")} · {krw(amount)}</Link>
        </>
      )}
      {st === "paid" && (
        <>
          <p className="note ok">{t("paidNote")}</p>
          <Receipt p={it.entry!} amount={amount} label={L(it.name)} />
          <CancelBox kind={it.cat} at={it.at} paid={amount} onCancel={() => act("cancel", x("취소했습니다. 환불은 3~5영업일 안에 들어갑니다.", "Dibatalkan. Refund masuk dalam 3–5 hari kerja."))} />
          {used && !it.reviewed && (
            <form className="card" onSubmit={review}>
              <b>{x("이용은 어떠셨나요?", "Bagaimana pengalaman Anda?")}</b>
              <div role="radiogroup" aria-label={x("별점", "Bintang")} className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n}`} className="cursor-pointer" onClick={() => setStars(n)}><Stars n={n <= stars ? 1 : 0} size={30} /></button>)}
              </div>
              <label className="field">{x("다음 환자에게 남길 한 줄 (선택)", "Satu kalimat untuk pasien berikutnya (opsional)")}<textarea name="text" rows={2} maxLength={300} /></label>
              <button className="btn btn-primary" type="submit" disabled={!stars}>{x("후기 남기기", "Kirim ulasan")}</button>
            </form>
          )}
          {!used && <p className="text-[13px] text-muted">{x("이용이 끝나면 여기서 후기를 남길 수 있습니다.", "Setelah selesai, Anda bisa memberi ulasan di sini.")}</p>}
          {it.reviewed && <p className="note ok">{x("후기를 남겨 주셨습니다.", "Anda sudah memberi ulasan.")}</p>}
        </>
      )}
      {st === "refunded" && (
        <>
          <p className="note changed">{x(`예약을 취소했습니다. ${krw(it.entry?.refund ?? 0)}을 3~5영업일 안에 돌려드립니다.`, `Pemesanan dibatalkan. ${krw(it.entry?.refund ?? 0)} dikembalikan dalam 3–5 hari kerja.`)}</p>
          <Receipt p={it.entry!} amount={amount} label={L(it.name)} />
        </>
      )}
      <ReviewList list={it.reviews} />
      <Link className="btn btn-ghost" href={`/help?ctx=${it.id}`}>{x("이 예약에 대해 문의하기", "Tanya tentang pemesanan ini")}</Link>
      {st === "declined" && (
        <>
          <p className="note changed">{t("declinedNote")} {it.entry?.memo}</p>
          <button className="btn btn-ghost" onClick={() => act("remove")}>{t("remove")}</button>
        </>
      )}
    </>
  );
}
