// 화면에 금액 안내를 붙이는 소득 구간. 180%는 디자인상 금액 없이 퍼센트만 보여준다.
const GUIDE_PERCENTS = [60, 80, 100, 120, 150];

// 중위소득 구간 옆에 보여줄 "월 154만원 이하" 문구.
// 서버 값이 있으면 그 값을 쓰고, 없을 때는 1인 가구 기본 문구만 보여준다. (가구원 수가 다르면 틀린 금액이라 숨긴다)
export function getIncomeGuide({ incomes, percent, householdSize, staticGuide = "" }) {
  if (!GUIDE_PERCENTS.includes(percent)) return "";

  const manwon = incomes?.[`p${percent}`];
  if (manwon > 0) return `월 ${manwon.toLocaleString("ko-KR")}만원 이하`;

  return householdSize === 1 ? staticGuide : "";
}

export function percentFromLabel(label = "") {
  const match = String(label).match(/\d+/);
  return match ? Number(match[0]) : null;
}
