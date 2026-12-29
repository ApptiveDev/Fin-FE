import { clearRecommendationCache, persistRecommendation } from "./recommendationResult";
import { clearProductListView } from "./productListView";
import { fetchProductDetail, fetchProductDetailsBatch, searchProducts } from "../api/search";

// 서버가 한 번에 받는 최대 개수
const DETAIL_BATCH_LIMIT = 200;

function collectDetailTargets(result) {
  const candidates = [
    ...(Array.isArray(result?.governmentRanked) ? result.governmentRanked : []),
    ...(Array.isArray(result?.bankRanked) ? result.bankRanked : []),
    ...(result?.governmentRateRanked ?? []),
    ...(result?.bankRateRanked ?? []),
    ...(Array.isArray(result?.subscriptionProducts) ? result.subscriptionProducts : []),
    // 단기 예·적금도 상품별 키워드(핵심 혜택/은행 우대)가 상세에 있어, 카드 태그를 상품에 맞게 보여주려면 필요하다.
    ...(Array.isArray(result?.depositSavingsProducts) ? result.depositSavingsProducts : []),
    // 파킹통장도 마찬가지(상품별 키워드 태그에 필요).
    ...(Array.isArray(result?.parkingProducts) ? result.parkingProducts : []),
  ].filter((item) => item?.productId !== undefined && item?.productId !== null);

  return [...new Map(candidates.map((item) => [String(item.productId), item])).values()];
}

function chunk(list, size) {
  const chunks = [];
  for (let i = 0; i < list.length; i += size) chunks.push(list.slice(i, i + size));
  return chunks;
}

// 상품마다 상세를 따로 부르는 예전 방식. 한 번에 받는 API가 실패했을 때만 대신 쓴다.
async function fetchProductDetailsOneByOne(targets, request, accessToken) {
  const detailResults = await Promise.allSettled(
    targets.map(async (target) => {
      const detail = await fetchProductDetail(
        target.productId,
        {
          productPropertyId: target.productPropertyId ?? null,
          category: request.category,
          options: request.options,
          detailedOptions: request.detailedOptions,
        },
        accessToken,
      );
      return detail ?? null;
    }),
  );

  return detailResults.flatMap((detailResult) =>
    detailResult.status === "fulfilled" && detailResult.value
      ? [detailResult.value]
      : [],
  );
}

// 검색 결과 카드에 필요한 상품 상세를 모은다. 한 번에 받는 API로 요청 수를 줄이고(검색 한 번에 수십~백 번 → 한 번),
// 실패하면 상품별로 따로 받는 방식으로 되돌아간다.
async function fetchProductDetails(result, request, accessToken) {
  const targets = collectDetailTargets(result);
  if (targets.length === 0) return [];

  try {
    const batches = await Promise.all(
      chunk(targets, DETAIL_BATCH_LIMIT).map((part) =>
        fetchProductDetailsBatch(
          {
            items: part.map((target) => ({
              productId: target.productId,
              productPropertyId: target.productPropertyId ?? null,
            })),
            category: request.category,
          options: request.options,
            detailedOptions: request.detailedOptions,
          },
          accessToken,
        ),
      ),
    );
    return batches.flatMap((details) => (Array.isArray(details) ? details.filter(Boolean) : []));
  } catch (e) {
    if (e.code === "ECONNABORTED" || e.code === "ETIMEDOUT") {
      throw new Error("상품 상세 조회 시간이 초과됐어요. 다시 분석해 주세요.");
    }
    console.error("상품 상세를 한 번에 불러오지 못해 하나씩 불러와요:", e);
    return fetchProductDetailsOneByOne(targets, request, accessToken);
  }
}

// preserveCache: 대분류 토글로 반대 대분류만 추가 조회할 때 true. 입력값이 바뀌는 일반 검색은
// 기존 대분류별 캐시가 낡은 값이 되므로 먼저 비운다.
export async function runProductSearch(request, accessToken, { preserveCache = false, selectedKeywords = null } = {}) {
  let result;
  try {
    result = await searchProducts(request, accessToken);
  } catch (e) {
    const errorBody = e?.response?.data;
    throw new Error(errorBody?.message || errorBody?.error || "상품 분석에 실패했습니다.");
  }

  const productDetails = await fetchProductDetails(result, request, accessToken);
  const recommendation = {
    request,
    result: {
      ...result,
      productDetails,
      // 사용자가 1단계에서 고른 핵심 혜택/은행 우대 조건 이름(단기 예적금 카드의 키워드 태그에 쓴다).
      selectedKeywords,
      monthlySavingsGoal: request?.detailedOptions?.monthlySavingsGoal ?? null,
    },
  };

  if (!preserveCache) {
    clearRecommendationCache();
    clearProductListView(); // 새 분석이면 이전에 보던 탭/필터 상태는 비운다.
  }
  persistRecommendation({ request: recommendation.request, result: recommendation.result });
  return recommendation;
}
