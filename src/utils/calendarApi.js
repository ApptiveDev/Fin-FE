import { keywordLabel } from "./productLabels.js";

export function toCalendarProgram(round) {
  return {
    ...round,
    id: `${round.tier}:${round.roundId ?? round.policyId ?? round.productId}`,
    tier: round.tier === "POLICY_PRODUCT" ? 1 : 2,
    category: round.tier === "POLICY_PRODUCT" ? "yfin" : "support",
    startDate: round.applyStartDate,
    endDate: round.applyEndDate,
    period: round.applyStartDate ? `${round.applyStartDate} ~ ${round.applyEndDate}` : "상시 신청",
    age: round.minAge == null && round.maxAge == null ? "나이 제한 없음" : `${round.minAge ?? "제한 없음"} ~ ${round.maxAge ?? "제한 없음"}세`,
    region: round.regions?.length ? round.regions.map(keywordLabel).join(", ") : "전국",
  };
}

export function toCalendarOccurrences(events) {
  return events.map(({ date, type, round }) => {
    const program = toCalendarProgram(round);
    return { id: `${program.id}:${type}:${date}`, date, type: type === "START" ? "start" : "deadline", program };
  });
}

export function notificationRequest(program, type) {
  const date = type === "start" ? program.startDate : program.endDate;
  if (!["start", "deadline"].includes(type) || program.tier !== 1 || !Number.isSafeInteger(program.productId) || !date) {
    throw new Error("Y-Fin 상품의 모집 일정을 확인해 주세요.");
  }
  return { targetId: program.productId, targetType: "ROUND", notificationType: type.toUpperCase(), [type === "start" ? "startDate" : "deadlineDate"]: date };
}

export function toNotification(setting, name) {
  const schedule = setting.schedules?.find((item) => /^D-\d+$/.test(item.offsetLabel));
  let eventDate = null;
  if (schedule) {
    const date = new Date(`${schedule.sendDate}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + Number(schedule.offsetLabel.slice(2)));
    eventDate = date.toISOString().slice(0, 10);
  }
  return {
    id: setting.id,
    productId: setting.targetType === "SUBSCRIPTION" ? null : setting.targetId,
    name: name || `상품 ${setting.targetId}`,
    tier: 1,
    type: setting.notificationType.toLowerCase(),
    status: setting.status === "ACTIVE" ? "active" : "off",
    eventDate,
    sendDates: (setting.schedules || []).filter((item) => item.status === "SCHEDULED").map((item) => ({
      date: item.sendDate,
      label: item.offsetLabel,
      offset: Number(item.offsetLabel.replace("D-", "")),
    })),
  };
}
