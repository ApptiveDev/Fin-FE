import { CALENDAR_REFERENCE_DATE } from "../data/calendarEvents";

// 배너의 "오늘 닫기" 상태. 어느 페이지에서 닫아도 그날은 모든 페이지에서 숨긴다.
const KEY = "fin-b2-banner-dismissed";

function todayKey() {
  const date = CALENDAR_REFERENCE_DATE;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function isReminderDismissed() {
  return localStorage.getItem(KEY) === todayKey();
}

export function dismissReminder() {
  localStorage.setItem(KEY, todayKey());
}
