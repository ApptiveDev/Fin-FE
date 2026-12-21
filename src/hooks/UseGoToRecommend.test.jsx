import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { LocationProbe, renderWithRoutes } from "../test/helpers";

vi.mock("../context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("../utils/recommendationResult", () => ({ readPersistedRecommendation: vi.fn() }));

import { useAuth } from "../context/AuthContext";
import { readPersistedRecommendation } from "../utils/recommendationResult";
import useGoToRecommend from "./UseGoToRecommend";

function Button() {
  const goToRecommend = useGoToRecommend();
  return <button onClick={goToRecommend}>추천 받기</button>;
}

function click(initialPath = "/introduce") {
  renderWithRoutes(render, { initialPath, routes: { [initialPath]: <><Button /><LocationProbe /></> } });
  fireEvent.click(screen.getByText("추천 받기"));
}

describe("추천 받기 버튼의 이동 규칙", () => {
  it("이 탭에 추천 결과가 있으면 결과 화면으로 간다", () => {
    useAuth.mockReturnValue({ accessToken: "token" });
    readPersistedRecommendation.mockReturnValue({ result: { category: "LONG_TERM" } });
    click();
    expect(screen.getByTestId("path").textContent).toBe("/products");
  });

  it("로그인했고 저장된 결과가 없으면 로딩 화면으로 간다", () => {
    useAuth.mockReturnValue({ accessToken: "token" });
    readPersistedRecommendation.mockReturnValue(null);
    click();
    expect(screen.getByTestId("path").textContent).toBe("/recommend/loading");
  });

  it("로그인하지 않았으면 바로 입력 화면으로 간다", () => {
    useAuth.mockReturnValue({ accessToken: null });
    readPersistedRecommendation.mockReturnValue(null);
    click();
    expect(screen.getByTestId("path").textContent).toBe("/recommend");
  });

  it("이미 입력 화면에 있으면 로딩 화면으로 보내지 않는다(직접 입력하려는 것이므로)", () => {
    useAuth.mockReturnValue({ accessToken: "token" });
    readPersistedRecommendation.mockReturnValue(null);
    click("/recommend");
    expect(screen.getByTestId("path").textContent).toBe("/recommend");
  });
});
