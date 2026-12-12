import { STR } from "./strings";
import { PRESETS, TRIP } from "./seed";
import { baseEvent, findItem, isLocked, mergedEvents, products, slots } from "./journey";
import { feeOf, isMethod, methodName, refundAmount } from "./policy";
import { TAGS } from "./reco";
import { RED_FLAGS, topicOf } from "./support";
import { P } from "./time";
import type { ActivityKind, Bi, Budget, ChangeKind, DB, Downtime, Tag, Ticket } from "./types";

// 상태를 바꾸는 함수 모음입니다. 규칙 위반은 ActionError로 알리고 Route Handler가 400으로 돌려줍니다.
export class ActionError extends Error {}
function fail(msg: string): never { throw new ActionError(msg); }
const won = (n: number) => "₩" + n.toLocaleString("id-ID");
const clock = (at: string) => at.slice(11).replace(":", ".");
const dm = (at: string) => `${at.slice(8, 10)}/${at.slice(5, 7)}`;
const AT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

// 고객 화면의 테스트 시점. 결제 시각, 환불 기한, 후기 가능 여부를 이 시점으로 판단합니다.
const nowOf = (preset?: unknown) => (PRESETS.find((p) => p.id === preset) ?? PRESETS[0]).at;
const receiptNo = () => "MV-" + Date.now().toString(36).toUpperCase().slice(-7);

// CRM 활동 기록. 운영 화면의 고객 360에서 시간순으로 봅니다.
export function log(db: DB, kind: ActivityKind, ko: string, id: string) {
  db.activity.unshift({ ts: Date.now(), kind, text: { ko, id } });
  if (db.activity.length > 200) db.activity.length = 200;
}

// ----- 일정 변경 요청 -----
export function createChangeRequest(db: DB, b: { eventId?: string; kind?: ChangeKind; flightNo?: string; newAt?: string; companions?: string; note?: string }) {
  const ev = mergedEvents(db).find((e) => e.id === b.eventId) ?? fail("일정을 찾을 수 없습니다.");
  const kind = b.kind && ev.changeable?.includes(b.kind) ? b.kind : fail("이 일정에서 요청할 수 없는 변경입니다.");
  if (kind !== "companion" && !AT.test(b.newAt ?? "")) fail("시각이 필요합니다.");
  if (kind === "flight" && !b.flightNo?.trim()) fail("항공편 번호가 필요합니다.");
  db.requests.push({
    id: `r${db.requests.length}-${ev.id}`, eventId: ev.id, kind, status: "open",
    flightNo: b.flightNo?.trim() ?? "", newAt: b.newAt ?? "", companions: String(b.companions ?? ""), note: b.note?.trim() ?? "",
    prevOverride: db.overrides[ev.id] ?? null,
  });
  db.overrides[ev.id] = { ...(db.overrides[ev.id] ?? {}), status: "pending", pendingNote: { id: STR.id.reqPending, ko: STR.ko.reqPending } };
  log(db, "request", `일정 변경 요청: ${ev.title.ko}`, `Permintaan ubah jadwal: ${ev.title.id}`);
}

export function resolveChangeRequest(db: DB, b: { id?: string; act?: string; at?: string; memo?: string }) {
  const r = db.requests.find((x) => x.id === b.id && x.status === "open") ?? fail("대기 중인 요청이 아닙니다.");
  const base = baseEvent(r.eventId)!;
  const memo = b.memo?.trim() ?? "";
  if (b.act === "approve") {
    const at = AT.test(b.at ?? "") ? b.at! : fail("확정할 시각이 필요합니다.");
    const changed = at !== base.at;
    db.overrides[r.eventId] = {
      at, prevAt: changed ? base.at : undefined, status: changed ? "changed" : "confirmed", pendingNote: undefined,
      changeNote: { id: memo || "Disesuaikan sesuai permintaan Anda.", ko: memo || "요청에 맞춰 조정했습니다." },
      ...(r.flightNo ? { flightNo: r.flightNo, flightAt: r.newAt } : {}),
    };
    r.status = "approved";
    log(db, "request", `변경 반영: ${base.title.ko} → ${at.replace("T", " ")}`, `Perubahan diterapkan: ${base.title.id} → ${at.replace("T", " ")}`);
    r.message = `Halo ${TRIP.customer.name}, ${base.title.id.toLowerCase()} Anda sekarang pukul ${clock(at)} waktu Korea (${dm(at)}). ${memo}`.trim();
  } else {
    if (r.prevOverride) db.overrides[r.eventId] = r.prevOverride; else delete db.overrides[r.eventId];
    r.status = "kept";
    log(db, "request", `현 일정 유지: ${base.title.ko}`, `Jadwal tetap: ${base.title.id}`);
    r.message = `Halo ${TRIP.customer.name}, jadwal ${base.title.id.toLowerCase()} tetap seperti semula. ${memo}`.trim();
  }
}

