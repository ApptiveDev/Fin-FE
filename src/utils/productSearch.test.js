import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../api/search", () => ({
  searchProducts: vi.fn(),
  fetchProductDetailsBatch: vi.fn(),
  fetchProductDetail: vi.fn(),
}));

import { fetchProductDetail, fetchProductDetailsBatch, searchProducts } from "../api/search";
import { readPersistedRecommendation } from "./recommendationResult";
import { runProductSearch } from "./productSearch";

const request = { options: [{ categoryId: 1, optionId: 2 }], detailedOptions: { birthdate: "2000-01-01" } };

function resultWith(count) {
  return {
    category: "LONG_TERM",
    bankRanked: Array.from({ length: count }, (_, i) => ({ productId: i + 1, productPropertyId: 100 + i })),
  };
}

beforeEach(() => {
  window.sessionStorage.clear();
});

describe("runProductSearch", () => {
  it("상품 상세를 배치 API 한 번으로 받고 결과를 저장한다", async () => {
    searchProducts.mockResolvedValue(resultWith(3));
    fetchProductDetailsBatch.mockImplementation(async ({ items }) => items.map((item) => ({ productId: item.productId })));

    const recommendation = await runProductSearch(request, "token");

    expect(fetchProductDetailsBatch).toHaveBeenCalledTimes(1);
    expect(fetchProductDetailsBatch.mock.calls[0][0]).toEqual({
      items: [
        { productId: 1, productPropertyId: 100 },
        { productId: 2, productPropertyId: 101 },
        { productId: 3, productPropertyId: 102 },
      ],
      options: request.options,
      detailedOptions: request.detailedOptions,
    });
    expect(fetchProductDetail).not.toHaveBeenCalled();
    expect(recommendation.result.productDetails).toHaveLength(3);
    expect(readPersistedRecommendation()?.result.productDetails).toHaveLength(3);
  });

  it("같은 상품이 여러 목록에 있어도 한 번만 요청한다", async () => {
    searchProducts.mockResolvedValue({
      bankRanked: [{ productId: 1, productPropertyId: 10 }],
      governmentRanked: [{ productId: 1, productPropertyId: 10 }, { productId: 2, productPropertyId: 20 }],
    });
    fetchProductDetailsBatch.mockResolvedValue([]);

    await runProductSearch(request, "token");

    expect(fetchProductDetailsBatch.mock.calls[0][0].items.map((item) => item.productId).sort()).toEqual([1, 2]);
  });

  it("서버가 한 번에 받는 200개를 넘으면 나눠서 요청한다", async () => {
    searchProducts.mockResolvedValue(resultWith(450));
    fetchProductDetailsBatch.mockImplementation(async ({ items }) => items.map((item) => ({ productId: item.productId })));

    const recommendation = await runProductSearch(request, "token");

    expect(fetchProductDetailsBatch.mock.calls.map(([body]) => body.items.length)).toEqual([200, 200, 50]);
    expect(recommendation.result.productDetails).toHaveLength(450);
  });

  it("배치 요청이 실패하면 상품별 요청으로 되돌아가고, 실패한 상품만 뺀다", async () => {
    searchProducts.mockResolvedValue(resultWith(3));
    fetchProductDetailsBatch.mockRejectedValue(new Error("server error"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchProductDetail.mockImplementation(async (productId) => {
      if (productId === 2) throw new Error("not found");
      return { productId };
    });

    const recommendation = await runProductSearch(request, "token");

    expect(fetchProductDetail).toHaveBeenCalledTimes(3);
    expect(recommendation.result.productDetails.map((detail) => detail.productId)).toEqual([1, 3]);
  });

  it("검색 자체가 실패하면 서버 메시지를 담은 에러를 던지고 아무것도 저장하지 않는다", async () => {
    searchProducts.mockRejectedValue({ response: { data: { message: "조건이 올바르지 않아요" } } });

    await expect(runProductSearch(request, "token")).rejects.toThrow("조건이 올바르지 않아요");
    expect(readPersistedRecommendation()).toBeNull();
  });
});
