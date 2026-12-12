import type { Bi } from "./types";

// 고객 지원. 벤치마크:
// - Uber 도움말: "어떤 이용 건에 대한 문의인지"부터 고르게 해서, 상담원이 맥락을 묻지 않아도 되게 합니다.
//   주제를 고르면 먼저 스스로 해결할 수 있는 답과 바로가기를 보여 주고, 그래도 안 되면 문의를 남깁니다.
// - Airbnb 24시간 안전 지원: 긴급한 문의는 큐 맨 앞으로 올리고 응답 목표 시간을 짧게 잡습니다.
// 답변, 전화번호, 목표 시간은 모두 예시 값입니다.

export type CtxKind = "pickup" | "flight" | "hotel" | "clinic" | "surgery" | "consult" | "booking" | "lead" | "general";

export interface Topic {
  id: string;
  for: CtxKind[];
  title: Bi;
  answer: Bi;
  // 스스로 해결할 수 있는 화면. {id}는 고른 일정·항목 id로 바뀝니다.
  link?: { href: string; label: Bi; needs?: "changeable" };
  symptom?: boolean;
}

export const TOPICS: Topic[] = [
  {
    id: "symptom", for: ["surgery", "clinic", "general"], symptom: true,
    title: { ko: "회복 중 증상이 걱정돼요", id: "Saya khawatir dengan gejala pemulihan" },
    answer: { ko: "붓기와 멍은 수술 뒤 1~2주 동안 흔합니다. 머리를 높이고 냉찜질을 해 주세요. 아래 증상 가운데 하나라도 있으면 바로 긴급으로 접수됩니다.", id: "Bengkak dan memar umum terjadi 1–2 minggu setelah operasi. Tinggikan kepala dan kompres dingin. Jika ada salah satu gejala di bawah, permintaan langsung masuk sebagai darurat." },
  },
  {
    id: "find-pickup", for: ["pickup", "flight"],
    title: { ko: "픽업 기사를 못 찾겠어요", id: "Saya tidak menemukan sopir jemputan" },
    answer: { ko: "입국장 B 출구 앞 MyVenus 안내판에서 기다립니다. 일정 상세에 기사 이름과 차량 번호가 있습니다. 비행기가 늦으면 기사가 도착 시각에 맞춰 기다립니다.", id: "Sopir menunggu di depan pintu B dengan papan MyVenus. Nama sopir dan nomor mobil ada di detail jadwal. Jika pesawat terlambat, sopir menyesuaikan dengan jam kedatangan." },
    link: { href: "/event/{id}", label: { ko: "기사·차량 정보 보기", id: "Lihat info sopir & mobil" } },
  },
  {
    id: "change", for: ["pickup", "flight", "clinic", "hotel"],
    title: { ko: "시간이나 항공편을 바꾸고 싶어요", id: "Saya ingin mengubah jam atau penerbangan" },
    answer: { ko: "변경 요청을 보내면 담당 컨시어지가 병원·기사와 확인한 뒤 확정합니다. 확정 전까지 기존 일정이 유지됩니다.", id: "Kirim permintaan perubahan, concierge akan mengecek ke klinik dan sopir lalu memastikan. Sampai dipastikan, jadwal lama tetap berlaku." },
    link: { href: "/change/{id}", label: { ko: "변경 요청하기", id: "Minta perubahan" }, needs: "changeable" },
  },
  {
    id: "refund", for: ["booking", "lead", "hotel", "general"],
    title: { ko: "결제·환불이 궁금해요", id: "Pertanyaan pembayaran & refund" },
    answer: { ko: "예약마다 무료 취소 기한이 있습니다. 상세 화면에서 지금 취소하면 얼마를 돌려받는지 바로 확인하고 직접 취소할 수 있습니다. 환불은 결제한 수단으로 3~5영업일 안에 들어갑니다 (예시).", id: "Setiap pemesanan punya batas pembatalan gratis. Di halaman detail Anda bisa melihat jumlah refund jika dibatalkan sekarang dan membatalkannya sendiri. Refund masuk ke metode pembayaran yang sama dalam 3–5 hari kerja (contoh)." },
    link: { href: "/item/{id}", label: { ko: "예약 상세와 환불액 보기", id: "Lihat detail & jumlah refund" } },
  },
  {
    id: "booking", for: ["booking", "lead"],
    title: { ko: "예약 내용을 바꾸고 싶어요", id: "Saya ingin mengubah pemesanan" },
    answer: { ko: "날짜나 인원을 바꾸려면 컨시어지가 업체에 다시 확인해야 합니다. 원하는 내용을 남겨 주세요.", id: "Untuk mengubah tanggal atau jumlah orang, concierge perlu mengecek ulang ke penyedia. Tulis perubahan yang Anda inginkan." },
  },
  {
    id: "other", for: ["pickup", "flight", "hotel", "clinic", "surgery", "consult", "booking", "lead", "general"],
    title: { ko: "다른 문의", id: "Pertanyaan lain" },
    answer: { ko: "담당 컨시어지가 확인하고 답변합니다.", id: "Concierge Anda akan mengecek dan menjawab." },
  },
];

// 이 가운데 하나라도 고르면 긴급 문의가 됩니다. 의학적 기준이 아닌 예시 목록입니다.
export const RED_FLAGS: { id: string; label: Bi }[] = [
  { id: "bleed", label: { ko: "멈추지 않는 출혈", id: "Perdarahan yang tidak berhenti" } },
  { id: "fever", label: { ko: "38도 이상 열", id: "Demam 38°C atau lebih" } },
  { id: "breath", label: { ko: "숨쉬기 어려움", id: "Sulit bernapas" } },
  { id: "pain", label: { ko: "진통제를 먹어도 심해지는 통증", id: "Nyeri makin parah walau sudah minum obat" } },
];

// 첫 응답 목표 시간(분). 예시 값입니다.
export const SLA_MIN = { urgent: 10, normal: 240 };

// 운영팀 저장 답변. 고객에게는 인도네시아어로 나갑니다.
export const MACROS: { id: string; ko: string; text: string }[] = [
  { id: "ack", ko: "접수 확인", text: "Halo Maya, terima kasih sudah menghubungi kami. Concierge Ayu sedang mengecek dan akan segera mengabari Anda." },
  { id: "clinic", ko: "병원에 확인 중", text: "Kami sudah meneruskan foto dan gejala Anda ke dokter. Dokter akan menghubungi Anda dalam 30 menit. Jika makin parah, hubungi nomor darurat klinik." },
  { id: "driver", ko: "기사 연결", text: "Sopir kami sedang menuju pintu B. Nomor WhatsApp sopir sudah kami kirim. Mohon tunggu di dekat papan MyVenus." },
  { id: "refund", ko: "환불 안내", text: "Refund sudah kami proses ke metode pembayaran yang sama. Biasanya masuk dalam 3–5 hari kerja." },
  { id: "done", ko: "해결 확인", text: "Apakah masalahnya sudah teratasi? Jika masih ada yang bisa kami bantu, balas pesan ini." },
];

export const topicOf = (id: string) => TOPICS.find((t) => t.id === id);
