import { DAY, P } from "./time";
import type { Bi } from "./types";

// 여정 시점마다 자동으로 나가는 메시지. 벤치마크: Airbnb의 체크인 안내·후기 요청 자동 메시지,
// Uber의 이용 단계별 라이프사이클 메시지. 실제 발송은 일어나지 않으며 시점과 문구는 예시입니다.
interface Rule { key: string; base: "start" | "surgery" | "end"; days: number; hm: string; title: Bi; channel: string }

const RULES: Rule[] = [
  { key: "d-3", base: "start", days: -3, hm: "10:00", channel: "WhatsApp", title: { ko: "출국 3일 전: 준비물·서류와 입국 안내", id: "3 hari sebelum berangkat: barang bawaan, dokumen, panduan kedatangan" } },
  { key: "d-1", base: "start", days: -1, hm: "20:00", channel: "WhatsApp", title: { ko: "출국 전날: 픽업 기사·차량 정보", id: "H-1: info sopir dan mobil jemputan" } },
  { key: "s+1", base: "surgery", days: 1, hm: "10:00", channel: "WhatsApp", title: { ko: "수술 다음날: 회복 체크인 (붓기·통증 3문항)", id: "Sehari setelah operasi: cek pemulihan (3 pertanyaan)" } },
  { key: "s+4", base: "surgery", days: 4, hm: "09:00", channel: "Push", title: { ko: "회복 단계 해제: 가벼운 나들이 추천 열림", id: "Tahap pemulihan terbuka: rekomendasi jalan-jalan ringan" } },
  { key: "e-3", base: "end", days: -3, hm: "10:00", channel: "Push", title: { ko: "귀국 3일 전: 기념품 추천과 귀국 준비", id: "3 hari sebelum pulang: oleh-oleh dan persiapan pulang" } },
  { key: "e+1", base: "end", days: 1, hm: "19:00", channel: "WhatsApp", title: { ko: "귀국 다음날: 체류 만족도와 후기 요청", id: "Sehari setelah pulang: survei kepuasan dan ulasan" } },
  { key: "e+7", base: "end", days: 7, hm: "10:00", channel: "WhatsApp", title: { ko: "귀국 1주: 회복 사진 요청 (병원 전달)", id: "1 minggu setelah pulang: minta foto pemulihan" } },
];

export function lifecycle(trip: { start: string; end: string; surgeryAt: string }, now: string) {
  return RULES.map((r) => {
    const base = P(trip[r.base === "start" ? "start" : r.base === "end" ? "end" : "surgeryAt"]);
    const d = new Date(Date.parse(base.toISOString().slice(0, 10)) + r.days * DAY);
    const at = `${d.toISOString().slice(0, 10)}T${r.hm}`;
    return { ...r, at, sent: P(at) <= P(now) };
  });
}
