import { describe, expect, it } from "vitest";
import { getIncomeGuide, percentFromLabel } from "./medianIncome";

describe("getIncomeGuide", () => {
  const incomes = { p60: 154, p100: 2564 };

  it("서버 금액이 있으면 가구원 수와 상관없이 그 금액을 보여준다", () => {
    expect(getIncomeGuide({ incomes, percent: 60, householdSize: 3 })).toBe("월 154만원 이하");
    expect(getIncomeGuide({ incomes, percent: 100, householdSize: 1 })).toBe("월 2,564만원 이하");
  });

  it("서버 금액이 없으면 1인 가구만 기본 문구를 보여준다", () => {
    expect(getIncomeGuide({ incomes: {}, percent: 80, householdSize: 1, staticGuide: "월 205만원 이하" })).toBe("월 205만원 이하");
    expect(getIncomeGuide({ incomes: {}, percent: 80, householdSize: 2, staticGuide: "월 205만원 이하" })).toBe("");
  });

  it("금액을 안내하지 않는 구간(예: 180%)은 빈 문자열이다", () => {
    expect(getIncomeGuide({ incomes: { p180: 999 }, percent: 180, householdSize: 1 })).toBe("");
  });
});

describe("percentFromLabel", () => {
  it("라벨에서 숫자를 꺼낸다", () => {
    expect(percentFromLabel("중위소득 60%")).toBe(60);
    expect(percentFromLabel("해당 없음")).toBeNull();
    expect(percentFromLabel()).toBeNull();
  });
});
