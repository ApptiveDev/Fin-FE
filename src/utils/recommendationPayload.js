export const CATEGORY_ALIASES = {
  regions: ["거주지역"],
  status: ["현재신분"],
  savingPeriod: ["저축기간"],
  benefits: ["혜택선택", "핵심혜택"],
  bankRelation: ["은행 우대 조건", "우대거래", "은행거래"],
};

const HIDDEN_BANK_RELATION_OPTIONS = new Set(["첫거래고객", "재예치"]);

const BANK_CODE_BY_LABEL = {
  KB국민: "0010927",
  KB국민은행: "0010927",
  신한: "0011625",
  신한은행: "0011625",
  하나: "0013909",
  하나은행: "0013909",
  우리: "0010001",
  우리은행: "0010001",
  SC제일: "0010002",
  SC제일은행: "0010002",
  iM뱅크: "0010016",
  카카오뱅크: "0015130",
  토스뱅크: "0017801",
  케이뱅크: "0014674",
  NH농협: "0013175",
  NH농협은행: "0013175",
  Sh수협: "0014807",
  Sh수협은행: "0014807",
  IBK기업: "0010026",
  IBK기업은행: "0010026",
  KDB산업: "0010030",
  KDB산업은행: "0010030",
  BNK부산: "0010017",
  부산은행: "0010017",
  광주은행: "0010019",
  제주은행: "0010020",
  전북은행: "0010022",
  BNK경남은행: "0010024",
  경남은행: "0010024",
};

export function normalizeCategoryName(value = "") {
  return value.replace(/[\s·_()-]/g, "").toLowerCase();
}

function findCategory(categories, aliases) {
  const normalizedAliases = aliases.map(normalizeCategoryName);
  return categories.find((category) =>
    normalizedAliases.includes(normalizeCategoryName(category?.categoryName)),
  );
}

export function findCategoryByGroup(categories, groupKey) {
  return findCategory(categories || [], CATEGORY_ALIASES[groupKey] || [groupKey]);
}

export function mapRecommendCategories(payload, extras = {}) {
  const categories = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : [];

  const matched = Object.fromEntries(
    Object.entries(CATEGORY_ALIASES).map(([key, aliases]) => [
      key,
      findCategory(categories, aliases),
    ]),
  );

  return {
    regions: matched.regions?.options || [],
    status: matched.status?.options || [],
    savingPeriod: matched.savingPeriod?.options || [],
    benefits: matched.benefits?.options || [],
    bankRelation: (matched.bankRelation?.options || []).filter(
      (option) => !HIDDEN_BANK_RELATION_OPTIONS.has(
        normalizeCategoryName(option?.optionValue),
      ),
    ),
    categoryIds: Object.fromEntries(
      Object.entries(matched).map(([key, category]) => [key, category?.categoryId]),
    ),
    ...extras,
  };
}

