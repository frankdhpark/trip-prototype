// 예시 데이터입니다. 실제 고객, 병원, 항공편, 차량 정보가 아닙니다.
// 모든 시각은 한국 시간(KST) 기준 'YYYY-MM-DDTHH:mm' 문자열입니다.

export const PRESETS = [
  { id: 'd6', at: '2026-12-08T10:00', label: { id: '6 hari sebelum berangkat', ko: '출국 6일 전' } },
  { id: 'eve', at: '2026-12-13T20:00', label: { id: 'Malam sebelum berangkat', ko: '출국 전날 밤' } },
  { id: 'surgery', at: '2026-12-16T06:30', label: { id: 'Pagi hari operasi', ko: '수술 당일 아침' } },
  { id: 'recovery', at: '2026-12-20T10:00', label: { id: 'Pemulihan hari ke-4', ko: '회복 4일차' } },
  { id: 'prereturn', at: '2026-12-22T10:00', label: { id: '2 hari sebelum pulang', ko: '귀국 2일 전' } },
];

export const TRIP = {
  customer: { name: 'Maya K.', dob: '1994-03-12', companions: 1 },
  procedure: { id: 'Kontur wajah', ko: '안면 윤곽' },
  city: { id: 'Seoul, Korea', ko: '서울' },
  start: '2026-12-14T08:30',
  end: '2026-12-24T11:25',
  concierge: { name: 'Ayu', role: { id: 'Concierge Anda', ko: '담당 컨시어지' } },
  checklist: {
    d6: [
      { id: 'Cek masa berlaku paspor dan visa', ko: '여권과 비자 유효기간 확인' },
      { id: 'Care Kit sudah diterima', ko: 'Care Kit 수령 확인' },
      { id: 'Baca panduan sebelum operasi', ko: '수술 전 가이드 읽기' },
    ],
    eve: [
      { id: 'Simpan nomor concierge di ponsel', ko: '컨시어지 연락처 저장' },
      { id: 'Cek titik temu di bandara', ko: '공항 만나는 장소 확인' },
      { id: 'Siapkan paspor dan dokumen perjalanan', ko: '여권과 여행 서류 준비' },
    ],
    surgery: [
      { id: 'Ikuti panduan puasa dari klinik', ko: '병원이 안내한 금식 지침 따르기' },
      { id: 'Jemputan di lobi hotel pukul 08.00', ko: '08:00 호텔 로비에서 픽업' },
      { id: 'Bawa paspor', ko: '여권 지참' },
    ],
    recovery: [
      { id: 'Ikuti panduan pemulihan dari klinik', ko: '병원이 안내한 회복 지침 따르기' },
      { id: 'Cek jadwal kontrol berikutnya', ko: '다음 경과 확인 일정 보기' },
      { id: 'Kirim foto kondisi ke concierge', ko: '컨시어지에게 상태 사진 보내기' },
    ],
    prereturn: [
      { id: 'Cek jam lepas jahitan', ko: '실밥 제거 시간 확인' },
      { id: 'Cek jam antar ke bandara', ko: '공항 배웅 시간 확인' },
      { id: 'Siapkan oleh-oleh untuk keluarga', ko: '가족 선물 준비' },
    ],
  },
  events: [
    {
      id: 'c1', type: 'consult', at: '2026-11-22T21:00', tz: 'WIB', status: 'confirmed',
      title: { id: 'Konsultasi online', ko: '온라인 상담' },
      place: { id: 'Video call WhatsApp', ko: 'WhatsApp 영상 통화' },
      who: { id: 'Tim CS MyVenus', ko: 'MyVenus CS팀' },
    },
    {
      id: 'c2', type: 'consult', at: '2026-11-29T15:00', tz: 'WIB', status: 'confirmed',
      title: { id: 'Sesi konsultasi dengan dokter Korea', ko: '한국 원장 현지 상담회' },
      place: { id: 'Jakarta Selatan (contoh lokasi)', ko: '자카르타 남부 (예시 장소)' },
      who: { id: 'Dokter bedah dan penerjemah', ko: '집도의와 통역' },
    },
    {
      id: 'f1', type: 'flight', at: '2026-12-14T01:15', tz: 'WIB', status: 'confirmed',
      title: { id: 'Berangkat dari Jakarta', ko: '자카르타 출발' },
      place: { id: 'Bandara Soekarno-Hatta', ko: '수카르노하타 공항' },
      flightNo: 'XX 878',
    },
    {
      id: 'p1', type: 'pickup', at: '2026-12-14T09:20', status: 'confirmed', changeable: ['flight', 'time', 'companion'],
      title: { id: 'Jemputan bandara', ko: '공항 픽업' },
      place: { id: 'Bandara Incheon, pintu kedatangan B (contoh)', ko: '인천공항 입국장 B 출구 (예시)' },
      who: { id: 'Ayu (concierge) dan sopir', ko: 'Ayu(컨시어지)와 기사' },
      flightNo: 'XX 878', flightAt: '2026-12-14T08:30',
      vehicle: { id: 'Van hitam, 7 kursi', ko: '검은색 7인승 밴' },
      note: { id: 'Ayu menunggu dengan papan nama "Maya K." di depan pintu B.', ko: 'Ayu가 B 출구 앞에서 "Maya K." 이름표를 들고 기다립니다.' },
    },
    {
      id: 'h1', type: 'hotel', at: '2026-12-14T11:00', status: 'pending',
      title: { id: 'Check-in hotel', ko: '호텔 체크인' },
      place: { id: 'Hotel dekat klinik (contoh)', ko: '병원 근처 호텔 (예시)' },
      pendingNote: { id: 'Early check-in sedang dikonfirmasi hotel. Perkiraan kepastian: 12 Des.', ko: '얼리 체크인을 호텔에 확인하고 있습니다. 확정 예상: 12월 12일.' },
    },
    {
      id: 'e1', type: 'clinic', at: '2026-12-15T10:00', status: 'confirmed',
      title: { id: 'Pemeriksaan dan konsultasi sebelum operasi', ko: '수술 전 검사와 상담' },
      place: { id: 'Klinik partner (contoh)', ko: '파트너 병원 (예시)' },
      who: { id: 'Dokter bedah, Ayu sebagai penerjemah', ko: '집도의, 통역 Ayu' },
      note: { id: 'Jemputan di lobi hotel pukul 09.30.', ko: '09:30 호텔 로비에서 픽업합니다.' },
    },
    {
      id: 'p2', type: 'pickup', at: '2026-12-16T08:00', status: 'confirmed', changeable: ['time'],
      title: { id: 'Jemputan ke klinik', ko: '병원 이동 픽업' },
      place: { id: 'Lobi hotel', ko: '호텔 로비' },
      who: { id: 'Ayu (concierge) dan sopir', ko: 'Ayu(컨시어지)와 기사' },
      vehicle: { id: 'Van hitam, 7 kursi', ko: '검은색 7인승 밴' },
    },
    {
      id: 's1', type: 'surgery', at: '2026-12-16T09:00', status: 'confirmed', sensitive: true,
      title: { id: 'Operasi', ko: '수술' },
      place: { id: 'Klinik partner (contoh)', ko: '파트너 병원 (예시)' },
      who: { id: 'Dokter bedah, Ayu mendampingi', ko: '집도의, Ayu 동행' },
    },
    {
      id: 'r1', type: 'clinic', at: '2026-12-17T14:00', status: 'confirmed',
      title: { id: 'Kontrol pertama', ko: '첫 경과 확인' },
      place: { id: 'Klinik partner (contoh)', ko: '파트너 병원 (예시)' },
      who: { id: 'Ayu mendampingi', ko: 'Ayu 동행' },
    },
    {
      id: 'r2', type: 'clinic', at: '2026-12-19T11:00', status: 'confirmed',
      title: { id: 'Kontrol kedua', ko: '두 번째 경과 확인' },
      place: { id: 'Klinik partner (contoh)', ko: '파트너 병원 (예시)' },
      who: { id: 'Ayu mendampingi', ko: 'Ayu 동행' },
    },
    {
      id: 'r3', type: 'clinic', at: '2026-12-23T00:00', timeTbd: true, status: 'pending',
      title: { id: 'Lepas jahitan', ko: '실밥 제거' },
      place: { id: 'Klinik partner (contoh)', ko: '파트너 병원 (예시)' },
      pendingNote: { id: 'Jam ditentukan dokter setelah kontrol kedua. Perkiraan kepastian: 19 Des.', ko: '시간은 두 번째 경과 확인 뒤 집도의가 정합니다. 확정 예상: 12월 19일.' },
    },
    {
      id: 'p3', type: 'pickup', at: '2026-12-24T08:30', prevAt: '2026-12-24T09:00', status: 'changed', changeable: ['flight', 'time', 'companion'],
      title: { id: 'Antar ke bandara', ko: '공항 배웅' },
      place: { id: 'Lobi hotel', ko: '호텔 로비' },
      who: { id: 'Ayu (concierge) dan sopir', ko: 'Ayu(컨시어지)와 기사' },
      flightNo: 'XX 879', flightAt: '2026-12-24T11:25',
      vehicle: { id: 'Van hitam, 7 kursi', ko: '검은색 7인승 밴' },
      changeNote: { id: 'Dimajukan 30 menit karena perkiraan lalu lintas pagi.', ko: '아침 교통 상황을 고려해 30분 앞당겼습니다.' },
    },
  ],
};

