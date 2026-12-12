import { cartAction, resolveBooking } from "@/lib/actions";
import { getDB } from "@/lib/db";
import { mutate } from "@/lib/http";

// POST: 고객이 추천 항목을 담기·예약 요청·빼기·결제합니다. PATCH: 운영팀이 금액을 확정하거나 불가를 안내합니다.
export const POST = (req: Request) => mutate(req, (b) => cartAction(getDB(), b));
export const PATCH = (req: Request) => mutate(req, (b) => resolveBooking(getDB(), b));
