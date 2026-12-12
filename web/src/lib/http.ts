import { NextResponse } from "next/server";
import { ActionError } from "./actions";

// Route Handler 공통 처리: 본문을 읽어 계산 함수에 넘기고, 규칙 위반은 400으로 돌려줍니다.
export async function mutate(req: Request, fn: (body: Record<string, unknown>) => void) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "요청 본문을 읽을 수 없습니다." }, { status: 400 }); }
  try {
    fn(body);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof ActionError) return NextResponse.json({ error: e.message }, { status: 400 });
    throw e;
  }
}
