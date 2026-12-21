// 서버(POST /calculator)와 같은 식으로 계산한다. 비로그인처럼 서버 계산을 쓸 수 없을 때의 대체값이다.
// 적금은 매월 초 같은 금액을 납입한다고 가정하고, 복리는 월복리다.
export function calculateInterestLocally({ isDeposit, interestType, taxType, amount, months, rate }) {
  const monthlyRate = rate / 12;
  const compound = interestType === "복리";

  let principal;
  let preTaxInterest;
  if (isDeposit) {
    principal = amount;
    preTaxInterest = compound
      ? amount * (((1 + monthlyRate) ** months) - 1)
      : amount * rate * months / 12;
  } else {
    principal = amount * months;
    if (!compound) preTaxInterest = amount * monthlyRate * months * (months + 1) / 2;
    else if (monthlyRate === 0) preTaxInterest = 0;
    else preTaxInterest = amount * (1 + monthlyRate) * (((1 + monthlyRate) ** months) - 1) / monthlyRate - principal;
  }

  const taxRate = taxType.includes("비과세") ? 0 : 0.154;
  const interestTax = preTaxInterest * taxRate;
  return {
    principal,
    interest: preTaxInterest,
    tax: interestTax,
    finalAmount: principal + preTaxInterest - interestTax,
  };
}