// ----- 추천 항목 예약 -----
export function cartAction(db: DB, b: { itemId?: string; action?: string; method?: unknown; preset?: unknown }) {
  const it = findItem(b.itemId ?? "") ?? fail("항목을 찾을 수 없습니다.");
  const cur = db.cart[it.id];
  if (b.action === "save") {
    if (isLocked(db, it)) fail("현재 회복 단계에서는 담을 수 없는 항목입니다.");
    if (!cur) db.cart[it.id] = { status: "saved" };
  } else if (b.action === "request") {
    if (cur?.status !== "saved") fail("먼저 일정에 담아야 합니다.");
    db.cart[it.id] = { status: "requested" };
    log(db, "booking", `예약 요청: ${it.name.ko}`, `Permintaan pemesanan: ${it.name.id}`);
  } else if (b.action === "remove") {
    if (cur?.status === "paid") fail("결제한 항목은 여기서 뺄 수 없습니다.");
    delete db.cart[it.id];
  } else if (b.action === "pay") {
    if (cur?.status !== "payable") fail("결제할 수 있는 상태가 아닙니다.");
    if (!isMethod(b.method)) fail("결제 수단을 골라 주세요.");
    const total = (cur.amount ?? it.price) + feeOf(b.method, cur.amount ?? it.price);
    Object.assign(cur, { status: "paid", method: b.method, paidAt: nowOf(b.preset), receipt: receiptNo() });
    log(db, "payment", `결제 완료: ${it.name.ko} · ${won(total)} · ${methodName(b.method)}`, `Pembayaran: ${it.name.id} · ${won(total)} · ${methodName(b.method)}`);
  } else if (b.action === "cancel") {
    if (cur?.status !== "paid") fail("취소할 수 있는 결제가 없습니다.");
    const now = nowOf(b.preset);
    if (P(now) >= P(it.at)) fail("이용 시각이 지나 취소할 수 없습니다.");
    const refund = refundAmount(it.cat, it.at, now, cur.amount ?? it.price);
    Object.assign(cur, { status: "refunded", refund, cancelledAt: now, message: `Halo ${TRIP.customer.name}, pemesanan ${it.name.id} sudah dibatalkan. Refund ${won(refund)} akan masuk ke ${methodName(cur.method)} dalam 3–5 hari kerja.` });
    log(db, "refund", `고객 취소: ${it.name.ko} · 환불 ${won(refund)}`, `Dibatalkan pelanggan: ${it.name.id} · refund ${won(refund)}`);
  } else fail("알 수 없는 요청입니다.");
}

export function resolveBooking(db: DB, b: { itemId?: string; act?: string; amount?: number; memo?: string }) {
  const it = findItem(b.itemId ?? "") ?? fail("항목을 찾을 수 없습니다.");
  if (db.cart[it.id]?.status !== "requested") fail("대기 중인 예약 요청이 아닙니다.");
  const memo = b.memo?.trim() ?? "";
  if (b.act === "offer") {
    const amount = Number(b.amount);
    if (!Number.isFinite(amount) || amount < 0) fail("확정 금액이 필요합니다.");
    db.cart[it.id] = { status: "payable", amount, memo, message: `Halo ${TRIP.customer.name}, ${it.name.id} tersedia. Total ${won(amount)}. Selesaikan pembayaran lewat tautan ini. ${memo}`.trim() };
    log(db, "booking", `결제 링크 발송: ${it.name.ko} · ${won(amount)}`, `Tautan pembayaran dikirim: ${it.name.id} · ${won(amount)}`);
  } else {
    db.cart[it.id] = { status: "declined", memo, message: `Halo ${TRIP.customer.name}, mohon maaf, ${it.name.id} tidak tersedia. ${memo}`.trim() };
    log(db, "booking", `예약 불가 안내: ${it.name.ko}`, `Tidak tersedia: ${it.name.id}`);
  }
}

