import { leadAction, resolveLead } from "@/lib/actions";
import { getDB } from "@/lib/db";
import { mutate } from "@/lib/http";

// POST: 고객이 시술 상담을 요청·취소하거나 견적을 수락합니다. PATCH: 운영팀이 견적을 보내거나 불가를 안내합니다.
export const POST = (req: Request) => mutate(req, (b) => leadAction(getDB(), b));
export const PATCH = (req: Request) => mutate(req, (b) => resolveLead(getDB(), b));
