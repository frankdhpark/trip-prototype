import { DEFAULT_PREFS } from "./reco";
import type { CrmCustomer, DB, Inquiry } from "./types";

// DB는 없습니다. 서버 프로세스 메모리에 시드 데이터를 한 번 만들어 씁니다.
// 서버를 다시 시작하면 처음 상태로 돌아갑니다.

// 고객 여정 7단계. 운영 화면의 좌측 메뉴 순서와 같습니다.
export const STAGES = ["관심", "상담", "병원·일정 확정", "한국 수술", "회복", "귀국 후 관리", "재방문"];
export const CHANNELS = [
  { name: "Instagram", weight: 0.34 },
  { name: "TikTok", weight: 0.24 },
  { name: "지인 추천", weight: 0.18 },
  { name: "현지 상담회", weight: 0.14 },
  { name: "검색", weight: 0.1 },
];
export const INTERESTS = [
  { name: "윤곽", weight: 0.3 },
  { name: "코", weight: 0.25 },
  { name: "눈", weight: 0.2 },
  { name: "리프팅", weight: 0.15 },
  { name: "피부", weight: 0.1 },
];
// 귀국 후 확인 일정. 날짜 간격은 예시 값이며 의학적 근거가 없습니다.
const FOLLOWUPS = [
  { id: "f7", label: "귀국 후 1주: 회복 사진 받고 병원에 전달", day: 7 },
  { id: "f30", label: "귀국 후 1개월: 집도 병원 화상 경과 상담", day: 30 },
  { id: "f90", label: "귀국 후 3개월: 결과 확인과 만족도 조사", day: 90 },
];
export const INQUIRY_TYPES = ["일정·픽업", "비용·결제", "숙소", "회복·주의사항", "시술 정보", "기타"];
export const ORIGINS = [
  { city: "Jakarta", lon: 106.85, lat: -6.21, weight: 0.5 },
  { city: "Surabaya", lon: 112.75, lat: -7.26, weight: 0.2 },
  { city: "Denpasar", lon: 115.22, lat: -8.65, weight: 0.14 },
  { city: "Bandung", lon: 107.61, lat: -6.91, weight: 0.09 },
  { city: "Medan", lon: 98.67, lat: 3.59, weight: 0.07 },
];
export const SEOUL = { city: "Seoul", lon: 126.98, lat: 37.57 };

// 같은 시드에서 항상 같은 예시 데이터가 나오도록 하는 난수 생성기
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T extends { weight: number }>(rand: () => number, list: T[]): T {
  let r = rand();
  for (const x of list) { if ((r -= x.weight) <= 0) return x; }
  return list[list.length - 1];
}

function seed(): DB {
  const rand = mulberry32(20261208);
  const customers: CrmCustomer[] = [];
  for (let id = 1; id <= 60; id++) {
    // 단계가 뒤로 갈수록 남는 고객이 줄어드는 예시 분포
    let stage = 0;
    while (stage < STAGES.length - 1 && rand() < 0.72) stage++;
    customers.push({ id, origin: pick(rand, ORIGINS).city, stage, week: 1 + Math.floor(rand() * 12), channel: pick(rand, CHANNELS).name, interest: pick(rand, INTERESTS).name });
  }
  const typeWeights = [0.24, 0.22, 0.12, 0.18, 0.16, 0.08].map((weight, i) => ({ weight, type: INQUIRY_TYPES[i] }));
  const inquiries: Inquiry[] = [];
  for (let week = 1; week <= 12; week++) {
    const n = 18 + week * 2 + Math.floor(rand() * 8);
    for (let i = 0; i < n; i++) inquiries.push({ week, type: pick(rand, typeWeights).type });
  }
  return { overrides: {}, requests: [], cart: {}, leads: {}, subs: [], delay: 0, customers, inquiries, followups: FOLLOWUPS.map((f) => ({ ...f, done: false })), prefs: { ...DEFAULT_PREFS, likes: [] }, reviews: [], tickets: [], activity: [] };
}

const store = globalThis as unknown as { __tripDb?: DB };

export function getDB(): DB {
  if (!store.__tripDb) store.__tripDb = seed();
  return store.__tripDb;
}

export function resetDB(): DB {
  store.__tripDb = seed();
  return store.__tripDb;
}
