import { reviewProduct, submitProduct } from "@/lib/actions";
import { getDB } from "@/lib/db";
import { mutate } from "@/lib/http";

// POST: 병원이 상품을 등록합니다. PATCH: 운영팀이 승인하거나 반려합니다.
export const POST = (req: Request) => mutate(req, (b) => submitProduct(getDB(), b));
export const PATCH = (req: Request) => mutate(req, (b) => reviewProduct(getDB(), b));
