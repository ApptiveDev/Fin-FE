import client, { withAuth } from "./client";

// 조건에 맞는 상품 추천 검색
export async function searchProducts(request, accessToken) {
  const res = await client.post("/search/products", request, withAuth(accessToken));
  return res.data;
}

// 상품 한 개의 상세(내 조건 기준 금리, 키워드 등). body: { productPropertyId, options, detailedOptions }
export async function fetchProductDetail(productId, body, accessToken) {
  const res = await client.post(`/search/products/${productId}/detail`, body, withAuth(accessToken));
  return res.data;
}
