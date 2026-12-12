"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { FreeCancel, RatingLine } from "@/components/commerce";
import { TAGS } from "@/lib/reco";
import { dateLabel, idr, krw } from "@/components/format";
import { Back, Chip, Icon, Loading } from "@/components/ui";
import { LEVELS } from "@/lib/seed";
import { P } from "@/lib/time";
import type { CartEntry, Status } from "@/lib/types";

export const CART_CHIP: Record<string, Status> = { saved: "draft", requested: "pending", payable: "pay", paid: "confirmed" };

export function ItemChip({ entry }: { entry?: CartEntry }) {
  const { lang } = useApp();
  if (!entry) return null;
  if (entry.status === "refunded") return <Chip status="done" label={lang === "ko" ? "취소·환불" : "Dibatalkan"} />;
  return CART_CHIP[entry.status] ? <Chip status={CART_CHIP[entry.status]} /> : <Chip status="done" label={lang === "ko" ? "불가" : "Tidak tersedia"} />;
}

export default function RecoPage() {
  const { cat } = useParams<{ cat: string }>();
  const { data, t, L, x, lang } = useApp();
  const [halalPick, setHalal] = useState<boolean | null>(null);
  const [sort, setSort] = useState<"match" | "rating" | "price">("match");
  if (!data) return <Loading />;
  const c = data.cats.find((x) => x.id === cat);
  if (!c || !c.open) return <Back href="/home" label={t("home")} />;
  const halal = halalPick ?? data.prefs.halal;
  const key = { match: (i: (typeof data.items)[number]) => -i.match.score, rating: (i: (typeof data.items)[number]) => -i.rating.avg, price: (i: (typeof data.items)[number]) => i.price }[sort];
  const list = data.items.filter((i) => i.cat === cat && (!halal || i.halal)).sort((a, b) => Number(a.locked) - Number(b.locked) || key(a) - key(b));
  const p = data.prefs;
  const budget = { low: x("알뜰", "Hemat"), mid: x("보통", "Sedang"), high: x("여유", "Premium") }[p.budget];
  const level = data.today.level;
  return (
    <>
      <header className="flex flex-col gap-1">
        <Back href="/home" label={t("home")} />
        <h1 className="text-[22px] font-bold"><Icon name={c.icon} className="text-accent" /> {L(c.title)}</h1>
        <p className="text-muted">{L(c.sub)}</p>
      </header>
      {cat === "trip" && (
        <>
          <p className="note">{t("dayAfter").replace("{d}", String(data.today.dayAfter))}{level > 0 && ` · ${L(LEVELS[level])}`}. {t("ruleNote")}</p>
          {level === 0 && <p className="note pending">{t("restNote")}</p>}
        </>
      )}
      <Link href={`/prefs?back=/reco/${cat}`} className="flex items-center justify-between gap-2 rounded-xl bg-accent-soft px-3.5 py-2.5 text-[13.5px] text-inherit no-underline">
        <span>{p.set ? <><b>{x("내 취향", "Preferensi saya")}</b> · {[p.halal && "Halal", budget, ...p.likes.map((g) => L(TAGS[g]))].filter(Boolean).join(" · ")}</> : <b>{x("취향을 알려 주면 맞춤 순서로 보여 드려요", "Beri tahu preferensi Anda untuk urutan yang sesuai")}</b>}</span>
        <span className="font-semibold text-accent">{p.set ? x("바꾸기", "Ubah") : x("설정", "Atur")} →</span>
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={halal} onChange={(e) => setHalal(e.target.checked)} /> {t("halalOnly")}</label>
        <select aria-label={x("정렬", "Urutkan")} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="rounded-lg border border-line bg-white px-2 py-1">
          <option value="match">{x("나에게 맞는 순", "Paling cocok")}</option>
          <option value="rating">{x("평점 높은 순", "Rating tertinggi")}</option>
          <option value="price">{x("가격 낮은 순", "Harga terendah")}</option>
        </select>
      </div>
      {list.map((it) => (
        <Link key={it.id} href={`/item/${it.id}`} className={`card gap-1.5 text-inherit no-underline ${it.locked ? "opacity-70" : ""}`}>
          <div className="flex items-start justify-between gap-2"><h2 className="text-[17px] font-bold">{L(it.name)}</h2><ItemChip entry={it.entry} /></div>
          <p className="text-muted">{L(it.place)}{it.cat === "trip" && ` · ${dateLabel(lang, P(it.at))}`}</p>
          <RatingLine r={it.rating} />
          {!it.locked && p.set && (
            <p className="flex flex-wrap items-center gap-1 text-[12px]">
              <span className="rounded-full bg-ink px-2 py-0.5 font-bold text-white">{x(`맞춤 ${it.match.score}%`, `Cocok ${it.match.score}%`)}</span>
              {it.match.reasons.map((r) => <span key={r.ko} className="rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent">{L(r)}</span>)}
            </p>
          )}
          {it.locked ? <p className="note pending">{t("lockedNote")}</p> : <p className="text-[14.5px]"><b className="mr-1 text-xs tracking-wide text-accent uppercase">{t("why")}</b>{L(it.reason)}</p>}
          <p className="text-sm"><b className="text-base">{krw(it.price)}</b> <span className="text-muted">{t("approx")} {idr(it.price)} · {L(it.unit)}</span></p>
          {!it.locked && !it.entry && <FreeCancel kind={it.cat} at={it.at} />}
        </Link>
      ))}
      <p className="text-[13px] text-muted">{t("rateNote")}</p>
    </>
  );
}
