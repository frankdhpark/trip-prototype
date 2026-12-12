import { NextResponse } from "next/server";
import { ActionError, createTicket, resolveTicket, ticketAction } from "@/lib/actions";
import { getDB } from "@/lib/db";
import { mutate } from "@/lib/http";

// POST: 고객이 문의를 남기고(action 없음) 답장·읽음·만족도 평가를 합니다. 새 문의는 id를 돌려줍니다.
export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ error: "요청 본문을 읽을 수 없습니다." }, { status: 400 }); }
  try {
    if (b.action) { ticketAction(getDB(), b); return NextResponse.json({ ok: true }); }
    return NextResponse.json({ ok: true, id: createTicket(getDB(), b).id });
  } catch (e) {
    if (e instanceof ActionError) return NextResponse.json({ error: e.message }, { status: 400 });
    throw e;
  }
}
// PATCH: 운영팀이 답변하고 해결 처리합니다.
export const PATCH = (req: Request) => mutate(req, (b) => resolveTicket(getDB(), b));
