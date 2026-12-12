"use client";

import Link from "next/link";
import { PRESETS } from "@/lib/seed";
import type { Status } from "@/lib/types";
import { notifyChange, useApp } from "./AppProvider";

// 아이콘은 외부 라이브러리 없이 직접 그린 SVG입니다.
const ICONS: Record<string, React.ReactNode> = {
  consult: <path d="M4 5h16v11H9l-5 4z" />,
  flight: <path d="M3 12l18-7-6 16-3-7z" />,
  pickup: <><path d="M3 8h11v8H3zM14 10h4l3 3v3h-7z" /><circle cx="7" cy="17" r="1.6" /><circle cx="17" cy="17" r="1.6" /></>,
  hotel: <path d="M4 20V6h10v14M14 10h6v10M8 9h2M8 13h2M3 20h18" />,
  clinic: <path d="M5 20V5h14v15M3 20h18M12 8v6M9 11h6" />,
  surgery: <><path d="M6 4v5a4 4 0 008 0V4M10 13v3a4 4 0 008 0v-2" /><circle cx="18" cy="12" r="2" /></>,
  reco: <><circle cx="12" cy="12" r="9" /><path d="M15 9l-2 5-4 1 2-5z" /></>,
  map: <path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" />,
  gift: <path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-2-4 0M12 7c2-4 6-2 4 0" />,
  monitor: <path d="M3 5h18v11H3zM9 20h6M12 16v4" />,
  phone: <><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></>,
  sparkle: <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />,
};
export function Icon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`inline-block flex-none align-[-4px] ${className}`}>
      {ICONS[name] ?? ICONS.reco}
    </svg>
  );
}

export function Chip({ status, label }: { status: Status; label?: string }) {
  const { t } = useApp();
  return <span className={`chip ${status}`}>{label ?? t(status)}</span>;
}

export function Back({ href, label }: { href: string; label: string }) {
  return <Link href={href} className="text-sm text-accent no-underline">← {label}</Link>;
}

// 국기도 직접 그린 SVG입니다. 태극기는 작은 크기에 맞춰 태극과 네 괘를 단순하게 그렸습니다.
function Flag({ code }: { code: "id" | "ko" }) {
  return (
    <svg viewBox="0 0 30 20" width="21" height="14" aria-hidden className="flex-none rounded-[2px] ring-1 ring-black/15">
      <rect width="30" height="20" fill="#fff" />
      {code === "id" ? <rect width="30" height="10" fill="#e0001b" /> : (
        <>
          <g transform="rotate(33.7 15 10)">
            <path d="M10 10a5 5 0 0110 0z" fill="#cd2e3a" />
            <path d="M10 10a5 5 0 0010 0z" fill="#0047a0" />
            <circle cx="12.5" cy="10" r="2.5" fill="#cd2e3a" />
            <circle cx="17.5" cy="10" r="2.5" fill="#0047a0" />
          </g>
          <g stroke="#14201f" strokeWidth="1.1">
            <path d="M4.2 6.2l3-3.6M5.4 7l3-3.6M21.6 16.6l3-3.6M22.8 17.4l3-3.6M4.2 13.8l3 3.6M5.4 13l3 3.6M21.6 3.4l3 3.6M22.8 2.6l3 3.6" />
          </g>
        </>
      )}
    </svg>
  );
}

export function DemoBar({ ops = false }: { ops?: boolean }) {
  const { t, L, x, lang, setLang, preset, setPreset, refresh, toast } = useApp();
  const reset = async () => { await fetch("/api/reset", { method: "POST" }); notifyChange(); await refresh(); toast(ops ? x("초기화했습니다.", "Sudah direset.") : t("reset")); };
  const seg = (code: string) => `flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13.5px] font-semibold ${lang === code ? "bg-white text-ink shadow-sm" : "text-white/75 hover:text-white"}`;
  // 운영 화면과 고객 화면을 오가는 전환 버튼. 지금 보고 있는 쪽을 흰 바탕으로 표시합니다.
  const tab = (on: boolean) => `flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13.5px] font-semibold no-underline ${on ? "bg-white text-ink shadow-sm" : "text-white/75 hover:text-white"}`;
  return (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 bg-ink px-3.5 py-2 text-[12.5px] text-[#cfd8d6]">
      <span role="group" aria-label={x("언어", "Bahasa")} className="flex gap-1 rounded-lg bg-[#26403d] p-1">
        <button className={seg("id")} aria-pressed={lang === "id"} onClick={() => setLang("id")}><Flag code="id" />ID</button>
        <button className={seg("ko")} aria-pressed={lang === "ko"} onClick={() => setLang("ko")}><Flag code="ko" />KO</button>
      </span>
      <nav aria-label={x("화면 전환", "Ganti layar")} className="flex gap-1 rounded-lg bg-[#26403d] p-1">
        <Link href="/ops" aria-current={ops ? "page" : undefined} className={tab(ops)}><Icon name="monitor" className="!h-[18px] !w-[18px] align-[-3px]" />{x("운영 화면", "Operasional")}</Link>
        <Link href="/home" aria-current={ops ? undefined : "page"} className={tab(!ops)}><Icon name="phone" className="!h-[18px] !w-[18px] align-[-3px]" />{x("고객 화면", "Pelanggan")}</Link>
      </nav>
      {!ops && (
        <>
          <label>
            {t("demoNow")}{" "}
            <select value={preset} onChange={(e) => setPreset(e.target.value)} className="cursor-pointer rounded-md bg-[#26403d] px-2 py-1 text-white">
              {PRESETS.map((p) => <option key={p.id} value={p.id}>{L(p.label)}</option>)}
            </select>
          </label>
        </>
      )}
      {ops && <Link href="/partner" className="text-[#9fe0d8]">{x("병원 상품 등록", "Daftar produk klinik")}</Link>}
      <button onClick={reset} className="ml-auto cursor-pointer rounded-md bg-[#26403d] px-2 py-1 text-white">{ops ? x("초기화", "Reset") : t("reset")}</button>
    </div>
  );
}

export function Loading() {
  return <p className="py-10 text-center text-sm text-muted">…</p>;
}