function toNumber(value) {
  if (value === "" || value === null || value === undefined) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function toWonFromTenThousand(value) {
  const number = toNumber(value);
  return number === null ? null : Math.round(number * 10_000);
}

function toTenThousandFromWon(value) {
  const number = toNumber(value);
  return number === null ? null : Math.round(number / 10_000);
}

function toBirthdate(data) {
  if (!data.birthYear || !data.birthMonth || !data.birthDay) return null;
  const month = String(data.birthMonth).padStart(2, "0");
  const day = String(data.birthDay).padStart(2, "0");
  return `${data.birthYear}-${month}-${day}`;
}

function toHouseholdIncomePercent(value) {
  const match = String(value || "").match(/(\d+)\s*%/);
  return match ? Number(match[1]) : null;
}

function toBankCodes(values = []) {
  return values.map((value) => BANK_CODE_BY_LABEL[value] || value);
}

const BANK_LABEL_BY_CODE = Object.entries(BANK_CODE_BY_LABEL).reduce((map, [label, code]) => {
  const existing = map[code];
  if (!existing || (existing.endsWith("은행") && !label.endsWith("은행"))) {
    map[code] = label;
  }
  return map;
}, {});

function fromBankCodes(values = []) {
  return values.map((value) => BANK_LABEL_BY_CODE[value] || value);
}

function selectedOptions(data, categoryIds) {
  const fields = [
    ["regions", data.region ? [data.region] : []],
    ["status", data.status || []],
    ["savingPeriod", data.savingPeriod || []],
    ["benefits", data.benefits || []],
    ["bankRelation", data.bankRelation || []],
  ];

  const seen = new Set();
  return fields.flatMap(([field, values]) => {
    const categoryId = toNumber(categoryIds?.[field]);
    if (categoryId === null) return [];

    return values.flatMap((value) => {
      const optionId = toNumber(value);
      const key = `${categoryId}:${optionId}`;
      if (optionId === null || seen.has(key)) return [];
      seen.add(key);
      return [{ categoryId, optionId }];
    });
  });
}

// 저축 기간 옵션("3개월", "1년" 등)의 개월 수. 읽을 수 없으면 null.
export function savingPeriodMonths(savingPeriodOption) {
  const label = savingPeriodOption?.optionValue || "";
  const months = Number(label.match(/(\d+)\s*개월/)?.[1]);
  const years = Number(label.match(/(\d+)\s*년/)?.[1]);
  if (Number.isFinite(months)) return months;
  if (Number.isFinite(years)) return years * 12;
  return null;
}

// 저축 기간 옵션("3개월", "1년" 등)으로 대분류를 가른다. 3개월 이하는 단기 예치("short"), 그 외는 목돈 만들기("goal").
export function getSavingPlanType(savingPeriodOption) {
  const label = savingPeriodOption?.optionValue || "";
  const months = Number(label.match(/(\d+)\s*개월/)?.[1]);
  const years = Number(label.match(/(\d+)\s*년/)?.[1]);
  const totalMonths = Number.isFinite(months)
    ? months
    : Number.isFinite(years)
      ? years * 12
      : null;

  return totalMonths !== null && totalMonths <= 3 ? "short" : "goal";
}

// 금액(원)은 대분류에 따라 다른 필드로 보낸다: 단기 예치 -> depositAmount(한 번에 예치), 목돈 만들기 -> monthlySavingsGoal(월 납입).
// 단기 예치의 적금 상품은 서버가 월 납입액(monthlySavingsGoal)이 있어야 원금/실수령액을 계산해 주므로(없으면 null),
// 예치 희망액을 저축 기간 개월 수로 나눈 값을 월 납입액으로 함께 보낸다. 예: 300만원, 3개월 -> 월 100만원(원금 300만원).
export function amountFieldsByPlanType(planType, won, months = null) {
  if (planType !== "short") return { monthlySavingsGoal: won, depositAmount: null };
  const monthly = won !== null && months ? Math.round(won / months) : null;
  return { monthlySavingsGoal: monthly, depositAmount: won };
}

export function buildRecommendationRequest(data, categories) {
  const employmentMonths = toNumber(data.employmentMonths);
  const selectedPeriod = (categories?.savingPeriod || []).find((option) =>
    (data.savingPeriod || []).includes(option.optionId),
  );
  const planType = getSavingPlanType(selectedPeriod);

  return {
    options: selectedOptions(data, categories?.categoryIds),
    detailedOptions: {
      birthdate: toBirthdate(data),
      annualIncome: toWonFromTenThousand(data.income),
      householdSize: toNumber(data.householdCount),
      householdIncomePercent: toHouseholdIncomePercent(data.incomeLevel),
      tenureMonths: employmentMonths !== null && employmentMonths >= 0 ? employmentMonths : null,
      isFirstJob: data.isFirstJob ? true : null,
      isHomeless:
        data.housingStatus === "무주택"
          ? true
          : data.housingStatus === "유주택"
            ? false
            : null,
      isHouseholder: data.isTenant ? true : null,
      ...amountFieldsByPlanType(planType, toWonFromTenThousand(data.monthlyAmount), savingPeriodMonths(selectedPeriod)),
      neverUsedBanks: toBankCodes(data.firstBanks || []),
      maturedSavingBanks: toBankCodes(data.maturedBanks || []),
      selectedInterestRateOptions: [],
    },
  };
}

// 1단계에서 고른 핵심 혜택/은행 우대 조건의 표시 이름. 단기 예적금 카드의 키워드 태그에 쓴다.
// 폼 입력(data)과 mapRecommendCategories 결과(cats)로 만든다.
export function buildSelectedKeywordsFromForm(data, cats) {
  const pick = (options, ids) =>
    (options || []).filter((option) => (ids || []).includes(option.optionId)).map((option) => option.optionValue);

  return {
    benefits: pick(cats?.benefits, data?.benefits),
    bankRelation: pick(cats?.bankRelation, data?.bankRelation),
  };
}

// 저장된 프로필(selectedOptionIds)과 /api/categories 원본으로 같은 값을 만든다(마이페이지에서 다시 추천 받을 때).
export function buildSelectedKeywordsFromProfile(profile, categories) {
  const ids = profile?.selectedOptionIds || [];
  const pick = (groupKey) =>
    (findCategoryByGroup(categories, groupKey)?.options || [])
      .filter((option) => ids.includes(option.optionId))
      .map((option) => option.optionValue);

  return { benefits: pick("benefits"), bankRelation: pick("bankRelation") };
}

// 가입 기간은 직접 입력한 값이고, 상세의 대표 옵션은 다른 기간일 수 있다.
export function getJoinedShortTermGoal(joined, detail, favorite) {
  const productType = detail.productType ?? joined.productType ?? favorite?.productType;
  const months = [joined.termMonths, favorite?.saveTrm, detail.saveTrm]
    .map(Number)
    .find((value) => value === 1 || value === 3);
  if (productType !== "PARKING" && !months) return undefined;
  return { productType: productType ?? "DEPOSIT", months, amount: joined.depositAmount };
}

export function buildRecommendationRequestFromProfile(profile, categories, shortTerm) {
  const categoryIdByOptionId = new Map();
  (categories || []).forEach((category) => {
    (category.options || []).forEach((option) => {
      categoryIdByOptionId.set(option.optionId, category.categoryId);
    });
  });

  const options = (profile?.selectedOptionIds || []).flatMap((optionId) => {
    const categoryId = categoryIdByOptionId.get(optionId);
    return categoryId === undefined ? [] : [{ categoryId, optionId }];
  });

  // 프로필에는 두 대분류의 저축 기간이 함께 저장될 수 있지만, 검색 요청에는 저축 기간을 하나만 넣어야 한다
  // (서버는 배열의 마지막 저축 기간만 쓴다). 목돈 만들기를 우선하고, 없으면 단기 예치를 쓴다.
  const periodOptions = findCategoryByGroup(categories, "savingPeriod")?.options || [];
  const selectedPeriods = periodOptions.filter((option) => (profile?.selectedOptionIds || []).includes(option.optionId));
  const selectedPeriod = shortTerm
    ? periodOptions.find((option) => savingPeriodMonths(option) === shortTerm.months)
      ?? selectedPeriods.find((option) => getSavingPlanType(option) === "short")
    : selectedPeriods.find((option) => getSavingPlanType(option) === "goal") ?? selectedPeriods[0];
  const planType = shortTerm ? "short" : getSavingPlanType(selectedPeriod);
  // 단기 예치 금액은 depositAmount에 있다. (예전에 monthlySavingsGoal에 넣어 둔 값은 다른 대분류 기간이 없을 때만 따른다.)
  const hasOtherPlanPeriod = selectedPeriods.some((option) => getSavingPlanType(option) !== planType);
  const amountMan =
    planType === "short"
      ? (profile?.depositAmount ?? (hasOtherPlanPeriod ? null : profile?.monthlySavingsGoal))
      : profile?.monthlySavingsGoal;

  const periodIds = new Set(periodOptions.map((option) => option.optionId));
  const requestOptions = options.filter(
    ({ optionId }) => !periodIds.has(optionId) || optionId === selectedPeriod?.optionId,
  );

  if (shortTerm && selectedPeriod && !requestOptions.some((item) => item.optionId === selectedPeriod.optionId)) {
    requestOptions.push({ categoryId: categoryIdByOptionId.get(selectedPeriod.optionId), optionId: selectedPeriod.optionId });
  }
  const fallbackAmount = shortTerm?.amount && shortTerm.productType === "SAVING" && shortTerm.months
    ? shortTerm.amount * shortTerm.months
    : shortTerm?.amount;
  return {
    ...(shortTerm && { category: "SHORT_TERM" }),
    options: requestOptions,
    detailedOptions: {
      birthdate: profile?.birthdate ?? null,
      annualIncome: toWonFromTenThousand(profile?.annualIncome),
      householdSize: profile?.householdSize ?? null,
      householdIncomePercent: profile?.householdIncomePercent ?? null,
      tenureMonths: profile?.tenureMonths ?? null,
      isFirstJob: profile?.isFirstJob ?? null,
      isHomeless: profile?.isHomeless ?? null,
      isHouseholder: profile?.isHouseholder ?? null,
      ...amountFieldsByPlanType(planType, toWonFromTenThousand(amountMan) ?? fallbackAmount ?? null, savingPeriodMonths(selectedPeriod)),
      neverUsedBanks: toBankCodes(profile?.neverUsedBanks ?? []),
      maturedSavingBanks: toBankCodes(profile?.maturedSavingBanks ?? []),
      selectedInterestRateOptions: [],
    },
  };
}

export function buildProfileUpdateFromRequest(request) {
  const options = Array.isArray(request?.options) ? request.options : [];
  const detailed = request?.detailedOptions || {};

  return {
    birthdate: detailed.birthdate ?? null,
    annualIncome: toTenThousandFromWon(detailed.annualIncome),
    householdSize: detailed.householdSize ?? null,
    householdIncomePercent: detailed.householdIncomePercent ?? null,
    tenureMonths: detailed.tenureMonths ?? null,
    isFirstJob: detailed.isFirstJob ?? null,
    isHomeless: detailed.isHomeless ?? null,
    isHouseholder: detailed.isHouseholder ?? null,
    // 단기 예치는 depositAmount, 목돈 만들기는 monthlySavingsGoal에 저장한다.
    // 단기 예치 요청의 monthlySavingsGoal은 예치액을 개월 수로 나눈 계산값이라 프로필에는 저장하지 않는다.
    monthlySavingsGoal: detailed.depositAmount != null ? null : toTenThousandFromWon(detailed.monthlySavingsGoal),
    depositAmount: toTenThousandFromWon(detailed.depositAmount),
    mainBanks: detailed.mainBanks ?? [],
    neverUsedBanks: fromBankCodes(detailed.neverUsedBanks ?? []),
    maturedSavingBanks: fromBankCodes(detailed.maturedSavingBanks ?? []),
    selectedOptionIds: options.map((option) => option.optionId),
  };
}
