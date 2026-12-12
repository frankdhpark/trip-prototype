import type { Bi } from "./types";

// 고객 여정 7단계. 운영 화면의 좌측 메뉴 순서이며 CRM 고객의 stage 값(0~6)과 같은 순서입니다.
// 인도네시아어 문구는 원어민 검수를 거치지 않았습니다.
const b = (ko: string, id: string): Bi => ({ ko, id });
export const FLOW = [
  { n: 1, preset: "d6", path: "/",
    title: b("관심이 생깁니다", "Mulai tertarik"),
    desc: b("SNS와 지인 추천으로 MyVenus를 알게 되고 문의를 남깁니다. 어디서, 어떤 관심으로 들어오는지 봅니다.", "Pelanggan mengenal MyVenus lewat media sosial dan rekomendasi kenalan, lalu mengirim pertanyaan. Di sini terlihat dari mana dan dengan minat apa mereka datang."),
    view: b("알림에서 들어오는 첫 화면", "Layar pertama dari notifikasi") },
  { n: 2, preset: "d6", path: "/timeline",
    title: b("상담을 받습니다", "Menerima konsultasi"),
    desc: b("온라인 상담과 한국 원장 현지 상담회로 시술 방향을 정합니다. 상담 일정과 자주 나오는 문의를 봅니다.", "Arah tindakan ditentukan lewat konsultasi online dan sesi konsultasi dengan dokter Korea di Indonesia. Di sini terlihat jadwal konsultasi dan pertanyaan yang sering muncul."),
    view: b("고객이 보는 상담 일정", "Jadwal konsultasi di layar pelanggan") },
  { n: 3, preset: "d6", path: "/reco/hotel",
    title: b("병원과 일정을 정합니다", "Menentukan klinik dan jadwal"),
    desc: b("병원과 수술일이 정해지면 항공, 픽업, 숙소까지 방한 일정을 확정합니다. 호텔 예약과 일정 조정 요청을 처리합니다.", "Setelah klinik dan tanggal operasi ditetapkan, jadwal perjalanan ke Korea dipastikan sampai penerbangan, jemputan, dan penginapan. Di sini pemesanan hotel dan permintaan penyesuaian jadwal diproses."),
    view: b("고객이 보는 호텔 추천", "Rekomendasi hotel di layar pelanggan") },
  { n: 4, preset: "surgery", path: "/home",
    title: b("한국에서 수술 받습니다", "Menjalani operasi di Korea"),
    desc: b("입국부터 수술 당일까지 픽업, 검사, 수술을 차질 없이 진행합니다. 픽업·항공 변경 요청을 처리합니다.", "Dari kedatangan sampai hari operasi, jemputan, pemeriksaan, dan operasi dijalankan tanpa hambatan. Di sini permintaan perubahan jemputan dan penerbangan diproses."),
    view: b("수술 당일 아침의 고객 홈", "Beranda pelanggan pada pagi hari operasi") },
  { n: 5, preset: "recovery", path: "/care",
    title: b("회복 모니터링과 시스템 가동", "Pemantauan pemulihan dan sistem berjalan"),
    desc: b("경과에 맞춰 회복 단계를 관리합니다. 회복 지연을 넣으면 나들이 추천과 시술 가능 날짜가 자동으로 다시 계산됩니다.", "Tahap pemulihan dikelola sesuai perkembangan. Jika keterlambatan pemulihan diisi, rekomendasi jalan-jalan dan tanggal perawatan dihitung ulang secara otomatis."),
    view: b("회복 4일차의 시술 목록", "Daftar perawatan pada hari ke-4 pemulihan") },
  { n: 6, preset: "prereturn", path: "/reco/gift",
    title: b("돌아와서 이어집니다", "Berlanjut setelah pulang"),
    desc: b("귀국 준비를 돕고, 귀국 뒤에도 경과 확인과 현지 클리닉 관리로 이어 갑니다.", "Membantu persiapan pulang, lalu melanjutkan dengan pemeriksaan perkembangan dan perawatan di klinik lokal setelah pulang."),
    view: b("귀국 2일 전의 기념품 추천", "Rekomendasi oleh-oleh 2 hari sebelum pulang") },
  { n: 7, preset: "prereturn", path: "/care",
    title: b("다시 찾아옵니다", "Datang kembali"),
    desc: b("이번에 하지 못한 시술과 새 파트너 상품으로 다음 방문을 제안합니다.", "Menawarkan kunjungan berikutnya dengan perawatan yang belum sempat dilakukan dan produk partner baru."),
    view: b("고객이 보는 파트너 상품", "Produk partner di layar pelanggan") },
] as const;