export const ICON = { consult: '💬', flight: '✈️', pickup: '🚐', hotel: '🏨', clinic: '🏥', surgery: '🩺', reco: '🧭' };

export const STR = {
  id: {
    proto: 'Prototipe usulan · bukan layanan resmi MyVenus · data contoh', unofficial: 'Ini prototipe untuk uji coba, bukan layanan resmi MyVenus. Semua nama, jadwal, dan harga adalah contoh.', demoNow: 'Simulasi waktu', ops: 'Layar tim operasional', reset: 'Reset',
    waHeader: 'MyVenus Notifications', waMsg: 'Halo Maya, perjalanan Anda ke Seoul sudah terjadwal. Lihat jadwal konsultasi, jemputan, dan operasi Anda di satu halaman.',
    waOpen: 'Buka perjalanan saya', waNote: 'Tanpa kata sandi. Tautan ini khusus untuk Anda.',
    hello: 'Halo', tripTo: 'Perjalanan ke', dMinus: 'hari lagi berangkat', dDay: 'Hari ke-', dOf: ' di Korea', tripDone: 'Perjalanan selesai',
    next: 'Jadwal berikutnya', seeDetail: 'Lihat detail', today: 'Yang perlu disiapkan', timeline: 'Semua jadwal', home: 'Beranda',
    confirmed: 'Pasti', pending: 'Sedang dicek', changed: 'Berubah', tbd: 'Jam belum pasti',
    legend: 'Arti status', lConfirmed: 'Jadwal sudah pasti.', lPending: 'Belum pasti. Kami kabari lewat WhatsApp begitu pasti.', lChanged: 'Ada perubahan dari jadwal sebelumnya.',
    when: 'Waktu', where: 'Tempat', who: 'Siapa', flight: 'Penerbangan', vehicle: 'Kendaraan', lands: 'mendarat', departs: 'berangkat',
    was: 'Sebelumnya', contact: 'Hubungi Ayu lewat WhatsApp', askChange: 'Minta perubahan', back: 'Kembali',
    procedure: 'Jenis operasi', show: 'Tampilkan', verifyTitle: 'Konfirmasi tanggal lahir', verifyBody: 'Untuk menjaga privasi, detail medis hanya tampil setelah konfirmasi.', verifyBtn: 'Konfirmasi', verifyErr: 'Tanggal lahir tidak cocok.', cancel: 'Batal',
    changeTitle: 'Minta perubahan', changeFor: 'Untuk jadwal', kFlight: 'Penerbangan saya berubah', kTime: 'Saya ingin jam yang berbeda', kCompanion: 'Jumlah pendamping berubah',
    fFlightNo: 'Nomor penerbangan baru', fFlightAt: 'Waktu baru (waktu Korea)', fTime: 'Jam yang diinginkan (waktu Korea)', fCompanions: 'Jumlah pendamping', fNote: 'Catatan (opsional)',
    send: 'Kirim permintaan', changeHint: 'Concierge akan mengecek dan mengabari Anda. Jadwal belum berubah sampai dikonfirmasi.', sent: 'Permintaan terkirim. Status menjadi "Sedang dicek".', need: 'Mohon isi bagian yang wajib.',
    reqPending: 'Permintaan perubahan Anda sedang dicek concierge.', help: 'Butuh bantuan? Chat concierge', demoOnly: 'Di prototipe ini tombol WhatsApp tidak mengirim pesan.',
    past: 'Selesai', kst: 'waktu Korea', wib: 'WIB',
  },
  ko: {
    proto: '제안용 프로토타입 · MyVenus 공식 서비스 아님 · 예시 데이터', unofficial: '테스트용 프로토타입이며 MyVenus 공식 서비스가 아닙니다. 이름, 일정, 가격은 모두 예시입니다.', demoNow: '시점 시뮬레이션', ops: '운영팀 화면', reset: '초기화',
    waHeader: 'MyVenus Notifications', waMsg: 'Maya 님, 서울 여정이 확정되었습니다. 상담, 픽업, 수술 일정을 한 화면에서 확인하세요.',
    waOpen: '내 여정 열기', waNote: '비밀번호가 필요 없습니다. 본인 전용 링크입니다.',
    hello: '안녕하세요', tripTo: '여정:', dMinus: '일 뒤 출국', dDay: '한국 체류 ', dOf: '일차', tripDone: '여정 종료',
    next: '다음 일정', seeDetail: '상세 보기', today: '지금 준비할 것', timeline: '전체 일정', home: '홈',
    confirmed: '확정', pending: '확인 중', changed: '변경됨', tbd: '시간 미정',
    legend: '상태 안내', lConfirmed: '확정된 일정입니다.', lPending: '아직 정해지지 않았습니다. 확정되면 WhatsApp으로 알려 드립니다.', lChanged: '이전 일정에서 바뀌었습니다.',
    when: '일시', where: '장소', who: '담당', flight: '항공편', vehicle: '차량', lands: '도착', departs: '출발',
    was: '이전', contact: 'WhatsApp으로 Ayu에게 연락', askChange: '변경 요청', back: '뒤로',
    procedure: '수술 종류', show: '보기', verifyTitle: '생년월일 확인', verifyBody: '개인정보 보호를 위해 의료 정보는 확인 뒤에만 표시합니다.', verifyBtn: '확인', verifyErr: '생년월일이 일치하지 않습니다.', cancel: '취소',
    changeTitle: '변경 요청', changeFor: '대상 일정', kFlight: '항공편이 바뀌었어요', kTime: '시간을 바꾸고 싶어요', kCompanion: '동행 인원이 바뀌었어요',
    fFlightNo: '새 항공편 번호', fFlightAt: '새 시각 (한국 시간)', fTime: '희망 시각 (한국 시간)', fCompanions: '동행 인원', fNote: '메모 (선택)',
    send: '요청 보내기', changeHint: '컨시어지가 확인한 뒤 알려 드립니다. 확정 전까지 일정은 바뀌지 않습니다.', sent: '요청을 보냈습니다. 상태가 "확인 중"으로 바뀝니다.', need: '필수 항목을 입력해 주세요.',
    reqPending: '변경 요청을 컨시어지가 확인하고 있습니다.', help: '도움이 필요하면 컨시어지에게 채팅', demoOnly: '프로토타입에서는 WhatsApp 버튼이 메시지를 보내지 않습니다.',
    past: '완료', kst: '한국 시간', wib: 'WIB',
  },
};

