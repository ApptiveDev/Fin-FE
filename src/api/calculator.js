import client, { withAuth } from "./client";

// 예금/적금 만기 수령액을 서버에서 계산한다. (약관 동의 사용자 전용)
// 응답: { principal, maturityAmount, preTaxInterest, taxRate, interestTax, afterTaxAmount, assumptionNote }
export async function requestCalculation(body, accessToken) {
  const res = await client.post("/calculator", body, withAuth(accessToken));
  return res.data;
}