// ----- 파트너 병원 상품 상담 -----
export function leadAction(db: DB, b: { productId?: string; action?: string; date?: string; method?: unknown; preset?: unknown }) {
  const p = products(db).find((x) => x.id === b.productId) ?? fail("상품을 찾을 수 없습니다.");
  const cur = db.leads[p.id];
  if (b.action === "request") {
    if (cur) fail("이미 요청한 상품입니다.");
    if (!b.date || !slots(db, p).includes(b.date)) fail("체류 일정에서 가능한 날짜가 아닙니다.");
    db.leads[p.id] = { status: "requested", date: b.date };
    log(db, "lead", `시술 상담 요청: ${p.name.ko} (${b.date})`, `Permintaan konsultasi: ${p.name.id} (${b.date})`);
  } else if (b.action === "remove") {
    if (cur?.status === "booked") fail("예약이 확정된 상품은 여기서 취소할 수 없습니다.");
    delete db.leads[p.id];
  } else if (b.action === "pay") {
    if (cur?.status !== "quoted") fail("수락할 견적이 없습니다.");
    if (!isMethod(b.method)) fail("결제 수단을 골라 주세요.");
    Object.assign(cur, { status: "booked", method: b.method, paidAt: nowOf(b.preset), receipt: receiptNo() });
    log(db, "payment", `견적 수락·예약금 결제: ${p.name.ko} · ${won(cur.deposit ?? 0)} · ${methodName(b.method)}`, `Deposit dibayar: ${p.name.id} · ${won(cur.deposit ?? 0)} · ${methodName(b.method)}`);
  } else if (b.action === "cancel") {
    if (cur?.status !== "booked" || !cur.at) fail("취소할 수 있는 결제가 없습니다.");
    const now = nowOf(b.preset);
    if (P(now) >= P(cur.at)) fail("이용 시각이 지나 취소할 수 없습니다.");
    const refund = refundAmount("lead", cur.at, now, cur.deposit ?? 0);
    Object.assign(cur, { status: "refunded", refund, cancelledAt: now, message: `Halo ${TRIP.customer.name}, ${p.name.id} sudah dibatalkan. Refund deposit ${won(refund)} akan masuk ke ${methodName(cur.method)} dalam 3–5 hari kerja.` });
    log(db, "refund", `시술 예약 취소: ${p.name.ko} · 예약금 환불 ${won(refund)}`, `Perawatan dibatalkan: ${p.name.id} · refund deposit ${won(refund)}`);
  } else fail("알 수 없는 요청입니다.");
}

export function resolveLead(db: DB, b: { productId?: string; act?: string; at?: string; amount?: number; deposit?: number; memo?: string; crossChecked?: boolean }) {
  const p = products(db).find((x) => x.id === b.productId) ?? fail("상품을 찾을 수 없습니다.");
  const l = db.leads[p.id];
  if (l?.status !== "requested") fail("대기 중인 상담 요청이 아닙니다.");
  const memo = b.memo?.trim() ?? "";
  if (b.act === "quote") {
    // 다른 병원 상품은 집도 병원의 병행 가능 확인 없이는 견적을 보낼 수 없습니다.
    if (!p.same && !b.crossChecked) fail("집도 병원에 병행 가능 여부를 먼저 확인해야 합니다.");
    const at = AT.test(b.at ?? "") ? b.at! : fail("확정 일시가 필요합니다.");
    const amount = Number(b.amount), deposit = Number(b.deposit);
    if (!Number.isFinite(amount) || !Number.isFinite(deposit) || amount < 0 || deposit < 0 || deposit > amount) fail("견적 금액과 예약금을 확인해 주세요.");
    db.leads[p.id] = { ...l, status: "quoted", at, amount, deposit, memo, message: `Halo ${TRIP.customer.name}, klinik bisa melakukan ${p.name.id} pada ${dm(at)} pukul ${clock(at)} waktu Korea. Total ${won(amount)}, deposit ${won(deposit)}. ${memo}`.trim() };
    log(db, "lead", `견적 발송: ${p.name.ko} · ${won(amount)}`, `Penawaran dikirim: ${p.name.id} · ${won(amount)}`);
  } else {
    log(db, "lead", `시술 불가 안내: ${p.name.ko}`, `Perawatan tidak tersedia: ${p.name.id}`);
    db.leads[p.id] = { ...l, status: "declined", memo, message: `Halo ${TRIP.customer.name}, klinik menyarankan ${p.name.id} tidak dilakukan pada kunjungan ini. ${memo}`.trim() };
  }
}

