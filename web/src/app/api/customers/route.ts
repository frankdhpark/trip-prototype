import { advanceCustomer } from "@/lib/actions";
import { getDB } from "@/lib/db";
import { mutate } from "@/lib/http";

// PATCH: 운영팀이 고객을 여정의 다음 단계로 넘깁니다.
export const PATCH = (req: Request) => mutate(req, (b) => advanceCustomer(getDB(), b));
