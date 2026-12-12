import { CHANNELS, INQUIRY_TYPES, ORIGINS, STAGES } from "./db";
import { HOSPITALS, TRIP } from "./seed";
import { baseEvent, dayAfter, findItem, isLocked, mergedEvents, products, slots, surgeryAt } from "./journey";
import { feeOf } from "./policy";
import { P } from "./time";
import type { DB, OpsView, Stats } from "./types";

// 운영 화면 집계. CRM 고객과 문의는 시드로 만든 예시 데이터입니다.
export function buildStats(db: DB): Stats {
  const open = db.requests.filter((r) => r.status === "open");
  const pickup = open.filter((r) => baseEvent(r.eventId)?.type === "pickup").length;
  const booking = (cat: string) => Object.entries(db.cart).filter(([id, c]) => c.status === "requested" && findItem(id)?.cat === cat).length;
  return {
    stages: STAGES.map((name, i) => ({ name, count: db.customers.filter((c) => c.stage === i).length, reached: db.customers.filter((c) => c.stage >= i).length })),
    channels: CHANNELS.map(({ name }) => ({ name, count: db.customers.filter((c) => c.channel === name).length })).sort((a, b) => b.count - a.count),
    inquiryTypes: INQUIRY_TYPES.map((name) => ({ name, count: db.inquiries.filter((q) => q.type === name).length })).sort((a, b) => b.count - a.count),
    weekly: Array.from({ length: 12 }, (_, i) => ({ week: i + 1, count: db.inquiries.filter((q) => q.week === i + 1).length })),
    origins: ORIGINS.map((o) => ({ city: o.city, lon: o.lon, lat: o.lat, count: db.customers.filter((c) => c.origin === o.city).length })),
    todo: [
      0,
      0,
      open.length - pickup + booking("hotel"),
      pickup,
      booking("trip") + Object.values(db.leads).filter((l) => l.status === "requested").length,
      booking("gift"),
      db.subs.filter((s) => s.status === "review").length,
    ],
  };
}

export function buildOps(db: DB): OpsView {
  const events = mergedEvents(db);
  const all = products(db);
  const hospital = (p: (typeof all)[number]) => (p.hospitalName ? { id: p.hospitalName, ko: p.hospitalName } : HOSPITALS[p.hospital]);
  return {
    customer: TRIP.customer.name,
    procedure: TRIP.procedure,
    delay: db.delay,
    events: events.map((e) => ({ id: e.id, type: e.type, at: e.at, status: e.status, timeTbd: e.timeTbd, title: e.title, place: e.place, who: e.who, flightNo: e.flightNo, vehicle: e.vehicle })),
    requests: db.requests.map((r) => ({ ...r, title: baseEvent(r.eventId)!.title, baseAt: baseEvent(r.eventId)!.at, eventType: baseEvent(r.eventId)!.type, currentAt: events.find((e) => e.id === r.eventId)!.at })),
    bookings: Object.entries(db.cart).filter(([, c]) => c.status !== "saved").map(([id, entry]) => {
      const it = findItem(id)!;
      return { id, cat: it.cat, name: it.name, at: it.at, unit: it.unit, price: it.price, dayAfter: dayAfter(db, P(it.at)), locked: isLocked(db, it), entry };
    }),
    leads: Object.entries(db.leads).flatMap(([id, lead]) => {
      const p = all.find((x) => x.id === id);
      return p ? [{ id, name: p.name, hospital: hospital(p), same: p.same, min: p.min, max: p.max, dayAfter: dayAfter(db, P(lead.date + "T00:00")), lead }] : [];
    }),
    subs: db.subs,
    customers: db.customers,
    followups: db.followups,
    carry: all.filter((p) => slots(db, p).length === 0).map((p) => ({ id: p.id, name: p.name, hospital: hospital(p), home: p.home, minDays: p.minDays })),
    stats: buildStats(db),
    tickets: db.tickets,
    activity: db.activity,
    reviews: db.reviews.map((r) => ({ ...r, itemName: findItem(r.itemId)?.name ?? { ko: r.itemId, id: r.itemId } })),
    prefs: db.prefs,
    trip: { start: TRIP.start, end: TRIP.end, surgeryAt: surgeryAt(db).toISOString().slice(0, 16), city: TRIP.city, concierge: TRIP.concierge.name },
    money: moneyOf(db),
  };
}

// 고객이 실제로 낸 금액(결제 수수료 포함)과 돌려받은 금액. 고객 생애 가치(LTV)의 예시 계산입니다.
function moneyOf(db: DB) {
  let paid = 0, refunded = 0, count = 0;
  for (const [id, c] of Object.entries(db.cart)) {
    if (c.status !== "paid" && c.status !== "refunded") continue;
    const base = c.amount ?? findItem(id)?.price ?? 0;
    paid += base + feeOf(c.method, base); refunded += c.refund ?? 0; count++;
  }
  for (const l of Object.values(db.leads)) {
    if (l.status !== "booked" && l.status !== "refunded") continue;
    paid += l.deposit ?? 0; refunded += l.refund ?? 0; count++;
  }
  return { paid, refunded, count };
}
