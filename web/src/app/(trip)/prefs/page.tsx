"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { Back, Loading } from "@/components/ui";
import { TAGS } from "@/lib/reco";
import type { Budget, Prefs, Tag } from "@/lib/types";

// 추천 취향 설정. 벤치마크: Airbnb는 가입 때 여행 취향을 묻고 목록 순서에 반영합니다.
// 여기서 고른 값으로 호텔·나들이·기념품 추천의 순서와 "맞춤 %"가 바뀝니다.
function PrefsForm({ init }: { init: Prefs }) {
  const { x, L, send, toast } = useApp();
  const router = useRouter();
  const back = useSearchParams().get("back") ?? "/home";
  const [halal, setHalal] = useState(init.halal);
  const [budget, setBudget] = useState<Budget>(init.budget);
  const [likes, setLikes] = useState<Tag[]>(init.likes);
  const toggle = (t: Tag) => setLikes((l) => (l.includes(t) ? l.filter((y) => y !== t) : [...l, t]));
  const save = async () => {
    if (await send("/api/prefs", "POST", { halal, budget, likes })) { toast(x("취향을 저장했습니다.", "Preferensi disimpan.")); router.push(back); }
  };
  const pill = (on: boolean) => `cursor-pointer rounded-full border px-3.5 py-2 text-sm font-semibold ${on ? "border-accent bg-accent text-white" : "border-line bg-white text-ink"}`;
  return (
    <>
      <header className="flex flex-col gap-1"><Back href={back} label={x("뒤로", "Kembali")} /><h1 className="text-[22px] font-bold">{x("내 취향", "Preferensi saya")}</h1><p className="text-muted">{x("회복 단계 규칙은 그대로 지키면서, 순서만 나에게 맞게 바꿉니다.", "Aturan tahap pemulihan tetap berlaku; hanya urutannya yang disesuaikan.")}</p></header>
      <section className="card">
        <b>{x("음식", "Makanan")}</b>
        <label className="radio"><input type="checkbox" checked={halal} onChange={(e) => setHalal(e.target.checked)} /> {x("할랄만 보고 싶어요", "Saya hanya mau yang halal")}</label>
      </section>
      <section className="card">
        <b>{x("예산", "Anggaran")}</b>
        <div className="flex flex-wrap gap-2">
          {([["low", x("알뜰하게", "Hemat")], ["mid", x("보통", "Sedang")], ["high", x("여유 있게", "Premium")]] as const).map(([v, label]) => (
            <button key={v} type="button" aria-pressed={budget === v} className={pill(budget === v)} onClick={() => setBudget(v)}>{label}</button>
          ))}
        </div>
      </section>
      <section className="card">
        <b>{x("관심사 (여러 개)", "Minat (boleh lebih dari satu)")}</b>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(TAGS) as Tag[]).map((g) => <button key={g} type="button" aria-pressed={likes.includes(g)} className={pill(likes.includes(g))} onClick={() => toggle(g)}>{L(TAGS[g])}</button>)}
        </div>
      </section>
      <button className="btn btn-primary" onClick={save}>{x("저장하고 추천 보기", "Simpan dan lihat rekomendasi")}</button>
      <p className="text-[13px] text-muted">{x("취향은 담당 컨시어지도 함께 봅니다. 추천 점수는 규칙으로 계산하며 AI를 부르지 않습니다.", "Preferensi juga dilihat concierge Anda. Skor dihitung dengan aturan, tanpa AI.")}</p>
    </>
  );
}

export default function PrefsPage() {
  const { data } = useApp();
  if (!data) return <Loading />;
  return <Suspense fallback={<Loading />}><PrefsForm init={data.prefs} /></Suspense>;
}
