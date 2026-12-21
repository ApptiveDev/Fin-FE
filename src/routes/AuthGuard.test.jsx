import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { renderWithRoutes } from "../test/helpers";

vi.mock("../context/AuthContext", () => ({ useAuth: vi.fn() }));

import { useAuth } from "../context/AuthContext";
import AuthGuard from "./AuthGuard";

function open(auth) {
  useAuth.mockReturnValue(auth);
  renderWithRoutes(render, {
    initialPath: "/mypage",
    routes: { "/mypage": <AuthGuard><div>보호된 화면</div></AuthGuard> },
  });
}

describe("AuthGuard", () => {
  it("로그인했고 약관에 동의한 사용자에게는 화면을 보여준다", () => {
    open({ accessToken: "t", userRole: "RECOMMENDATION", isInitialized: true });
    expect(screen.getByText("보호된 화면")).toBeTruthy();
  });

  it("로그인하지 않았으면 로그인 화면으로 보낸다", async () => {
    open({ accessToken: null, userRole: null, isInitialized: true });
    await waitFor(() => expect(screen.getByTestId("path").textContent).toBe("/login"));
    expect(screen.queryByText("보호된 화면")).toBeNull();
  });

  it("약관에 동의하지 않았으면(BEFORE_AGREED) 약관 화면으로 보낸다", async () => {
    open({ accessToken: "t", userRole: "BEFORE_AGREED", isInitialized: true });
    await waitFor(() => expect(screen.getByTestId("path").textContent).toBe("/terms"));
    expect(screen.queryByText("보호된 화면")).toBeNull();
  });

  it("토큰 갱신이 끝나기 전에는 어디로도 보내지 않고 비워 둔다", () => {
    open({ accessToken: null, userRole: null, isInitialized: false });
    expect(screen.queryByText("보호된 화면")).toBeNull();
    expect(screen.queryByTestId("path")).toBeNull();
  });
});
