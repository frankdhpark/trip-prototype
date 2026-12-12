import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { buildJourney } from "@/lib/journey";

export const dynamic = "force-dynamic";

// 고객 화면 전체가 쓰는 여정 데이터. preset은 테스트용 시점입니다.
export function GET(req: Request) {
  const preset = new URL(req.url).searchParams.get("preset") ?? "d6";
  return NextResponse.json(buildJourney(getDB(), preset));
}
