import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderWithRoutes } from "../test/helpers";

vi.mock("../context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("../api/terms", () => ({ fetchTerms: vi.fn(), saveTermAgreements: vi.fn() }));
vi.mock("../api/auth", () => ({ refreshAccessToken: vi.fn() }));

import { useAuth } from "../context/AuthContext";
import { fetchTerms, saveTermAgreements } from "../api/terms";
import { refreshAccessToken } from "../api/auth";
import Agreement from "./Agreement";

const T = (code, versionId, title, isRequired, agreed) => ({ id: versionId, versionId, code, title, content: "", isRequired, agreed });

// 신규 가입자: 아무것도 동의하지 않음
const NEW_USER = [
  T("SERVICE_TERMS", 1, "[필수] 서비스 이용약관", true, false),
  T("PRIVACY_POLICY", 2, "[필수] 개인정보 수집·이용 동의", true, false),
  T("MARKETING_TERMS", 4, "[선택] 마케팅 정보 수신 동의", false, false),
];
// 기존 회원: 개인정보 처리방침이 개정돼 필수 동의가 빠졌고, 선택 약관(마케팅)에는 동의해 둔 상태
const EXISTING_USER = [
  T("SERVICE_TERMS", 1, "[필수] 서비스 이용약관", true, true),
  T("PRIVACY_POLICY", 20, "[필수] 개인정보 수집·이용 동의", true, false),
  T("MARKETING_TERMS", 4, "[선택] 마케팅 정보 수신 동의", false, true),
];

const setUserRole = vi.fn();
const setAccessToken = vi.fn();

const isChecked = (label) => screen.getByText(label).previousElementSibling.querySelector("svg") !== null;
const check = (label) => fireEvent.click(screen.getByText(label).previousElementSibling);

async function open(terms) {
  fetchTerms.mockResolvedValue(terms);
  renderWithRoutes(render, { initialPath: "/terms", routes: { "/terms": <Agreement /> } });
  await screen.findByText(terms[0].title);
}

beforeEach(() => {
  useAuth.mockReturnValue({ accessToken: "token", setAccessToken, setUserRole });
  saveTermAgreements.mockResolvedValue({ userRole: "RECOMMENDATION" });
  refreshAccessToken.mockResolvedValue("new-token");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("약관 동의 화면", () => {
  it("신규 가입자에게는 처음 안내 문구와 모두 해제된 체크박스를 보여준다", async () => {
    await open(NEW_USER);
    expect(screen.getByText("이용약관에 동의해주세요.")).toBeTruthy();
    expect(isChecked("[필수] 서비스 이용약관")).toBe(false);
    expect(isChecked("[선택] 마케팅 정보 수신 동의")).toBe(false);
  });

  it("약관이 개정된 기존 회원에게는 변경 안내 문구를 보여주고, 이미 동의한 약관은 체크해 둔다", async () => {
    await open(EXISTING_USER);
    expect(screen.getByText("약관이 변경됐어요. 다시 동의해주세요.")).toBeTruthy();
    expect(isChecked("[필수] 서비스 이용약관")).toBe(true);
    expect(isChecked("[선택] 마케팅 정보 수신 동의")).toBe(true);
    expect(isChecked("[필수] 개인정보 수집·이용 동의")).toBe(false);
  });

  it("재동의할 때 기존에 동의한 선택 약관이 조용히 철회되지 않는다", async () => {
    await open(EXISTING_USER);
    check("[필수] 개인정보 수집·이용 동의");
    fireEvent.click(screen.getByText("다음"));
    await waitFor(() => expect(saveTermAgreements).toHaveBeenCalled());
    expect(saveTermAgreements.mock.calls[0][0]).toEqual([
      { versionId: 1, agreed: true },
      { versionId: 20, agreed: true },
      { versionId: 4, agreed: true }, // 마케팅 동의가 유지됨
    ]);
  });

  it("동의를 저장한 뒤 토큰을 새로 받아 권한을 갱신하고 소개 화면으로 이동한다", async () => {
    await open(EXISTING_USER);
    check("[필수] 개인정보 수집·이용 동의");
    fireEvent.click(screen.getByText("다음"));
    await waitFor(() => expect(screen.getByTestId("path").textContent).toBe("/introduce"));
    expect(setUserRole).toHaveBeenCalledWith("RECOMMENDATION");
    expect(refreshAccessToken).toHaveBeenCalledTimes(1);
    expect(setAccessToken).toHaveBeenCalledWith("new-token");
  });

  it("토큰 갱신이 실패해도 동의는 이미 저장됐으니 이동은 계속한다", async () => {
    refreshAccessToken.mockRejectedValue(new Error("401"));
    await open(EXISTING_USER);
    check("[필수] 개인정보 수집·이용 동의");
    fireEvent.click(screen.getByText("다음"));
    await waitFor(() => expect(screen.getByTestId("path").textContent).toBe("/introduce"));
    expect(setAccessToken).not.toHaveBeenCalled();
  });

  it("필수 약관에 동의하지 않으면 다음 버튼이 눌리지 않는다", async () => {
    await open(EXISTING_USER);
    fireEvent.click(screen.getByText("다음"));
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(saveTermAgreements).not.toHaveBeenCalled();
  });
});