// ----- 병원 상품 등록과 검수 -----
export function submitProduct(db: DB, b: Record<string, unknown>) {
  const text = (k: string) => (typeof b[k] === "string" && (b[k] as string).trim()) || fail("필수 항목이 비어 있습니다.");
  const num = (k: string) => { const n = Number(b[k]); return Number.isFinite(n) && n >= 0 ? n : fail("숫자 항목을 확인해 주세요."); };
  const down = (["none", "short", "long"] as Downtime[]).find((d) => d === b.down) ?? fail("회복 기간을 골라 주세요.");
  const min = num("min"), max = num("max");
  if (max < min) fail("가격 범위의 최대가 최소보다 작습니다.");
  db.subs.push({ hospital: text("hospital"), nameKo: text("nameKo"), nameId: text("nameId"), minutes: num("minutes"), down, minDays: num("minDays"), min, max, status: "review" });
}

export function reviewProduct(db: DB, b: { index?: number; status?: string }) {
  const s = db.subs[Number(b.index)] ?? fail("상품을 찾을 수 없습니다.");
  if (b.status !== "approved" && b.status !== "rejected") fail("알 수 없는 요청입니다.");
  s.status = b.status as "approved" | "rejected";
}

export function setDelay(db: DB, b: { delay?: number }) {
  const n = Number(b.delay);
  if (!Number.isInteger(n) || n < 0 || n > 7) fail("회복 지연은 0~7일 사이여야 합니다.");
  db.delay = n;
}

// ----- 고객 여정 단계와 귀국 후 확인 -----
export function advanceCustomer(db: DB, b: { id?: number }) {
  const c = db.customers.find((x) => x.id === Number(b.id)) ?? fail("고객을 찾을 수 없습니다.");
  if (c.stage >= 6) fail("마지막 단계입니다.");
  c.stage += 1;
}

export function toggleFollowup(db: DB, b: { id?: string; done?: boolean }) {
  const f = db.followups.find((x) => x.id === b.id) ?? fail("확인 항목을 찾을 수 없습니다.");
  f.done = Boolean(b.done);
}

// ----- 취향 설정과 후기 -----
export function setPrefs(db: DB, b: { halal?: unknown; budget?: unknown; likes?: unknown }) {
  const budget = (["low", "mid", "high"] as Budget[]).find((x) => x === b.budget) ?? fail("예산대를 골라 주세요.");
  const likes = Array.isArray(b.likes) ? (b.likes.filter((x) => x in TAGS) as Tag[]) : [];
  db.prefs = { halal: Boolean(b.halal), budget, likes, set: true };
  log(db, "prefs", `취향 저장: ${db.prefs.halal ? "할랄 · " : ""}예산 ${{ low: "낮음", mid: "보통", high: "높음" }[budget]}${likes.length ? " · " + likes.map((t) => TAGS[t].ko).join(", ") : ""}`, `Preferensi disimpan: ${db.prefs.halal ? "halal · " : ""}anggaran ${{ low: "hemat", mid: "sedang", high: "premium" }[budget]}${likes.length ? " · " + likes.map((t) => TAGS[t].id).join(", ") : ""}`);
}

export function addReview(db: DB, b: { itemId?: string; stars?: unknown; text?: unknown; preset?: unknown }) {
  const it = findItem(b.itemId ?? "") ?? fail("항목을 찾을 수 없습니다.");
  if (db.cart[it.id]?.status !== "paid") fail("결제하고 이용한 항목에만 후기를 남길 수 있습니다.");
  const now = nowOf(b.preset);
  if (P(now) < P(it.at)) fail("이용이 끝난 뒤에 후기를 남길 수 있습니다.");
  if (db.reviews.some((x) => x.itemId === it.id && x.mine)) fail("이미 후기를 남겼습니다.");
  const stars = Number(b.stars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) fail("별점을 골라 주세요.");
  const text = typeof b.text === "string" ? b.text.trim().slice(0, 300) : "";
  db.reviews.unshift({ itemId: it.id, name: TRIP.customer.name, city: "Jakarta", stars, text: { ko: text, id: text }, mine: true, at: now });
  log(db, "review", `후기 ${stars}점: ${it.name.ko}`, `Ulasan ${stars} bintang: ${it.name.id}`);
}

