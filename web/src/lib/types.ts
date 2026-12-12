export type Lang = "id" | "ko";
export type Bi = { id: string; ko: string };

export type EventType = "consult" | "flight" | "pickup" | "hotel" | "clinic" | "surgery" | "reco";
export type Status = "confirmed" | "pending" | "changed" | "draft" | "pay" | "done";
export type ChangeKind = "flight" | "time" | "companion";
export type Downtime = "none" | "short" | "long";

export interface Preset { id: string; at: string; label: Bi }

export interface TripEvent {
  id: string;
  type: EventType;
  at: string;
  tz?: string;
  status: Status;
  title: Bi;
  place: Bi;
  who?: Bi;
  flightNo?: string;
  flightAt?: string;
  vehicle?: Bi;
  note?: Bi;
  pendingNote?: Bi;
  changeNote?: Bi;
  prevAt?: string;
  timeTbd?: boolean;
  changeable?: ChangeKind[];
  sensitive?: boolean;
  href?: string;
}

export interface Trip {
  customer: { name: string; dob: string; companions: number };
  procedure: Bi;
  city: Bi;
  start: string;
  end: string;
  concierge: { name: string; role: Bi };
  checklist: Record<string, Bi[]>;
  events: TripEvent[];
}

export interface Rule { from: number; to: number; level: number }
export interface Cat { id: "hotel" | "trip" | "gift"; icon: string; title: Bi; sub: Bi }

export interface Item {
  id: string;
  cat: Cat["id"];
  at: string;
  price: number;
  level?: number;
  halal: boolean;
  name: Bi;
  place: Bi;
  unit: Bi;
  reason: Bi;
  facts: Bi[];
}

export interface Product {
  id: string;
  hospital: string;
  hospitalName?: string;
  same: boolean;
  minutes: number;
  down: Downtime;
  minDays: number;
  min: number;
  max: number;
  home: boolean;
  name: Bi;
  desc: Bi;
}

// ---------- 서버 메모리에 두는 변경 가능한 상태 ----------
export interface ChangeRequest {
  id: string;
  eventId: string;
  kind: ChangeKind;
  status: "open" | "approved" | "kept";
  flightNo: string;
  newAt: string;
  companions: string;
  note: string;
  message?: string;
  prevOverride: Partial<TripEvent> | null;
}

// 결제 정보: 결제 수단, 결제 시점(테스트 시점 기준), 영수증 번호, 취소 시 환불액
export type PayMethod = "qris" | "gopay" | "ovo" | "va" | "card";
export interface Payment { method?: PayMethod; paidAt?: string; receipt?: string; refund?: number; cancelledAt?: string }

export type CartStatus = "saved" | "requested" | "payable" | "paid" | "declined" | "refunded";
export interface CartEntry extends Payment { status: CartStatus; amount?: number; memo?: string; message?: string }

export type LeadStatus = "requested" | "quoted" | "booked" | "declined" | "refunded";
export interface Lead extends Payment { status: LeadStatus; date: string; at?: string; amount?: number; deposit?: number; memo?: string; message?: string }

// ----- 추천 개인화와 후기 -----
export type Tag = "culture" | "shopping" | "nature" | "food" | "beauty";
export type Budget = "low" | "mid" | "high";
export interface Prefs { halal: boolean; budget: Budget; likes: Tag[]; set: boolean }
export interface Review { itemId: string; name: string; city: string; stars: number; text: Bi; mine?: boolean; at?: string }
export interface Rating { avg: number; count: number; fav: boolean }
export interface Match { score: number; reasons: Bi[] }

// ----- 고객 지원 문의 -----
export type TicketStatus = "open" | "answered" | "resolved";
export interface TicketMsg { from: "customer" | "agent" | "system"; text: string; ts: number }
export interface Ticket {
  id: string;
  ctx: string;          // 문의 대상: 일정 id, 추천 항목 id, 시술 상품 id, 또는 "general"
  ctxLabel: Bi;
  topic: string;
  urgent: boolean;
  flags: string[];      // 긴급 증상 체크 항목
  status: TicketStatus;
  createdAt: number;    // 실제 시각(ms). 응답 목표 시간(SLA) 계산에 씁니다.
  firstReplyAt?: number;
  msgs: TicketMsg[];
  unread: boolean;      // 고객이 아직 읽지 않은 상담원 답변이 있는지
  csat?: number;
}

