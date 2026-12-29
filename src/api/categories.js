import client, { withAuth } from "./client";

// 입력 화면 선택지(저축 기간, 신분, 혜택 등) 목록. 응답 모양은 호출하는 쪽에서 배열로 맞춘다.
export async function fetchCategories(accessToken) {
  const res = await client.get("/api/categories", { ...withAuth(accessToken), timeout: 20000 });
  return res.data;
}