// ---------- 프로토타입 2: 방한 일정 맞춤 추천 ----------
// 회복 단계 규칙(예시). 실제 값은 컨시어지팀과 병원이 정합니다.
// 수술 후 경과 일수 → 허용 활동 수준 (0 휴식, 1 가벼운 활동, 2 중간 활동, 3 많이 걷는 활동)
export const RULES = [
  { from: 0, to: 2, level: 0 },
  { from: 3, to: 4, level: 1 },
  { from: 5, to: 7, level: 2 },
  { from: 8, to: 99, level: 3 },
];
export const LEVELS = {
  1: { id: 'aktivitas ringan', ko: '가벼운 활동' },
  2: { id: 'aktivitas sedang', ko: '중간 활동' },
  3: { id: 'banyak berjalan', ko: '많이 걷는 활동' },
};
export const RATE = 11.5; // 예시 환율: 1 KRW ≈ 11.5 IDR

export const CATS = [
  { id: 'hotel', icon: '🏨', title: { id: 'Hotel dekat klinik', ko: '병원 근처 호텔' }, sub: { id: 'Satu hotel untuk seluruh masa tinggal', ko: '체류 기간 전체를 한 곳에서' } },
  { id: 'trip', icon: '🗺️', title: { id: 'Jalan-jalan saat pemulihan', ko: '회복 중 나들이' }, sub: { id: 'Sesuai tahap pemulihan Anda', ko: '회복 단계에 맞춰' } },
  { id: 'gift', icon: '🎁', title: { id: 'Oleh-oleh', ko: '기념품' }, sub: { id: 'Diantar ke hotel sebelum pulang', ko: '귀국 전 호텔로 배송' } },
];

