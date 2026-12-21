import client from "./client";

const cache = new Map();

// 가구원 수별 기준 중위소득(월, 만원 단위)을 서버에서 가져온다. (공개 API)
// 응답: { year, householdSize, p60, p80, p100, p120, p150, p180, empty }
// 데이터가 없거나(empty) 호출에 실패하면 null을 돌려주고, 호출한 쪽에서 금액 안내를 숨긴다.
export async function fetchMedianIncomes(householdSize) {
  if (cache.has(householdSize)) return cache.get(householdSize);

  try {
    const res = await client.post("/search/dynamic-form", {
      options: [],
      detailedOptions: { householdSize },
    });
    const incomes = res.data?.medianIncomes;
    const result = incomes && !incomes.empty ? incomes : null;
    cache.set(householdSize, result);
    return result;
  } catch (error) {
    console.error("기준 중위소득을 불러오지 못했어요:", error?.response?.status ?? error);
    return null;
  }
}
