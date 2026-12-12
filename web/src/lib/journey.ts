import { CATS, ITEMS, PRESETS, PRODUCTS, RULES, TRIP } from "./seed";
import { matchOf, ratingOf, reviewsOf } from "./reco";
import { DAY, P, dayStart, iso } from "./time";
import type { Cat, DB, Item, JourneyView, Product, Status, TripEvent } from "./types";

// 고객 여정을 계산하는 순수 함수 모음입니다. Route Handler가 getDB() 결과를 넘겨 호출합니다.

const CART_CHIP: Record<string, Status | undefined> = { saved: "draft", requested: "pending", payable: "pay", paid: "confirmed" };
const LEAD_CHIP: Record<string, Status | undefined> = { requested: "pending", quoted: "pay", booked: "confirmed" };

export const baseEvent = (id: string) => TRIP.events.find((e) => e.id === id);
export const findItem = (id: string) => ITEMS.find((i) => i.id === id);

export function products(db: DB): Product[] {
  const custom = db.subs
    .map((x, i): Product & { status: string } => ({
      id: "c" + i, hospital: "", hospitalName: x.hospital, same: false, home: false, minutes: x.minutes, down: x.down,
      minDays: x.minDays, min: x.min, max: x.max, name: { id: x.nameId, ko: x.nameKo }, desc: { id: "", ko: "" }, status: x.status,
    }))
    .filter((x) => x.status === "approved");
  return [...PRODUCTS, ...custom];
}

export function mergedEvents(db: DB): TripEvent[] {
  const base = TRIP.events.map((e) => ({ ...e, ...(db.overrides[e.id] ?? {}) }));
  const cart: TripEvent[] = Object.entries(db.cart).flatMap(([id, c]) => {
    const it = findItem(id), status = CART_CHIP[c.status];
    return it && status ? [{ id: "x-" + id, type: "reco" as const, at: it.at, status, title: it.name, place: it.place, href: "/item/" + id }] : [];
  });
  const leads: TripEvent[] = Object.entries(db.leads).flatMap(([id, l]) => {
    const p = products(db).find((x) => x.id === id), status = LEAD_CHIP[l.status];
    if (!p || !status) return [];
    const place = p.hospitalName ? { id: p.hospitalName, ko: p.hospitalName } : { id: "Klinik partner (contoh)", ko: "파트너 병원 (예시)" };
    return [{ id: "l-" + id, type: "clinic" as const, at: l.at ?? l.date + "T00:00", timeTbd: !l.at, status, title: p.name, place, href: "/care/" + id }];
  });
  return [...base, ...cart, ...leads].sort((a, b) => P(a.at).getTime() - P(b.at).getTime());
}

export const surgeryAt = (db: DB) => P(mergedEvents(db).find((e) => e.id === "s1")!.at);

// 수술 후 경과 일수. 운영팀이 회복 지연을 입력하면 그만큼 늦춰 계산합니다.
export const dayAfter = (db: DB, d: Date) => Math.floor((dayStart(d) - dayStart(surgeryAt(db))) / DAY) - db.delay;

export function allowedLevel(db: DB, d: Date): number {
  const n = dayAfter(db, d);
  if (n < 0) return 3;
  return RULES.find((r) => n >= r.from && n <= r.to)?.level ?? 0;
}

export const isLocked = (db: DB, it: Item) => it.level != null && it.level > allowedLevel(db, P(it.at));

export function catState(db: DB, id: Cat["id"], now: Date): { open: boolean; closed: boolean; opens?: string } {
  if (id === "hotel") return now < P(TRIP.start) ? { open: true, closed: false } : { open: false, closed: true };
  const opens = id === "trip" ? surgeryAt(db) : new Date(P(TRIP.end).getTime() - 3 * DAY);
  return now >= opens ? { open: true, closed: false } : { open: false, closed: false, opens: iso(opens) };
}

// 체류 중 가능한 날짜: 수술 후 최소 경과 일수를 넘긴 날 가운데,
// 집도 병원 상품은 경과 확인으로 병원에 가는 날, 다른 병원 상품은 병원 일정이 없는 날입니다.
export function slots(db: DB, p: Product): string[] {
  const out: string[] = [];
  const first = dayStart(surgeryAt(db)) + DAY, last = dayStart(P(TRIP.end));
  for (let ms = first; ms < last; ms += DAY) {
    const d = new Date(ms);
    if (dayAfter(db, d) < p.minDays) continue;
    const clinicDay = TRIP.events.some((e) => e.type === "clinic" && iso(P(e.at)) === iso(d));
    if (p.same ? clinicDay : !clinicDay) out.push(iso(d));
  }
  return out;
}

export function buildJourney(db: DB, presetId: string): JourneyView {
  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const now = P(preset.at), start = P(TRIP.start), end = P(TRIP.end);
  const events = mergedEvents(db).map((e) => ({ ...e, past: !e.timeTbd && P(e.at) < now }));
  const next = events.find((e) => !e.past && (e.type !== "reco" || e.status === "confirmed"));
  const days = (a: Date, b: Date) => Math.round((dayStart(a) - dayStart(b)) / DAY);
  const tripStatus: JourneyView["tripStatus"] =
    now < start ? { kind: "before", n: days(start, now) } : now > end ? { kind: "after", n: 0 } : { kind: "during", n: days(now, start) + 1 };
  const items = ITEMS.map((it) => {
    const rating = ratingOf(db, it.id);
    return { ...it, locked: isLocked(db, it), dayAfter: dayAfter(db, P(it.at)), entry: db.cart[it.id], rating, match: matchOf(db.prefs, it, rating), reviews: reviewsOf(db, it.id).slice(0, 4), reviewed: db.reviews.some((x) => x.itemId === it.id && x.mine) };
  });
  const cats = CATS.map((c) => ({ ...c, ...catState(db, c.id, now), count: items.filter((i) => i.cat === c.id && !i.locked).length }));
  return {
    preset: preset.id,
    now: preset.at,
    trip: { ...TRIP.customer, city: TRIP.city, procedure: TRIP.procedure, start: TRIP.start, end: TRIP.end },
    tripStatus,
    events,
    nextId: next?.id ?? null,
    checklist: TRIP.checklist[preset.id] ?? [],
    cats,
    items,
    products: products(db).map((p) => ({ ...p, slots: slots(db, p), lead: db.leads[p.id] })),
    surgeryDate: iso(surgeryAt(db)),
    delay: db.delay,
    today: { dayAfter: dayAfter(db, now), level: allowedLevel(db, now) },
    payableItemId: Object.entries(db.cart).find(([, c]) => c.status === "payable")?.[0] ?? null,
    quotedLeadId: Object.entries(db.leads).find(([, l]) => l.status === "quoted")?.[0] ?? null,
    prefs: db.prefs,
    tickets: db.tickets,
  };
}
