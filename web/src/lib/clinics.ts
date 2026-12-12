// 실제 공개 자료입니다(이 앱의 다른 데이터와 달리 예시가 아님).
// 출처: 법무부 보도자료 「법무부 케이(K)-의료관광 우수 유치기관 112곳으로 확대」(2026. 9. 21.)의
// 붙임 2 「2026 의료관광 우수유치기관 지정 현황」에서 진료과목이 '성형외과'인 19곳을 표기 그대로 옮겼습니다.
// again: 2025년 지정 현황(법무부 보도자료 2025. 9. 22. 붙임 2)의 성형외과 항목에도 있던 기관.
// 기관별 외국인 환자 수는 공개되지 않으므로 순위가 아니며, MyVenus의 제휴 여부와는 관계가 없습니다.
export const CLINIC_SOURCE = {
  url: "https://www.moj.go.kr/bbs/immigration/214/499647/download.do",
  period: "2026. 10. 1. ~ 2027. 9. 30.",
};

export const CLINICS: { name: string; region: "서울" | "부산" | "대구" | "제주"; again: boolean }[] = [
  { name: "김형진베이직성형외과", region: "서울", again: true },
  { name: "루비성형외과의원", region: "서울", again: false },
  { name: "나나성형외과", region: "서울", again: true },
  { name: "디에이성형외과", region: "서울", again: true },
  { name: "드림성형외과의원", region: "서울", again: true },
  { name: "리엔장성형외과의원", region: "서울", again: false },
  { name: "리엔장의원 (명동)", region: "서울", again: true },
  { name: "리엔장의원 (홍대)", region: "서울", again: true },
  { name: "기린성형외과", region: "서울", again: false },
  { name: "에이비성형외과의원", region: "서울", again: true },
  { name: "원진성형외과", region: "서울", again: true },
  { name: "JK 성형외과", region: "서울", again: true },
  { name: "픽셀랩성형외과의원", region: "서울", again: true },
  { name: "에이탑성형외과의원", region: "서울", again: false },
  { name: "청담여신성형외과의원", region: "서울", again: true },
  { name: "쉬즈성형외과", region: "부산", again: true },
  { name: "비엘성형외과의원", region: "대구", again: true },
  { name: "엣지 성형외과", region: "대구", again: false },
  { name: "VIP성형외과의원", region: "제주", again: false },
];
