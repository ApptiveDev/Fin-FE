import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { renderWithRoutes } from "../test/helpers";

vi.mock("../context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("../utils/profileRecommendation", () => ({ searchWithSavedProfile: vi.fn() }));

import { useAuth } from "../context/AuthContext";
import { searchWithSavedProfile } from "../utils/profileRecommendation";
import RecommendLoading from "./RecommendLoading";

function open() {
  // 이 화면은 기다리는 동안 사용자가 다른 곳으로 이동했는지 실제 주소(window.location)로 확인한다.
  window.history.pushState({}, "", "/recommend/loading");
  renderWithRoutes(render, { initialPath: "/recommend/loading", routes: { "/recommend/loading": <RecommendLoading /> } });
}

beforeEach(() => {
  useAuth.mockReturnValue({ accessToken: "token" });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("추천 결과 로딩 화면", () => {
  it("불러오는 동안 안내 문구와 스피너를 보여준다", () => {
    searchWithSavedProfile.mockReturnValue(new Promise(() => {}));
    open();
    expect(screen.getByText("추천 결과를 불러오는 중…")).toBeTruthy();
    expect(document.querySelector("svg.animate-spin")).not.toBeNull();
  });

  it("저장된 정보로 검색이 끝나면 결과 화면으로 결과를 넘기며 이동한다", async () => {
    const recommendation = { request: { options: [] }, result: { category: "LONG_TERM" } };
    searchWithSavedProfile.mockResolvedValue(recommendation);
    open();
    await waitFor(() => expect(screen.getByTestId("path").textContent).toBe("/products"));
    expect(JSON.parse(screen.getByTestId("state").textContent)).toEqual({
      recommendationResult: recommendation.result,
      recommendationRequest: recommendation.request,
    });
    expect(searchWithSavedProfile).toHaveBeenCalledWith("token");
  });

  it("저장된 입력 정보가 없으면(null) 입력 화면으로 보낸다", async () => {
    searchWithSavedProfile.mockResolvedValue(null);
    open();
    await waitFor(() => expect(screen.getByTestId("path").textContent).toBe("/recommend"));
  });

  it("검색이 실패해도 입력 화면으로 보낸다", async () => {
    searchWithSavedProfile.mockRejectedValue(new Error("boom"));
    open();
    await waitFor(() => expect(screen.getByTestId("path").textContent).toBe("/recommend"));
  });

  it("로그인하지 않은 상태로 들어오면 검색하지 않고 입력 화면으로 보낸다", async () => {
    useAuth.mockReturnValue({ accessToken: null });
    open();
    await waitFor(() => expect(screen.getByTestId("path").textContent).toBe("/recommend"));
    expect(searchWithSavedProfile).not.toHaveBeenCalled();
  });

  it("기다리는 동안 사용자가 다른 화면으로 이동했다면 그 이동을 덮어쓰지 않는다", async () => {
    let finish;
    searchWithSavedProfile.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    open();
    window.history.pushState({}, "", "/mypage"); // 사용자가 다른 메뉴를 눌렀다고 가정
    finish({ request: {}, result: { category: "LONG_TERM" } });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.queryByTestId("path")).toBeNull(); // 이동하지 않고 그대로 로딩 화면에 머문다
  });
});
