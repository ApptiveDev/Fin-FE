import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

vi.mock("../api/client", () => ({ registerAuthHandlers: vi.fn() }));
vi.mock("../api/auth", () => ({ refreshAccessToken: vi.fn() }));
vi.mock("../api/account", () => ({ fetchMyAccount: vi.fn() }));
vi.mock("../api/terms", () => ({ fetchTerms: vi.fn() }));

import { refreshAccessToken } from "../api/auth";
import { fetchMyAccount } from "../api/account";
import { fetchTerms } from "../api/terms";
import { AuthProvider, useAuth } from "./AuthContext";

function Probe() {
  const { accessToken, userRole, isInitialized, isRoleLoading } = useAuth();
  return (
    <div>
      <span data-testid="init">{String(isInitialized)}</span>
      <span data-testid="token">{String(accessToken)}</span>
      <span data-testid="role">{String(userRole)}</span>
      <span data-testid="loading">{String(isRoleLoading)}</span>
    </div>
  );
}

const terms = () => [
  { code: "SERVICE_TERMS", isRequired: true, agreed: true },
  { code: "PRIVACY_POLICY", isRequired: true, agreed: true },
  { code: "MARKETING_TERMS", isRequired: false, agreed: false },
];

async function mount() {
  render(<AuthProvider><Probe /></AuthProvider>);
  await waitFor(() => expect(screen.getByTestId("init").textContent).toBe("true"));
}

const role = () => screen.getByTestId("role").textContent;
const settled = () => waitFor(() => expect(screen.getByTestId("loading").textContent).toBe("false"));

beforeEach(() => {
  refreshAccessToken.mockResolvedValue("token-1");
  fetchMyAccount.mockResolvedValue({ userRole: "RECOMMENDATION" });
  fetchTerms.mockResolvedValue(terms());
});

describe("AuthProvider", () => {
  it("로그인 상태가 아니면(토큰 갱신 실패) 토큰과 역할이 비어 있고 서버에 더 묻지 않는다", async () => {
    refreshAccessToken.mockRejectedValue(new Error("no cookie"));
    await mount();
    expect(screen.getByTestId("token").textContent).toBe("null");
    expect(role()).toBe("null");
    expect(fetchMyAccount).not.toHaveBeenCalled();
    expect(fetchTerms).not.toHaveBeenCalled();
  });

  it("로그인 상태에서 필수 약관에 모두 동의했다면 서버의 역할을 그대로 쓴다", async () => {
    await mount();
    await settled();
    expect(screen.getByTestId("token").textContent).toBe("token-1");
    expect(role()).toBe("RECOMMENDATION");
  });

  it("약관이 개정돼 필수 약관 동의가 빠졌다면, 서버 역할이 RECOMMENDATION이어도 약관 미동의로 다룬다", async () => {
    fetchTerms.mockResolvedValue([
      { code: "SERVICE_TERMS", isRequired: true, agreed: true },
      { code: "PRIVACY_POLICY", isRequired: true, agreed: false }, // 개인정보 처리방침 주 버전 상승
    ]);
    await mount();
    await settled();
    expect(role()).toBe("BEFORE_AGREED");
  });

  it("관리자도 필수 약관에 동의하지 않았다면 서버가 권한을 낮추므로 똑같이 다룬다", async () => {
    fetchMyAccount.mockResolvedValue({ userRole: "ADMIN" });
    fetchTerms.mockResolvedValue([{ code: "SERVICE_TERMS", isRequired: true, agreed: false }]);
    await mount();
    await settled();
    expect(role()).toBe("BEFORE_AGREED");
  });

  it("선택 약관만 동의하지 않았다면 막지 않는다", async () => {
    await mount();
    await settled();
    expect(role()).toBe("RECOMMENDATION");
  });

  it("약관 목록을 받지 못해도 로그인 상태 판단은 서버 역할로 계속한다", async () => {
    fetchTerms.mockRejectedValue(new Error("network"));
    await mount();
    await settled();
    expect(role()).toBe("RECOMMENDATION");
  });

  it("처음부터 약관에 동의하지 않은 신규 가입자는 서버 역할(BEFORE_AGREED) 그대로다", async () => {
    fetchMyAccount.mockResolvedValue({ userRole: "BEFORE_AGREED" });
    fetchTerms.mockResolvedValue([{ code: "SERVICE_TERMS", isRequired: true, agreed: false }]);
    await mount();
    await settled();
    expect(role()).toBe("BEFORE_AGREED");
  });

  it("계정 조회가 실패하면 역할을 알 수 없는 상태(null)로 둔다", async () => {
    fetchMyAccount.mockRejectedValue(new Error("500"));
    await mount();
    await settled();
    expect(role()).toBe("null");
  });
});
