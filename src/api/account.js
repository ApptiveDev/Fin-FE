import client, { withAuth } from "./client";

// 내 계정 정보. 응답: { id, email, name, userRole }
export async function fetchMyAccount(accessToken) {
  const res = await client.get("/user/me", withAuth(accessToken));
  return res.data;
}

// 이름 수정. 보낸 필드만 바뀌고, 응답 본문은 없다. 공백만 있는 이름은 서버가 C003으로 거절한다.
export async function updateMyName(name, accessToken) {
  await client.patch("/user/me", { name }, withAuth(accessToken));
}

// 회원 탈퇴. 회원, 금융 프로필, 약관 동의 기록, 관심 상품이 서버에서 모두 삭제된다. (204)
export async function deleteMyAccount(accessToken) {
  await client.delete("/user/me", withAuth(accessToken));
}

// 서버 오류 응답에서 사용자에게 보여줄 문구를 꺼낸다.
export function accountErrorMessage(error, fallback) {
  return error?.response?.data?.message || fallback;
}
