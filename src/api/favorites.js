import client, { withAuth } from "./client";

// 프로필을 반영한 찜 목록. 응답: { items, showComparisonNotice }
export async function fetchFavorites(request, accessToken) {
  const res = await client.post("/favorites/list", request, withAuth(accessToken));
  return res.data;
}

// 이 상품을 찜했는지 여부 (boolean)
export async function fetchFavoriteStatus(productPropertyId, accessToken) {
  const res = await client.get(`/favorites/${productPropertyId}/status`, withAuth(accessToken));
  return res.data;
}

export async function addFavorite(productPropertyId, accessToken) {
  await client.post("/favorites", { productPropertyId }, withAuth(accessToken));
}

export async function deleteFavorite(productPropertyId, accessToken) {
  await client.delete(`/favorites/${productPropertyId}`, withAuth(accessToken));
}

export async function fetchFavoriteIds(accessToken) {
  const res = await client.get("/favorites", withAuth(accessToken));
  return res.data.items.map((item) => item.productPropertyId);
}
