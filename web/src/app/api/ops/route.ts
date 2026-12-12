import { NextResponse } from "next/server";
import { setDelay } from "@/lib/actions";
import { getDB } from "@/lib/db";
import { mutate } from "@/lib/http";
import { buildOps } from "@/lib/ops";

export const dynamic = "force-dynamic";

// GET: 운영팀 화면 데이터(요청 목록과 대시보드 집계). PATCH: 회복 지연 일수를 바꿉니다.
export const GET = () => NextResponse.json(buildOps(getDB()));
export const PATCH = (req: Request) => mutate(req, (b) => setDelay(getDB(), b));