export const ITEMS = [
  {
    id: 'h-a', cat: 'hotel', at: '2026-12-14T15:00', price: 1450000, halal: false,
    name: { id: 'Hotel A (contoh)', ko: 'A 호텔 (예시)' }, place: { id: '6 menit jalan kaki ke klinik', ko: '병원까지 걸어서 6분' },
    unit: { id: '10 malam, 1 kamar', ko: '10박, 객실 1개' },
    reason: { id: 'Paling dekat. Setelah operasi Anda tidak perlu naik mobil untuk kontrol.', ko: '가장 가깝습니다. 수술 뒤 경과 확인에 차를 탈 필요가 없습니다.' },
    facts: [{ id: 'Lift dan kamar tenang', ko: '엘리베이터, 조용한 객실' }, { id: 'Sarapan bisa diantar ke kamar', ko: '조식 룸서비스 가능' }],
  },
  {
    id: 'h-b', cat: 'hotel', at: '2026-12-14T15:00', price: 1100000, halal: true,
    name: { id: 'Hotel B (contoh)', ko: 'B 호텔 (예시)' }, place: { id: '8 menit naik mobil ke klinik', ko: '병원까지 차로 8분' },
    unit: { id: '10 malam, 1 kamar', ko: '10박, 객실 1개' },
    reason: { id: 'Ada restoran halal 3 menit dari hotel. Pendamping mudah mencari makan.', ko: '호텔에서 3분 거리에 할랄 식당이 있어 동행이 식사하기 쉽습니다.' },
    facts: [{ id: 'Restoran halal di dekat hotel', ko: '근처 할랄 식당' }, { id: 'Ruang salat di lobi', ko: '로비에 기도 공간' }],
  },
  {
    id: 'h-c', cat: 'hotel', at: '2026-12-14T15:00', price: 980000, halal: true,
    name: { id: 'Residence C (contoh)', ko: 'C 레지던스 (예시)' }, place: { id: '12 menit naik mobil ke klinik', ko: '병원까지 차로 12분' },
    unit: { id: '10 malam, 2 kamar tidur', ko: '10박, 침실 2개' },
    reason: { id: 'Ada dapur dan dua kamar tidur. Cocok karena Anda datang dengan 1 pendamping.', ko: '주방과 침실 2개가 있습니다. 동행 1명과 오시는 일정에 맞습니다.' },
    facts: [{ id: 'Dapur untuk masak sendiri', ko: '직접 조리할 수 있는 주방' }, { id: 'Mesin cuci di kamar', ko: '객실 내 세탁기' }],
  },
  {
    id: 't-walk', cat: 'trip', at: '2026-12-20T15:00', price: 60000, level: 1, halal: true,
    name: { id: 'Jalan santai di taman dan kafe', ko: '공원 산책과 카페' }, place: { id: '10 menit dari hotel, 1,5 jam', ko: '호텔에서 10분, 1시간 30분' },
    unit: { id: '2 orang, termasuk kendaraan', ko: '2인, 차량 포함' },
    reason: { id: 'Dekat dan singkat. Banyak tempat duduk, bisa kembali kapan saja.', ko: '가깝고 짧습니다. 앉을 곳이 많고 언제든 돌아올 수 있습니다.' },
    facts: [{ id: 'Kafe dengan menu tanpa babi dan alkohol', ko: '돼지고기·주류 없는 메뉴가 있는 카페' }],
  },
  {
    id: 't-indoor', cat: 'trip', at: '2026-12-21T13:00', price: 140000, level: 2, halal: false,
    name: { id: 'Akuarium dan mal dalam ruangan', ko: '실내 아쿠아리움과 쇼핑몰' }, place: { id: '25 menit naik mobil, 3 jam', ko: '차로 25분, 3시간' },
    unit: { id: '2 orang, tiket dan kendaraan', ko: '2인, 입장권과 차량' },
    reason: { id: 'Dalam ruangan, tidak kena matahari dan udara dingin.', ko: '실내라서 햇빛과 찬 공기를 피합니다.' },
    facts: [{ id: 'Kursi roda bisa dipinjam', ko: '휠체어 대여 가능' }],
  },
  {
    id: 't-museum', cat: 'trip', at: '2026-12-22T13:00', price: 110000, level: 2, halal: true,
    name: { id: 'Museum dan makan siang halal', ko: '박물관과 할랄 점심' }, place: { id: '20 menit naik mobil, 3 jam', ko: '차로 20분, 3시간' },
    unit: { id: '2 orang, termasuk kendaraan', ko: '2인, 차량 포함' },
    reason: { id: 'Jalur datar dan banyak tempat istirahat. Makan siang di restoran halal.', ko: '동선이 평탄하고 쉴 곳이 많습니다. 점심은 할랄 식당에서 합니다.' },
    facts: [{ id: 'Restoran bersertifikat halal', ko: '할랄 인증 식당' }, { id: 'Ruang salat di museum', ko: '박물관 내 기도 공간' }],
  },
  {
    id: 't-palace', cat: 'trip', at: '2026-12-22T10:00', price: 180000, level: 3, halal: true,
    name: { id: 'Istana dan sewa hanbok', ko: '고궁과 한복 체험' }, place: { id: '30 menit naik mobil, 4 jam', ko: '차로 30분, 4시간' },
    unit: { id: '2 orang, termasuk kendaraan', ko: '2인, 차량 포함' },
    reason: { id: 'Banyak berjalan di luar ruangan.', ko: '야외에서 많이 걷습니다.' },
    facts: [{ id: 'Sebagian besar di luar ruangan', ko: '대부분 야외' }],
  },
  {
    id: 'g-skin', cat: 'gift', at: '2026-12-23T18:00', price: 95000, halal: false,
    name: { id: 'Paket skincare untuk 3 orang', ko: '스킨케어 선물 세트 3인분' }, place: { id: 'Diantar ke hotel', ko: '호텔로 배송' },
    unit: { id: '3 set', ko: '3세트' },
    reason: { id: 'Ringan dan tidak mudah pecah di koper.', ko: '가볍고 캐리어에서 깨지지 않습니다.' },
    facts: [{ id: 'Sudah dibungkus kado', ko: '선물 포장 포함' }],
  },
  {
    id: 'g-snack', cat: 'gift', at: '2026-12-23T18:00', price: 70000, halal: true,
    name: { id: 'Paket camilan halal Korea', ko: '한국 할랄 간식 세트' }, place: { id: 'Diantar ke hotel', ko: '호텔로 배송' },
    unit: { id: '1 kotak besar', ko: '대형 1박스' },
    reason: { id: 'Mudah dibagi untuk keluarga dan rekan kerja.', ko: '가족과 동료에게 나눠 주기 좋습니다.' },
    facts: [{ id: 'Semua berlabel halal', ko: '전 품목 할랄 표기' }],
  },
  {
    id: 'g-mask', cat: 'gift', at: '2026-12-23T18:00', price: 45000, halal: false,
    name: { id: 'Sheet mask isi 30', ko: '시트 마스크 30매' }, place: { id: 'Diantar ke hotel', ko: '호텔로 배송' },
    unit: { id: '30 lembar', ko: '30매' },
    reason: { id: 'Pilihan paling hemat untuk banyak orang.', ko: '여러 사람에게 줄 때 가장 부담이 적습니다.' },
    facts: [{ id: 'Tipis, hemat tempat', ko: '얇아서 자리 차지가 적음' }],
  },
];

