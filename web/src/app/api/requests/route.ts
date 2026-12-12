import { createChangeRequest, resolveChangeRequest } from "@/lib/actions";
import { getDB } from "@/lib/db";
import { mutate } from "@/lib/http";

// POST: 고객이 일정 변경을 요청합니다. PATCH: 운영팀이 반영하거나 현 일정을 유지합니다.
export const POST = (req: Request) => mutate(req, (b) => createChangeRequest(getDB(), b));
export const PATCH = (req: Request) => mutate(req, (b) => resolveChangeRequest(getDB(), b));
