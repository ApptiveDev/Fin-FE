// 개발 서버에서 주소에 ?mock=true를 붙이면 서버 없이 목 데이터로 화면을 확인할 수 있다.
export function isMockMode() {
  return import.meta.env.DEV && new URLSearchParams(window.location.search).get("mock") === "true";
}