Object.assign(STR.id, {
  recoTitle: 'Rekomendasi untuk jadwal Anda', opensOn: 'Dibuka', closed: 'Tahap ini sudah lewat', options: 'pilihan',
  halalOnly: 'Hanya yang ramah halal', why: 'Kenapa ini', price: 'Perkiraan harga', approx: 'sekitar',
  rateNote: 'Kurs contoh. Tagihan dalam won Korea (KRW).', ruleNote: 'Aturan pemulihan di prototipe ini contoh. Aturan asli ditetapkan klinik.',
  dayAfter: 'Hari ke-{d} setelah operasi', restNote: 'Tahap ini untuk istirahat. Belum ada rekomendasi jalan-jalan.',
  lockedNote: 'Belum disarankan untuk tahap pemulihan pada tanggal ini.', askConcierge: 'Tanya concierge',
  addPlan: 'Masukkan ke jadwal', savedNote: 'Tersimpan sementara di jadwal Anda. Belum dipesan.', reqBook: 'Minta pemesanan', remove: 'Hapus dari jadwal',
  reqNote: 'Concierge sedang mengecek ketersediaan dan harga pasti.', payableNote: 'Tersedia. Selesaikan pembayaran untuk memastikan.', payNow: 'Bayar sekarang',
  payTitle: 'Pembayaran', total: 'Total', cancelPolicy: 'Batas pembatalan dan aturan refund ditampilkan di sini sebelum Anda membayar (contoh; ditetapkan tim operasional).',
  payBtn: 'Bayar (simulasi)', payDemo: 'Ini simulasi. Tidak ada pembayaran sungguhan.', paidNote: 'Sudah dibayar. Jadwal ini sudah pasti.', paidToast: 'Pembayaran berhasil (simulasi).',
  declinedNote: 'Maaf, pilihan ini tidak tersedia.', draft: 'Sementara', pay: 'Menunggu pembayaran', payBanner: 'Ada pemesanan yang menunggu pembayaran',
  recheck: 'Tahap pemulihan Anda berubah. Mohon cek ulang dengan concierge.', addedToast: 'Masuk ke jadwal sebagai sementara.', reqToast: 'Permintaan pemesanan terkirim.',
  dateLbl: 'Tanggal', forLbl: 'Untuk',
});
Object.assign(STR.ko, {
  recoTitle: '내 일정에 맞는 추천', opensOn: '열리는 날', closed: '지난 단계입니다', options: '개',
  halalOnly: '할랄 친화만 보기', why: '추천 이유', price: '예상 금액', approx: '약',
  rateNote: '예시 환율입니다. 청구 통화는 원화(KRW)입니다.', ruleNote: '이 프로토타입의 회복 규칙은 예시입니다. 실제 규칙은 병원이 정합니다.',
  dayAfter: '수술 후 {d}일차', restNote: '쉬어야 하는 단계입니다. 나들이 추천이 아직 없습니다.',
  lockedNote: '이 날짜의 회복 단계에서는 권하지 않습니다.', askConcierge: '컨시어지에게 물어보기',
  addPlan: '일정에 담기', savedNote: '일정에 임시로 담았습니다. 아직 예약되지 않았습니다.', reqBook: '예약 요청', remove: '일정에서 빼기',
  reqNote: '컨시어지가 가능 여부와 확정 금액을 확인하고 있습니다.', payableNote: '예약할 수 있습니다. 결제하면 확정됩니다.', payNow: '지금 결제',
  payTitle: '결제', total: '합계', cancelPolicy: '결제 전에 취소 기한과 환불 기준을 여기에 표시합니다 (예시, 운영팀 확정 필요).',
  payBtn: '결제 (모의)', payDemo: '모의 결제입니다. 실제 결제는 일어나지 않습니다.', paidNote: '결제를 마쳤습니다. 확정된 일정입니다.', paidToast: '결제 완료 (모의).',
  declinedNote: '죄송합니다. 예약할 수 없는 항목입니다.', draft: '임시', pay: '결제 대기', payBanner: '결제를 기다리는 예약이 있습니다',
  recheck: '회복 단계가 바뀌었습니다. 컨시어지와 다시 확인해 주세요.', addedToast: '일정에 임시로 담았습니다.', reqToast: '예약 요청을 보냈습니다.',
  dateLbl: '날짜', forLbl: '구성',
});

