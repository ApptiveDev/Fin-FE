import { describe, expect, it } from "vitest";
import { needsTermsConsent } from "./termConsent";

describe("needsTermsConsent", () => {
  it("필수 약관이 모두 동의 상태면 false", () => {
    expect(needsTermsConsent([
      { code: "SERVICE_TERMS", isRequired: true, agreed: true },
      { code: "MARKETING_TERMS", isRequired: false, agreed: false },
    ])).toBe(false);
  });

  it("개정으로 필수 약관의 동의가 빠졌으면 true", () => {
    expect(needsTermsConsent([
      { code: "SERVICE_TERMS", isRequired: true, agreed: true },
      { code: "PRIVACY_POLICY", isRequired: true, agreed: false },
    ])).toBe(true);
  });

  it("선택 약관만 동의하지 않은 것은 해당하지 않는다", () => {
    expect(needsTermsConsent([{ code: "LOCATION_SERVICE_TERMS", isRequired: false, agreed: false }])).toBe(false);
  });

  it("목록을 받지 못했거나 비어 있으면 막지 않는다", () => {
    expect(needsTermsConsent(null)).toBe(false);
    expect(needsTermsConsent(undefined)).toBe(false);
    expect(needsTermsConsent([])).toBe(false);
  });
});
