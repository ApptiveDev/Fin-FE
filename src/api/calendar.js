import client, { withAuth } from "./client";

const REGION_NAMES = {
  REGION_SEOUL: "서울",
  REGION_BUSAN: "부산",
  REGION_DAEGU: "대구",
  REGION_INCHEON: "인천",
  REGION_GWANGJU: "광주",
  REGION_DAEJEON: "대전",
  REGION_ULSAN: "울산",
  REGION_SEJONG: "세종",
  REGION_GYEONGGI: "경기",
  REGION_GANGWON: "강원",
  REGION_CHUNGBUK: "충북",
  REGION_CHUNGNAM: "충남",
  REGION_JEONBUK: "전북",
  REGION_JEONNAM: "전남",
  REGION_GYEONGBUK: "경북",
  REGION_GYEONGNAM: "경남",
  REGION_JEJU: "제주",
};

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function formatShortDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(year, month - 1, day).getDay()];
  return `${String(month).padStart(2, "0")}.${String(day).padStart(2, "0")} (${weekday})`;
}

function formatAge(minAge, maxAge) {
  if (minAge == null && maxAge == null) return "나이 제한 없음";
  if (minAge != null && maxAge != null) return `만 ${minAge}~${maxAge}세`;
  return minAge != null ? `만 ${minAge}세 이상` : `만 ${maxAge}세 이하`;
}

function formatPeriod(round) {
  if (round.scheduleKind === "ALWAYS") return "상시 신청 가능";
  if (!round.applyStartDate || !round.applyEndDate) return "일정 확인 필요";
  return `${formatShortDate(round.applyStartDate)} ~ ${formatShortDate(round.applyEndDate)}`;
}

// 서버의 round를 기존 캘린더 UI가 쓰던 program 모양으로 바꾼다.
export function roundToProgram(round) {
  const isYouthPolicy = round.tier === "YOUTH_POLICY";
  const regionNames = (round.regions || []).map((key) => REGION_NAMES[key] || key);
  const id = round.roundId != null ? `${round.tier}:r${round.roundId}` : `${round.tier}:p${round.policyId}`;
  return {
    id,
    name: round.name,
    institution: round.institution || "",
    category: isYouthPolicy ? "support" : "yfin",
    summary: round.summary || "",
    period: formatPeriod(round),
    startDate: round.applyStartDate || null,
    endDate: round.applyEndDate || null,
    age: formatAge(round.minAge, round.maxAge),
    region: regionNames.length ? regionNames.join(", ") : "전국",
    eligibleRegions: regionNames.length ? regionNames : null,
    minAge: round.minAge,
    maxAge: round.maxAge,
    tier: isYouthPolicy ? 2 : 1,
    productId: round.productId,
    policyId: round.policyId,
    roundId: round.roundId,
    externalUrl: round.externalUrl,
    scheduleKind: round.scheduleKind,
    scheduleChanged: Boolean(round.scheduleChanged),
    eligibility: round.eligibility,
  };
}

export async function fetchCalendar({ from, to }, accessToken) {
  const auth = withAuth(accessToken);
  const [eventsRes, summaryRes] = await Promise.all([
    client.get("/calendar/events", { ...auth, params: { from, to } }),
    client.get("/calendar/summary", auth),
  ]);

  const programs = new Map();
  const toProgram = (round) => {
    const program = roundToProgram(round);
    if (!programs.has(program.id)) programs.set(program.id, program);
    return programs.get(program.id);
  };

  const occurrences = (eventsRes.data.events || []).map((event) => {
    const program = toProgram(event.round);
    const type = event.type === "START" ? "start" : "deadline";
    return { id: `${program.id}-${type}`, date: event.date, type, program };
  });

  const summary = summaryRes.data;
  const openNow = (summary.openNow || []).map(toProgram);
  const yearRound = (summary.yearRound || []).map(toProgram);
  const always = (summary.always || []).map(toProgram);
  return {
    asOf: eventsRes.data.asOf || summary.asOf || null,
    programs: [...programs.values()],
    occurrences,
    openNow,
    yearRound,
    always,
  };
}
