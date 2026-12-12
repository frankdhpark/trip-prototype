"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { OPS_ID } from "@/lib/ops-dict";
import { STR } from "@/lib/strings";
import type { Bi, JourneyView, Lang } from "@/lib/types";

// 운영 화면과 그 안에 띄운 고객 화면이 서로의 변경을 바로 다시 읽도록 같은 브라우저 안에서 알립니다.
const CHANNEL = "trip-changes";
export function notifyChange() {
  if (typeof BroadcastChannel === "undefined") return;
  const c = new BroadcastChannel(CHANNEL);
  c.postMessage("changed");
  c.close();
}
export function useOnChange(fn: () => void) {
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const c = new BroadcastChannel(CHANNEL);
    c.onmessage = () => fn();
    return () => c.close();
  }, [fn]);
}

// 언어와 테스트 시점은 브라우저에, 나머지 상태는 모두 서버 메모리에 둡니다.
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => { listeners.delete(cb); window.removeEventListener("storage", cb); };
}
function usePref(key: string, fallback: string): [string, (v: string) => void] {
  const value = useSyncExternalStore(subscribe, () => localStorage.getItem("trip." + key) ?? fallback, () => fallback);
  const set = useCallback((v: string) => { localStorage.setItem("trip." + key, v); listeners.forEach((l) => l()); }, [key]);
  return [value, set];
}

interface Ctx {
  lang: Lang;
  setLang: (l: string) => void;
  preset: string;
  setPreset: (p: string) => void;
  verified: boolean;
  setVerified: (v: boolean) => void;
  data: JourneyView | null;
  refresh: () => Promise<void>;
  send: (url: string, method: "POST" | "PATCH", body?: unknown) => Promise<boolean>;
  toast: (msg: string) => void;
  t: (k: string) => string;
  L: (b?: Bi | null) => string;
  // 운영 화면 문구: 한국어와 인도네시아어를 나란히 적어 고릅니다.
  x: (ko: string, id: string) => string;
  // 서버가 한국어로 주는 분류 이름과 오류 문구를 고른 언어로 바꿉니다.
  d: (ko: string) => string;
}
const AppContext = createContext<Ctx | null>(null);
export const useApp = () => useContext(AppContext)!;

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [langRaw, setLang] = usePref("lang", "id");
  const [preset, setPreset] = usePref("preset", "d6");
  const lang: Lang = langRaw === "ko" ? "ko" : "id";
  const [verified, setVerified] = useState(false);
  const [data, setData] = useState<JourneyView | null>(null);
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toast = useCallback((msg: string) => {
    setMessage(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 2600);
  }, []);

  const refresh = useCallback(async () => {
    const res = await fetch(`/api/journey?preset=${encodeURIComponent(preset)}`, { cache: "no-store" });
    if (res.ok) setData(await res.json());
  }, [preset]);

  // 운영팀이 처리한 결과가 고객 화면에 나타나도록 몇 초마다 다시 읽습니다.
  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const id = setInterval(refresh, 4000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, [refresh]);

  useOnChange(refresh);

  const send = useCallback<Ctx["send"]>(async (url, method, body) => {
    const res = await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) });
    if (!res.ok) {
      const err = await res.json().catch(() => null);
      const msg: string = err?.error ?? "Error";
      toast(lang === "id" ? OPS_ID[msg] ?? msg : msg);
    }
    await refresh();
    if (res.ok) notifyChange();
    return res.ok;
  }, [refresh, toast, lang]);

  const value = useMemo<Ctx>(() => ({
    lang, setLang, preset, setPreset, verified, setVerified, data, refresh, send, toast,
    t: (k) => STR[lang][k] ?? k,
    L: (b) => b?.[lang] ?? "",
    x: (ko, id) => (lang === "ko" ? ko : id),
    d: (ko) => (lang === "ko" ? ko : OPS_ID[ko] ?? ko),
  }), [lang, setLang, preset, setPreset, verified, data, refresh, send, toast]);

  return (
    <AppContext.Provider value={value}>
      {children}
      <div role="status" aria-live="polite" className={`pointer-events-none fixed bottom-6 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 rounded-[10px] bg-ink px-4 py-2.5 text-center text-sm text-white transition ${message ? "opacity-100" : "translate-y-4 opacity-0"}`}>
        {message}
      </div>
    </AppContext.Provider>
  );
}
