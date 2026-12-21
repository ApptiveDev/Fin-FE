import client, { withAuth } from "./client";

// 내 프로필(저축 목표, 신분, 은행 등). 저장된 프로필이 없으면 404를 던진다.
export async function fetchProfile(accessToken) {
  const res = await client.get("/user/me/profile", withAuth(accessToken));
  return res.data;
}

// 프로필을 통째로 덮어쓴다.
export async function overwriteProfile(body, accessToken) {
  await client.put("/user/me/profile", body, withAuth(accessToken));
}
