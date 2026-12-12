"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { FLOW } from "@/lib/stages";
import type { OpsView } from "@/lib/types";
import { useApp, useOnChange } from "./AppProvider";
import { Icon } from "./ui";

interface Ctx {
  ops: OpsView | null;
  // 누른 버튼의 value를 act로 삼아 양식 내용을 서버로 보냅니다.
  submit: (url: string, extra: Record<string, unknown>) => (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
  patch: (url: string, body: unknown) => Promise<void>;
  reload: () => Promise<void>;
  // 오른쪽 고객 화면 칸을 이 단계에 맞는 시점과 화면으로 맞춥니다.
  showCustomer: (stage: number) => void;
}
const OpsContext = createContext<Ctx | null>(null);
export const useOps = () => useContext(OpsContext)!;

// 운영 화면 공통 틀: 서버에서 운영 데이터를 몇 초마다 읽고, 좌측에 여정 7단계 메뉴를 둡니다.
export function OpsShell({ children }: { children: React.ReactNode }) {
  const { send, x, L, lang, setPreset } = useApp();
  const pathname = usePathname();
  const [ops, setOps] = useState<OpsView | null>(null);
  const reload = useCallback(async () => {
    const res = await fetch("/api/ops", { cache: "no-store" });
    if (res.ok) setOps(await res.json());
  }, []);
  useOnChange(reload);
  // 휴대폰은 실제 크기(340×760)로 그린 뒤, 오른쪽 칸의 폭과 높이에 맞춰 통째로 줄입니다.
  // 그래서 좁은 창에서도 운영 화면과 나란히 보입니다.
  const PHONE_W = 340, PHONE_H = 760;
  const box = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 1, height: PHONE_H });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      // 칸은 넓혔지만 휴대폰 크기는 그대로 두려고, 칸 폭의 36/42만 휴대폰 폭으로 씁니다.
      const scale = Math.min(1, (width * 36) / 42 / PHONE_W, height / 420);
      setFit({ scale, height: Math.min(PHONE_H, height / scale) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const stageNow = Number(pathname.match(/^\/ops\/(\d)/)?.[1] ?? 1);
  const [frame, setFrame] = useState({ path: FLOW[stageNow - 1].path, n: 0 });
  const showCustomer = useCallback((stage: number) => {
    const f = FLOW[stage - 1];
    setPreset(f.preset);
    setFrame((p) => ({ path: f.path, n: p.n + 1 }));
  }, [setPreset]);
  useEffect(() => {
    const first = setTimeout(reload, 0);
    const id = setInterval(reload, 4000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, [reload]);

  const value = useMemo<Ctx>(() => ({
    ops, reload, showCustomer,
    patch: async (url, body) => { await send(url, "PATCH", body); await reload(); },
    submit: (url, extra) => async (e) => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.currentTarget));
      const act = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value;
      await send(url, "PATCH", { ...fd, ...extra, act, crossChecked: fd.crossChecked === "on" });
      await reload();
    },
  }), [ops, reload, send, showCustomer]);


  return (
    <OpsContext.Provider value={value}>
      <div lang={lang} className="flex min-h-0 flex-1 flex-col xl:flex-row">
        <nav aria-label={x("고객 여정 단계", "Tahap perjalanan pelanggan")} className="flex-none border-line bg-white max-xl:border-b xl:w-[268px] xl:overflow-y-auto xl:border-r">
          <p className="px-4 pt-4 pb-2 text-[12.5px] font-bold tracking-wide text-muted max-xl:hidden">{x("고객 여정 · 업무 흐름", "Perjalanan pelanggan · alur kerja")}</p>
          <ol className="flex gap-1 p-2 max-xl:overflow-x-auto xl:flex-col">
            {FLOW.map((f) => {
              const on = pathname === `/ops/${f.n}`;
              const todo = ops?.stats.todo[f.n - 1] ?? 0;
              const count = ops?.stats.stages[f.n - 1].count ?? "–";
              return (
                <li key={f.n} className="flex-none">
                  <Link href={`/ops/${f.n}`} onClick={() => showCustomer(f.n)} aria-current={on ? "page" : undefined} className={`grid grid-cols-[26px_1fr_auto] items-center gap-2 rounded-lg px-2.5 py-2 text-sm no-underline ${on ? "bg-accent-soft font-bold text-accent" : "text-ink hover:bg-bg"}`}>
                    <span className={`grid h-[26px] w-[26px] place-items-center rounded-full text-[12.5px] font-bold ${on ? "bg-accent text-white" : "bg-bg text-muted"}`}>{f.n}</span>
                    <span className="leading-snug">{L(f.title)}<small className="block text-[12px] font-normal text-muted max-xl:hidden">{x(`고객 ${count}명`, `${count} pelanggan`)}</small></span>
                    {todo > 0 && <span className="chip pending" title={x("처리할 요청", "Permintaan menunggu")}>{todo}</span>}
                  </Link>
                </li>
              );
            })}
          </ol>
          <ol aria-label={x("고객 관리", "Manajemen pelanggan")} className="flex gap-1 border-line px-2 pb-2 max-xl:overflow-x-auto xl:flex-col xl:border-t xl:pt-2">
            {[
              { href: "/ops/support", icon: "consult", label: x("고객 지원 · 문의함", "Dukungan · kotak pertanyaan"), todo: ops?.tickets.filter((t) => t.status !== "resolved").length ?? 0, urgent: ops?.tickets.some((t) => t.urgent && t.status !== "resolved") },
              { href: "/ops/customer", icon: "sparkle", label: x("고객 360 · CRM", "Pelanggan 360 · CRM"), todo: 0, urgent: false },
            ].map((m) => {
              const on = pathname === m.href;
              return (
                <li key={m.href} className="flex-none">
                  <Link href={m.href} aria-current={on ? "page" : undefined} className={`grid grid-cols-[26px_1fr_auto] items-center gap-2 rounded-lg px-2.5 py-2 text-sm no-underline ${on ? "bg-accent-soft font-bold text-accent" : "text-ink hover:bg-bg"}`}>
                    <Icon name={m.icon} className={on ? "text-accent" : "text-muted"} />
                    <span className="leading-snug">{m.label}</span>
                    {m.todo > 0 && <span className={`chip ${m.urgent ? "changed" : "pending"}`}>{m.todo}</span>}
                  </Link>
                </li>
              );
            })}
          </ol>
          <p className="border-t border-line px-4 py-3 text-[12.5px] max-xl:hidden"><Link href="/partner" className={pathname === "/partner" ? "font-bold text-accent" : "text-accent"}>{x("병원용 상품 등록 양식", "Formulir produk untuk klinik")} →</Link></p>
        </nav>
        <div className="flex min-h-0 min-w-0 flex-1 flex-row">
          <main className="min-w-0 flex-1 overflow-y-auto px-3 pt-5 pb-16 sm:px-4.5 md:px-6"><div className="grid content-start gap-3">{children}</div></main>
          <aside aria-label={x("고객 화면", "Layar pelanggan")} className="flex w-[clamp(175px,42%,440px)] flex-none flex-col border-l border-line bg-[#e4e9e7] p-2 sm:p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
              <p className="text-[12.5px] font-bold sm:text-[13px]">{x("고객 화면 · 실시간", "Layar pelanggan · langsung")}</p>
              <button className="cursor-pointer text-[12px] text-accent underline" onClick={() => showCustomer(stageNow)}>{x("이 단계 화면으로", "Ke layar tahap ini")}</button>
            </div>
            <div ref={box} className="min-h-0 flex-1">
              <div className="mx-auto" style={{ width: PHONE_W * fit.scale, height: fit.height * fit.scale }}>
                <div className="origin-top-left overflow-hidden rounded-[40px] border-[9px] border-ink bg-bg shadow-[0_16px_40px_rgba(20,32,31,.3)]" style={{ width: PHONE_W, height: fit.height, transform: `scale(${fit.scale})` }}>
                  <iframe key={frame.n} src={frame.path} title={x("고객 화면", "Layar pelanggan")} className="h-full w-full border-0" />
                </div>
              </div>
            </div>
            <p className="mt-2 text-center text-[11.5px] leading-snug text-muted max-sm:hidden">{x("운영 화면에서 처리하면 바로 반영됩니다. 휴대폰 안을 눌러 직접 써 볼 수 있습니다.", "Perubahan di layar operasional langsung tampil. Layar ponsel bisa diklik dan dicoba.")}</p>
          </aside>
        </div>
      </div>
    </OpsContext.Provider>
  );
}