// ---------- 프로토타입 3: 파트너 병원 상품 연결 ----------
// 병원명, 시술, 가격, 최소 경과 일수는 모두 예시입니다. 실제 기준은 병원이 정합니다.
export const HOSPITALS = {
  A: { id: 'Klinik partner A (contoh) · klinik operasi Anda', ko: '파트너 병원 A (예시) · 집도 병원' },
  B: { id: 'Klinik kulit partner B (contoh)', ko: '파트너 피부과 B (예시)' },
};
export const DOWNTIME = {
  none: { id: 'Tanpa masa pemulihan', ko: '회복 기간 없음' },
  short: { id: 'Pemulihan 1–2 hari', ko: '회복 1~2일' },
  long: { id: 'Pemulihan 3 hari atau lebih', ko: '회복 3일 이상' },
};
export const PRODUCTS = [
  { id: 'a1', hospital: 'A', same: true, minutes: 40, down: 'none', minDays: 3, min: 80000, max: 120000, home: false,
    name: { id: 'Perawatan pereda bengkak', ko: '붓기 완화 관리' },
    desc: { id: 'Dilakukan di klinik operasi Anda, bisa digabung dengan jadwal kontrol.', ko: '집도 병원에서 하며 경과 확인 일정과 함께 받을 수 있습니다.' } },
  { id: 'a2', hospital: 'A', same: true, minutes: 30, down: 'none', minDays: 7, min: 100000, max: 180000, home: true,
    name: { id: 'Perawatan bekas luka', ko: '흉터 관리' },
    desc: { id: 'Dimulai setelah jahitan dilepas.', ko: '실밥 제거 뒤에 시작합니다.' } },
  { id: 'b1', hospital: 'B', same: false, minutes: 60, down: 'none', minDays: 5, min: 150000, max: 250000, home: true,
    name: { id: 'Perawatan kulit menenangkan', ko: '진정 피부 관리' },
    desc: { id: 'Perawatan wajah ringan tanpa alat panas.', ko: '열 기기를 쓰지 않는 가벼운 얼굴 관리입니다.' } },
  { id: 'b2', hospital: 'B', same: false, minutes: 50, down: 'none', minDays: 3, min: 90000, max: 140000, home: false,
    name: { id: 'Perawatan kulit kepala', ko: '두피 관리' },
    desc: { id: 'Tidak menyentuh area operasi.', ko: '수술 부위에 닿지 않습니다.' } },
  { id: 'b3', hospital: 'B', same: false, minutes: 30, down: 'short', minDays: 10, min: 200000, max: 350000, home: true,
    name: { id: 'Laser toning', ko: '레이저 토닝' },
    desc: { id: 'Perlu jarak waktu yang cukup dari operasi.', ko: '수술과 충분한 간격이 필요합니다.' } },
  { id: 'b4', hospital: 'B', same: false, minutes: 60, down: 'long', minDays: 14, min: 600000, max: 1200000, home: true,
    name: { id: 'Lifting tanpa bedah', ko: '비수술 리프팅' },
    desc: { id: 'Perlu jarak waktu yang cukup dari operasi.', ko: '수술과 충분한 간격이 필요합니다.' } },
];

