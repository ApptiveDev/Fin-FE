import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// 테스트마다 그린 화면과 주소, 저장소를 비워서 서로 영향을 주지 않게 한다.
afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  window.localStorage.clear();
  window.history.pushState({}, "", "/");
});
