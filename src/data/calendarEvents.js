// 캘린더 기준일(오늘). 일정 데이터는 /calendar API에서 받는다.
const now = new Date();
export const CALENDAR_REFERENCE_DATE = new Date(now.getFullYear(), now.getMonth(), now.getDate());

// 내 만기 일정은 서버에 대응 API가 없어 임시 데이터로 둔다.
export const MATURITY_EVENT = {
  id: "kakao-maturity",
  name: "카카오뱅크 정기예금",
  institution: "카카오뱅크",
  category: "maturity",
  startDate: "2025-10-22",
  endDate: "2026-10-22",
  age: "가입 등록 상품",
  region: "본인 캘린더",
  tier: 1,
};