// ----- 고객 지원 문의 -----
function ctxLabel(db: DB, ctx: string): Bi {
  if (ctx === "general") return { ko: "일반 문의", id: "Pertanyaan umum" };
  const ev = mergedEvents(db).find((e) => e.id === ctx);
  if (ev) return ev.title;
  const it = findItem(ctx);
  if (it) return it.name;
  const p = products(db).find((x) => x.id === ctx);
  return p ? p.name : fail("문의 대상을 찾을 수 없습니다.");
}

export function createTicket(db: DB, b: { ctx?: unknown; topic?: unknown; flags?: unknown; text?: unknown }): Ticket {
  const ctx = typeof b.ctx === "string" ? b.ctx : "general";
  const topic = topicOf(String(b.topic)) ?? fail("문의 주제를 골라 주세요.");
  const flags = Array.isArray(b.flags) ? b.flags.filter((f) => RED_FLAGS.some((r) => r.id === f)) : [];
  const text = typeof b.text === "string" ? b.text.trim().slice(0, 1000) : "";
  if (!text && !flags.length) fail("문의 내용을 적어 주세요.");
  const urgent = Boolean(topic.symptom && flags.length);
  const now = Date.now();
  const t: Ticket = {
    id: "T" + (1001 + db.tickets.length), ctx, ctxLabel: ctxLabel(db, ctx), topic: topic.id, urgent, flags, status: "open", createdAt: now, unread: false,
    msgs: [{ from: "customer", text: text || "-", ts: now }],
  };
  if (urgent) t.msgs.push({ from: "system", text: "Permintaan darurat. Tim jaga dan klinik sudah diberi tahu. Jika kondisi memburuk, hubungi nomor darurat klinik atau 119.", ts: now });
  db.tickets.unshift(t);
  log(db, "support", `${urgent ? "긴급 " : ""}문의 접수 ${t.id}: ${topic.title.ko} · ${t.ctxLabel.ko}`, `${urgent ? "Darurat · " : ""}Pertanyaan ${t.id}: ${topic.title.id} · ${t.ctxLabel.id}`);
  return t;
}

export function ticketAction(db: DB, b: { id?: unknown; action?: unknown; text?: unknown; csat?: unknown }) {
  const t = db.tickets.find((x) => x.id === b.id) ?? fail("문의를 찾을 수 없습니다.");
  if (b.action === "read") { t.unread = false; return; }
  if (b.action === "reply") {
    const text = typeof b.text === "string" ? b.text.trim().slice(0, 1000) : "";
    if (!text) fail("문의 내용을 적어 주세요.");
    t.msgs.push({ from: "customer", text, ts: Date.now() });
    t.status = "open";
    return;
  }
  if (b.action === "rate") {
    if (t.status !== "resolved") fail("해결된 문의에만 평가를 남길 수 있습니다.");
    const n = Number(b.csat);
    if (!Number.isInteger(n) || n < 1 || n > 5) fail("만족도를 골라 주세요.");
    t.csat = n;
    log(db, "support", `상담 만족도 ${n}점: ${t.id}`, `Kepuasan layanan ${n}: ${t.id}`);
    return;
  }
  fail("알 수 없는 요청입니다.");
}

export function resolveTicket(db: DB, b: { id?: unknown; act?: unknown; text?: unknown }) {
  const t = db.tickets.find((x) => x.id === b.id) ?? fail("문의를 찾을 수 없습니다.");
  const text = typeof b.text === "string" ? b.text.trim().slice(0, 1000) : "";
  if (b.act === "reply" || b.act === "reply-resolve") {
    if (!text) fail("답변 내용을 적어 주세요.");
    const now = Date.now();
    t.msgs.push({ from: "agent", text, ts: now });
    t.firstReplyAt ??= now;
    t.unread = true;
    t.status = b.act === "reply" ? "answered" : "resolved";
  } else if (b.act === "resolve") {
    t.status = "resolved";
  } else fail("알 수 없는 요청입니다.");
  if (t.status === "resolved") log(db, "support", `문의 해결 ${t.id}`, `Pertanyaan selesai ${t.id}`);
}