// ----- CRM 활동 기록 -----
export type ActivityKind = "booking" | "payment" | "refund" | "request" | "lead" | "support" | "review" | "prefs";
export interface Activity { ts: number; kind: ActivityKind; text: Bi }

export interface Submission {
  hospital: string;
  nameKo: string;
  nameId: string;
  minutes: number;
  down: Downtime;
  minDays: number;
  min: number;
  max: number;
  status: "review" | "approved" | "rejected";
}

export interface CrmCustomer { id: number; origin: string; stage: number; week: number; channel: string; interest: string }
export interface Followup { id: string; label: string; day: number; done: boolean }
export interface Inquiry { week: number; type: string }

export interface DB {
  overrides: Record<string, Partial<TripEvent>>;
  requests: ChangeRequest[];
  cart: Record<string, CartEntry>;
  leads: Record<string, Lead>;
  subs: Submission[];
  delay: number;
  customers: CrmCustomer[];
  inquiries: Inquiry[];
  followups: Followup[];
  prefs: Prefs;
  reviews: Review[];
  tickets: Ticket[];
  activity: Activity[];
}

// ---------- API 응답 ----------
export interface ViewEvent extends TripEvent { past: boolean }
export interface ViewCat extends Cat { open: boolean; closed: boolean; opens?: string; count: number }
export interface ViewItem extends Item { locked: boolean; dayAfter: number; entry?: CartEntry; rating: Rating; match: Match; reviews: Review[]; reviewed: boolean }
export interface ViewProduct extends Product { slots: string[]; lead?: Lead }

export interface JourneyView {
  preset: string;
  now: string;
  trip: { name: string; dob: string; companions: number; city: Bi; procedure: Bi; start: string; end: string };
  tripStatus: { kind: "before" | "during" | "after"; n: number };
  events: ViewEvent[];
  nextId: string | null;
  checklist: Bi[];
  cats: ViewCat[];
  items: ViewItem[];
  products: ViewProduct[];
  surgeryDate: string;
  delay: number;
  today: { dayAfter: number; level: number };
  payableItemId: string | null;
  quotedLeadId: string | null;
  prefs: Prefs;
  tickets: Ticket[];
}

export interface OpsEvent { id: string; type: EventType; at: string; status: Status; timeTbd?: boolean; title: Bi; place: Bi; who?: Bi; flightNo?: string; vehicle?: Bi }

export interface OpsView {
  customer: string;
  procedure: Bi;
  delay: number;
  events: OpsEvent[];
  requests: (ChangeRequest & { title: Bi; baseAt: string; currentAt: string; eventType: EventType })[];
  bookings: { id: string; cat: Cat["id"]; name: Bi; at: string; unit: Bi; price: number; dayAfter: number; locked: boolean; entry: CartEntry }[];
  leads: { id: string; name: Bi; hospital: Bi; same: boolean; min: number; max: number; dayAfter: number; lead: Lead }[];
  subs: Submission[];
  customers: CrmCustomer[];
  followups: Followup[];
  // 이번 체류에서 가능한 날짜가 없는 상품: 귀국 후 현지 클리닉으로 넘기거나 다음 방문 때 제안합니다.
  carry: { id: string; name: Bi; hospital: Bi; home: boolean; minDays: number }[];
  stats: Stats;
  tickets: Ticket[];
  activity: Activity[];
  reviews: (Review & { itemName: Bi })[];
  prefs: Prefs;
  trip: { start: string; end: string; surgeryAt: string; city: Bi; concierge: string };
  money: { paid: number; refunded: number; count: number };
}

export interface Stats {
  // count: 지금 그 단계에 있는 고객, reached: 그 단계까지 온 적이 있는 고객
  stages: { name: string; count: number; reached: number }[];
  channels: { name: string; count: number }[];
  inquiryTypes: { name: string; count: number }[];
  weekly: { week: number; count: number }[];
  origins: { city: string; lon: number; lat: number; count: number }[];
  // 단계별로 운영팀이 처리해야 할 대기 건수 (좌측 메뉴 순서와 같음)
  todo: number[];
}
