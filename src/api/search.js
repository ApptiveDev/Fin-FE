import client, { withAuth } from "./client";

const SEARCH_TIMEOUT = 20000;

// 조건에 맞는 상품 추천 검색
export async function searchProducts(request, accessToken) {
  const res = await client.post("/search/products", request, { ...withAuth(accessToken), timeout: SEARCH_TIMEOUT });
  return res.data;
}

// 상품 여러 개의 상세를 한 번에 받는다(최대 200개). 응답은 요청한 순서의 배열이고, 없는 상품은 빠진다.
// body: { items: [{ productId, productPropertyId }], options, detailedOptions }
export async function fetchProductDetailsBatch(body, accessToken) {
  const res = await client.post("/search/products/details", body, { ...withAuth(accessToken), timeout: SEARCH_TIMEOUT });
  return res.data;
}

// 상품 한 개의 상세(내 조건 기준 금리, 키워드 등). body: { productPropertyId, options, detailedOptions }
export async function fetchProductDetail(productId, body, accessToken) {
  const res = await client.post(`/search/products/${productId}/detail`, body, { ...withAuth(accessToken), timeout: SEARCH_TIMEOUT });
  return res.data;
}
