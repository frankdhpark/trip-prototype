import { ITEMS } from "./seed";
import type { Bi, DB, Item, Match, Prefs, Rating, Review, Tag } from "./types";

// 추천 개인화와 후기. 벤치마크:
// - Airbnb: 가입 때 고른 취향으로 목록 순서를 바꾸고, 평점 4.8 이상·후기가 충분한 곳에 "게스트 선호" 배지를 붙입니다.
// - Airbnb·Uber: 이용이 끝난 뒤에만 후기를 남길 수 있어 후기가 실제 이용자 것임을 보장합니다.
// 아래 태그, 후기, 이름은 모두 예시 데이터입니다.

export const TAGS: Record<Tag, Bi> = {
  culture: { ko: "역사·문화", id: "Sejarah & budaya" },
  shopping: { ko: "쇼핑", id: "Belanja" },
  nature: { ko: "자연·산책", id: "Alam & jalan santai" },
  food: { ko: "음식", id: "Kuliner" },
  beauty: { ko: "뷰티", id: "Kecantikan" },
};

export const ITEM_TAGS: Record<string, Tag[]> = {
  "h-a": ["beauty"],
  "h-b": ["food", "shopping"],
  "h-c": ["food"],
  "t-walk": ["nature", "food"],
  "t-indoor": ["shopping", "nature"],
  "t-museum": ["culture", "food"],
  "t-palace": ["culture"],
  "g-skin": ["beauty"],
  "g-snack": ["food"],
  "g-mask": ["beauty", "shopping"],
};

const r = (itemId: string, name: string, city: string, stars: number, ko: string, id: string): Review => ({ itemId, name, city, stars, text: { ko, id } });
export const SEED_REVIEWS: Review[] = [
  r("h-a", "Dewi", "Jakarta", 5, "병원이 정말 가까워서 붓기 있을 때도 걸어 다닐 수 있었어요.", "Dekat sekali dengan klinik, saya bisa jalan kaki walau masih bengkak."),
  r("h-a", "Sari", "Surabaya", 5, "조용하고 룸서비스가 편했어요.", "Tenang dan room service sangat membantu."),
  r("h-a", "Putri", "Bandung", 4, "가격은 있지만 위치가 최고예요.", "Agak mahal tapi lokasinya terbaik."),
  r("h-b", "Rina", "Jakarta", 5, "할랄 조식과 기도실이 있어 마음이 편했어요.", "Ada sarapan halal dan musala, jadi tenang."),
  r("h-b", "Ayu", "Medan", 5, "직원이 인도네시아어 번역기를 잘 써 줬어요.", "Staf membantu dengan penerjemah bahasa Indonesia."),
  r("h-b", "Nadia", "Denpasar", 5, "가족과 함께 묵기 좋았어요.", "Nyaman untuk menginap bersama keluarga."),
  r("h-b", "Lestari", "Jakarta", 4, "병원까지 택시 타야 하지만 짧아요.", "Harus naik taksi ke klinik, tapi dekat."),
  r("h-c", "Indah", "Bandung", 4, "주방이 있어 직접 음식을 해 먹었어요.", "Ada dapur, saya bisa masak sendiri."),
  r("h-c", "Fitri", "Surabaya", 4, "넓고 가격이 착해요.", "Luas dan harganya terjangkau."),
  r("t-walk", "Wulan", "Jakarta", 5, "수술 4일 뒤에도 무리 없는 코스였어요.", "Rutenya ringan, aman 4 hari setelah operasi."),
  r("t-walk", "Mega", "Medan", 5, "카페가 조용해서 마스크 쓰고 쉬기 좋았어요.", "Kafenya tenang, enak istirahat pakai masker."),
  r("t-walk", "Citra", "Bandung", 5, "기사님이 천천히 기다려 주셨어요.", "Sopirnya sabar menunggu."),
  r("t-indoor", "Yuni", "Jakarta", 4, "추운 날 실내라 좋았어요.", "Enak di dalam ruangan saat dingin."),
  r("t-indoor", "Tika", "Surabaya", 4, "쇼핑몰이 커서 조금 피곤했어요.", "Mal-nya besar, agak capek."),
  r("t-museum", "Anisa", "Jakarta", 5, "할랄 점심이 맛있었어요.", "Makan siang halalnya enak."),
  r("t-museum", "Dian", "Denpasar", 5, "엘리베이터가 있어 편했어요.", "Ada lift, jadi nyaman."),
  r("t-museum", "Rahma", "Medan", 4, "설명이 영어라 아쉬웠어요.", "Sayang penjelasannya bahasa Inggris."),
  r("t-palace", "Sinta", "Jakarta", 5, "한복 사진이 정말 예쁘게 나왔어요.", "Foto hanboknya cantik sekali."),
  r("t-palace", "Ratna", "Bandung", 4, "많이 걸어서 회복 후반에 가는 게 좋아요.", "Banyak jalan, lebih baik di akhir pemulihan."),
  r("g-skin", "Lia", "Jakarta", 5, "엄마랑 언니가 좋아했어요.", "Ibu dan kakak saya suka."),
  r("g-skin", "Vina", "Surabaya", 4, "호텔로 와서 편했어요.", "Praktis, diantar ke hotel."),
  r("g-snack", "Nur", "Jakarta", 5, "할랄 인증이라 회사에 돌렸어요.", "Bersertifikat halal, saya bagikan di kantor."),
  r("g-snack", "Ika", "Medan", 5, "가방에 넣기 좋은 크기예요.", "Ukurannya pas untuk koper."),
  r("g-snack", "Hana", "Bandung", 5, "아이들이 좋아했어요.", "Anak-anak suka."),
  r("g-mask", "Eka", "Denpasar", 4, "가성비 좋아요.", "Harganya sepadan."),
];

