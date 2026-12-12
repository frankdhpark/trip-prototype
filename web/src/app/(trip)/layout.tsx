"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { DemoBar } from "@/components/ui";

// 고객 화면은 넓은 창에서 휴대폰 틀 안에 보여 줍니다. 실제 휴대폰 폭에서는 틀 없이 화면 전체를 씁니다.
// 틀에 transform을 걸어 두어, 본인 확인 창 같은 fixed 요소도 휴대폰 화면 안에만 덮입니다.
export default function TripLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const screen = useRef<HTMLDivElement>(null);
  useEffect(() => { screen.current?.scrollTo(0, 0); }, [pathname]);
  // 운영 화면 오른쪽 칸(iframe) 안에서 열리면 위쪽 띠와 휴대폰 틀 없이 화면만 보여 줍니다.
  const embedded = useSyncExternalStore(() => () => {}, () => window.self !== window.top, () => false);
  if (embedded) return <main className="flex min-h-screen flex-col gap-3.5 px-4 pt-4 pb-10">{children}</main>;
  return (
    <>
      <DemoBar />
      <div className="md:flex md:min-h-[calc(100vh-52px)] md:items-start md:justify-center md:bg-[#d9e0de] md:py-7">
        <div className="md:flex md:h-[min(820px,calc(100vh-110px))] md:w-[412px] md:[transform:translateZ(0)] md:flex-col md:overflow-hidden md:rounded-[48px] md:border-[11px] md:border-ink md:bg-bg md:shadow-[0_24px_60px_rgba(20,32,31,.35)]">
          <div aria-hidden className="relative hidden flex-none items-center justify-between bg-bg px-7 pt-2.5 pb-1.5 text-[13px] font-semibold md:flex">
            <span>9:41</span>
            <span className="absolute top-2 left-1/2 h-[22px] w-[92px] -translate-x-1/2 rounded-full bg-ink" />
            <svg viewBox="0 0 58 14" width="58" height="14" fill="currentColor">
              <path d="M1 10h3v3H1zM6 7.5h3V13H6zM11 5h3v8h-3zM16 2h3v11h-3z" />
              <path d="M25 6.2a8 8 0 0111 0l-1.4 1.5a6 6 0 00-8.2 0zM27.6 9a4.4 4.4 0 015.8 0L30.5 12z" />
              <rect x="40.5" y="2.5" width="14" height="9" rx="2.5" fill="none" stroke="currentColor" />
              <rect x="42" y="4" width="9" height="6" rx="1.2" />
              <rect x="55.5" y="5.2" width="1.6" height="3.6" rx=".8" />
            </svg>
          </div>
          <div ref={screen} className="md:min-h-0 md:flex-1 md:overflow-y-auto">
            <main className="mx-auto flex min-h-[calc(100vh-52px)] max-w-[420px] flex-col gap-3.5 px-4 pt-4 pb-10 md:min-h-full">{children}</main>
          </div>
          <div aria-hidden className="hidden flex-none justify-center bg-bg py-2 md:flex"><span className="h-[5px] w-[120px] rounded-full bg-ink/80" /></div>
        </div>
      </div>
    </>
  );
}
