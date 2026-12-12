"use client";

import Link from "next/link";
import { useApp } from "@/components/AppProvider";

// WhatsApp 알림에서 링크로 들어오는 진입 화면
export default function EntryPage() {
  const { t } = useApp();
  return (
    <div className="-mx-4 -mt-4 -mb-10 flex-1 bg-[#efe7dd]">
      <div className="flex items-center gap-2.5 border-b border-[#e2d9cc] bg-[#f7f3ee] px-3.5 py-3">
        <div className="grid h-[38px] w-[38px] place-items-center rounded-full bg-ink text-[13px] font-bold text-white">mv</div>
        <div><b>{t("waHeader")}</b><small className="block text-xs text-muted">Prototipe</small></div>
      </div>
      <div className="px-3.5 py-4">
        <div className="grid max-w-[330px] gap-2.5 rounded-[4px_14px_14px_14px] bg-white p-3 shadow-sm">
          <p>{t("waMsg")}</p>
          <Link className="btn btn-primary" href="/home">{t("waOpen")}</Link>
          <small className="text-[12.5px] text-muted">{t("waNote")}</small>
        </div>
        <p className="mt-3.5 rounded-[10px] bg-white/60 px-3 py-2 text-[12.5px] text-[#6b5d4a]">{t("unofficial")}</p>
      </div>
    </div>
  );
}