Object.assign(STR.id, {
  careTitle: 'Perawatan selama di Korea', careSub: 'Dari klinik partner, sesuai jadwal Anda', careNote: 'Bisa atau tidaknya digabung dengan operasi Anda diputuskan dokter. Karena itu langkah pertamanya konsultasi, bukan pembelian.',
  canOn: 'Bisa pada', noDate: 'Tidak ada tanggal yang cocok selama kunjungan ini.', atHome: 'Bisa dilakukan di klinik Indonesia setelah pulang.', nextVisit: 'Bisa direncanakan untuk kunjungan berikutnya.',
  askHome: 'Tanya untuk setelah pulang', minutesLbl: 'menit', priceRange: 'Kisaran harga', priceAfter: 'Harga pasti diberikan setelah konsultasi.', hospitalLbl: 'Klinik', durationLbl: 'Durasi',
  pickDate: 'Pilih tanggal yang Anda inginkan', askConsult: 'Minta konsultasi', consultSent: 'Permintaan konsultasi terkirim.',
  leadPending: 'CS sedang mengecek ke klinik. Kami kabari lewat WhatsApp.', leadCross: 'Kami juga memastikan ke klinik operasi Anda bahwa perawatan ini aman digabung.',
  quoteTitle: 'Penawaran dari klinik', deposit: 'Deposit', acceptPay: 'Terima dan bayar deposit (simulasi)', booked: 'Sudah dipesan. Masuk ke jadwal sebagai pasti.', bookedToast: 'Deposit dibayar (simulasi). Jadwal sudah pasti.',
  leadDeclined: 'Klinik menyarankan untuk tidak melakukannya pada kunjungan ini.', quoteChip: 'Ada penawaran', exampleRule: 'Jarak hari dari operasi di prototipe ini contoh. Aturan asli ditetapkan klinik.',
});
Object.assign(STR.ko, {
  careTitle: '한국에 있는 동안 받을 수 있는 시술', careSub: '파트너 병원 상품을 내 일정에 맞춰', careNote: '수술과 함께 받아도 되는지는 의료진이 판단합니다. 그래서 첫 단계는 구매가 아니라 상담 요청입니다.',
  canOn: '가능한 날', noDate: '이번 체류 중에는 맞는 날짜가 없습니다.', atHome: '귀국 후 인도네시아 클리닉에서 받을 수 있습니다.', nextVisit: '다음 방문 때로 계획할 수 있습니다.',
  askHome: '귀국 후 일정으로 문의', minutesLbl: '분', priceRange: '가격 범위', priceAfter: '확정 금액은 상담 뒤에 안내합니다.', hospitalLbl: '병원', durationLbl: '소요 시간',
  pickDate: '원하는 날짜를 고르세요', askConsult: '상담 요청', consultSent: '상담 요청을 보냈습니다.',
  leadPending: 'CS가 병원에 확인하고 있습니다. WhatsApp으로 알려 드립니다.', leadCross: '집도 병원에도 함께 받아도 되는지 확인합니다.',
  quoteTitle: '병원 견적', deposit: '예약금', acceptPay: '수락하고 예약금 결제 (모의)', booked: '예약되었습니다. 확정된 일정입니다.', bookedToast: '예약금 결제 완료 (모의). 일정이 확정되었습니다.',
  leadDeclined: '병원이 이번 체류 중에는 받지 않기를 권했습니다.', quoteChip: '견적 도착', exampleRule: '이 프로토타입의 수술 후 경과 일수 기준은 예시입니다. 실제 기준은 병원이 정합니다.',
});
