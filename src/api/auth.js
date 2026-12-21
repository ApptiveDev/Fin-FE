import client from "./client";

// 리프레시 토큰 쿠키로 새 액세스 토큰을 받는다. 실패하면(로그인 안 됨) 예외를 던진다.
export async function refreshAccessToken() {
  const res = await client.post("/auth/refresh", {});
  return res.data.data;
}

// 서버에 로그아웃을 알린다. (리프레시 토큰 쿠키를 지운다)
export async function logout() {
  await client.post("/auth/logout", {});
}
