// 필수 약관 중 아직 동의하지 않은 것이 있는지. (약관이 개정돼 주 버전이 오르면 기존 동의자도 agreed가 false가 된다)
// 서버는 이 경우 DB의 역할(userRole)은 그대로 두고, 새 액세스 토큰의 권한만 "약관 미동의"로 낮춘다.
// 그래서 /user/me의 userRole만 봐서는 알 수 없고 약관 목록으로 직접 확인해야 한다.
export function needsTermsConsent(terms) {
  return Array.isArray(terms) && terms.some((term) => term?.isRequired && !term?.agreed);
}
