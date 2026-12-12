import { toggleFollowup } from "@/lib/actions";
import { getDB } from "@/lib/db";
import { mutate } from "@/lib/http";

// PATCH: 귀국 후 확인 항목을 완료로 표시하거나 되돌립니다.
export const PATCH = (req: Request) => mutate(req, (b) => toggleFollowup(getDB(), b));
