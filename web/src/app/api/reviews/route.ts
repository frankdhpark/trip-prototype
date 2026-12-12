import { addReview } from "@/lib/actions";
import { getDB } from "@/lib/db";
import { mutate } from "@/lib/http";

// POST: 결제하고 이용을 마친 항목에 고객이 후기를 남깁니다.
export const POST = (req: Request) => mutate(req, (b) => addReview(getDB(), b as Parameters<typeof addReview>[1]));
