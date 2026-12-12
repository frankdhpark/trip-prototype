import { setPrefs } from "@/lib/actions";
import { getDB } from "@/lib/db";
import { mutate } from "@/lib/http";

// POST: 고객이 추천 취향(할랄, 예산대, 관심사)을 저장합니다.
export const POST = (req: Request) => mutate(req, (b) => setPrefs(getDB(), b));