export const DEFAULT_PREFS: Prefs = { halal: false, budget: "mid", likes: [], set: false };

export function reviewsOf(db: DB, itemId: string): Review[] {
  return [...db.reviews.filter((x) => x.itemId === itemId), ...SEED_REVIEWS.filter((x) => x.itemId === itemId)];
}

export function ratingOf(db: DB, itemId: string): Rating {
  const list = reviewsOf(db, itemId);
  const avg = list.length ? Math.round((list.reduce((s, x) => s + x.stars, 0) / list.length) * 10) / 10 : 0;
  // Airbnb "게스트 선호"처럼 평점(소수 첫째 자리)과 후기 수를 함께 봅니다.
  return { avg, count: list.length, fav: list.length >= 3 && avg >= 4.8 };
}

// 같은 카테고리 안에서 가격이 몇 번째인지로 예산대를 정합니다 (싼 쪽부터 0, 1, 2).
function priceBand(it: Item): number {
  const same = ITEMS.filter((x) => x.cat === it.cat).map((x) => x.price).sort((a, b) => a - b);
  const i = same.indexOf(it.price);
  return Math.min(2, Math.floor((i / same.length) * 3));
}
const BAND = { low: 0, mid: 1, high: 2 };

// 취향 점수(0~100)와 그 이유. 규칙 기반이며 AI를 호출하지 않습니다.
export function matchOf(prefs: Prefs, it: Item, rating: Rating): Match {
  const reasons: Bi[] = [];
  let score = 40;
  const tags = ITEM_TAGS[it.id] ?? [];
  const liked = tags.filter((t) => prefs.likes.includes(t));
  if (liked.length) { score += 15 * liked.length; reasons.push({ ko: `좋아하는 ${liked.map((t) => TAGS[t].ko).join("·")}`, id: `Sesuai minat: ${liked.map((t) => TAGS[t].id).join(", ")}` }); }
  if (prefs.halal && it.halal) { score += 15; reasons.push({ ko: "할랄 가능", id: "Halal" }); }
  if (prefs.halal && !it.halal) score -= 25;
  const gap = Math.abs(priceBand(it) - BAND[prefs.budget]);
  if (gap === 0) { score += 10; reasons.push({ ko: "예산에 맞음", id: "Sesuai anggaran" }); } else score -= gap * 8;
  if (rating.fav) { score += 8; reasons.push({ ko: "인도네시아 환자 선호", id: "Favorit pasien Indonesia" }); }
  return { score: Math.max(0, Math.min(100, score)), reasons };
}
