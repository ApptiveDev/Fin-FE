// 서버에는 "이메일 인증 여부"를 조회하는 API가 없어서, 이 브라우저에서 확인한 인증 상태를 따로 기억한다.
// 인증 메일 발송 시 pendingEmail을, 인증 완료 페이지(/verify-success) 진입 시 verifiedEmail을 기록한다.
const STORAGE_KEY = "fin-email-verification";

export function loadEmailVerification() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return {
      pendingEmail: typeof saved?.pendingEmail === "string" ? saved.pendingEmail : "",
      verifiedEmail: typeof saved?.verifiedEmail === "string" ? saved.verifiedEmail : "",
    };
  } catch {
    return { pendingEmail: "", verifiedEmail: "" };
  }
}

function save(value) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  return value;
}

// 탈퇴처럼 이 브라우저의 계정 정보를 모두 지울 때 쓴다.
export function clearEmailVerification() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 지우지 못해도 탈퇴 흐름은 계속 진행한다.
  }
}

export function markEmailPending(email) {
  return save({ ...loadEmailVerification(), pendingEmail: email });
}

export function markEmailVerified(email) {
  return save({ pendingEmail: "", verifiedEmail: email });
}
