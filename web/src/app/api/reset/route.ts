import { NextResponse } from "next/server";
import { resetDB } from "@/lib/db";

// 테스트 진행용: 서버 메모리의 데이터를 시드 상태로 되돌립니다.
export function POST() {
  resetDB();
  return NextResponse.json({ ok: true });
}
