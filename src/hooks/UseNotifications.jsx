import { useCallback, useEffect, useMemo, useState } from "react";
import client, { withAuth } from "../api/client";
import { fetchCalendar } from "../api/calendar";
import {
  createNotificationSetting,
  deleteNotificationSetting,
  listNotificationSettings,
  sendEmailVerification,
  toggleNotificationSetting,
} from "../api/notifications";
import { useAuth } from "../context/AuthContext";
import { CALENDAR_REFERENCE_DATE } from "../data/calendarEvents";
import { loadEmailVerification, markEmailPending } from "../utils/emailVerification";

const TYPE_FROM_SERVER = { DEADLINE: "deadline", START: "start", MATURITY: "maturity" };
const NO_SETTINGS = [];
const SEND_TARGET_STATUSES = ["SCHEDULED", "SENDING"];

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

// 서버가 아직 지원하지 않는 알림이면 사유를 돌려준다. (null이면 설정 가능)
// - START, MATURITY는 설정만 저장하고 발송 일정을 만들지 않는다.
// - targetId는 정책상품 ID(productId)로 취급하므로, productId가 없는 온통청년 정책은 등록할 수 없다.
export function getNotificationBlockReason(program, type) {
  if (type !== "deadline") return "시작·만기 알림은 준비 중이에요.";
  if (program?.productId == null) return "온통청년 정책 알림은 준비 중이에요.";
  return null;
}

// 같은 상품에 회차가 여러 개일 때 가장 가까운 마감이 남은 회차를 고른다.
function pickProgram(programs, productId) {
  const todayKey = dateKey(CALENDAR_REFERENCE_DATE);
  const candidates = programs.filter((program) => program.productId === productId);
  if (!candidates.length) return null;
  const upcoming = candidates.filter((program) => program.endDate && program.endDate >= todayKey).sort((a, b) => a.endDate.localeCompare(b.endDate));
  if (upcoming.length) return upcoming[0];
  return [...candidates].sort((a, b) => (b.endDate || "").localeCompare(a.endDate || ""))[0];
}

function parseOffset(label) {
  const matched = /\d+/.exec(label || "");
  return matched ? Number(matched[0]) : 0;
}

// 프로그램 정보가 없을 때(캘린더 범위 밖 등) 발송일과 D-n으로 마감일을 거꾸로 계산한다.
function deriveEventDate(schedules) {
  const first = (schedules || []).find((schedule) => schedule.sendDate);
  if (!first) return undefined;
  const [year, month, day] = first.sendDate.split("-").map(Number);
  return dateKey(new Date(year, month - 1, day + parseOffset(first.offsetLabel)));
}

function toSubscription(setting, programs, emailVerified) {
  const type = TYPE_FROM_SERVER[setting.notificationType] || "deadline";
  const program = pickProgram(programs, setting.targetId);
  const schedules = setting.schedules || [];
  return {
    id: setting.id,
    targetId: setting.targetId,
    programId: program?.id,
    name: program?.name || `상품 #${setting.targetId}`,
    institution: program?.institution || "",
    tier: 1,
    type,
    period: program?.period || "",
    eventDate: (type === "start" ? program?.startDate : program?.endDate) || deriveEventDate(schedules),
    sendDates: schedules
      .filter((schedule) => SEND_TARGET_STATUSES.includes(schedule.status))
      .map((schedule) => ({ label: `마감 ${schedule.offsetLabel}`, date: schedule.sendDate, offset: parseOffset(schedule.offsetLabel) })),
    status: emailVerified ? "active" : "pending",
  };
}

// 알림 설정의 기준은 서버(/notifications/settings)다. 화면이 쓰던 모양(state)으로 바꿔서 돌려준다.
export default function useNotifications({ programs: programsProp } = {}) {
  const { accessToken, isInitialized } = useAuth();
  const [settings, setSettings] = useState([]);
  const [me, setMe] = useState({ email: "", emailVerified: undefined });
  const [verification, setVerification] = useState(loadEmailVerification);
  const [loadedToken, setLoadedToken] = useState(null);
  const [failed, setFailed] = useState(false);
  const [ownPrograms, setOwnPrograms] = useState([]);
  const [knownPrograms, setKnownPrograms] = useState([]);

  const ownsPrograms = programsProp === undefined;
  const programs = useMemo(
    () => [...(programsProp ?? ownPrograms), ...knownPrograms],
    [knownPrograms, ownPrograms, programsProp],
  );

  useEffect(() => {
    if (!isInitialized || !accessToken) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const [meRes, list] = await Promise.all([
          client.get("/user/me", withAuth(accessToken)),
          listNotificationSettings(accessToken),
        ]);
        if (cancelled) return;
        setMe({ email: meRes.data.email || "", emailVerified: meRes.data.emailVerified });
        setSettings(list);
        setFailed(false);
      } catch {
        if (!cancelled) setFailed(true);
      } finally {
        if (!cancelled) setLoadedToken(accessToken);
      }
    })();
    return () => { cancelled = true; };
  }, [accessToken, isInitialized]);

  // 마이페이지처럼 캘린더 데이터를 따로 들고 있지 않은 화면에서는 상품 이름을 위해 직접 받아 온다.
  useEffect(() => {
    if (!ownsPrograms || !accessToken) return undefined;
    let cancelled = false;
    const from = dateKey(new Date(CALENDAR_REFERENCE_DATE.getFullYear(), CALENDAR_REFERENCE_DATE.getMonth() - 3, 1));
    const to = dateKey(new Date(CALENDAR_REFERENCE_DATE.getFullYear(), CALENDAR_REFERENCE_DATE.getMonth() + 13, 0));
    fetchCalendar({ from, to }, accessToken)
      .then((data) => { if (!cancelled) setOwnPrograms(data.programs); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [accessToken, ownsPrograms]);

  // 로그아웃 상태에서는 이전 계정의 값이 남지 않도록 비운다.
  const isLoggedIn = Boolean(accessToken);
  const status = !isInitialized || (isLoggedIn && loadedToken !== accessToken) ? "loading" : failed && isLoggedIn ? "error" : "ready";

  const activeSettings = isLoggedIn ? settings : NO_SETTINGS;
  const email = isLoggedIn ? me.email : "";
  const emailVerified = Boolean(email) && (me.emailVerified ?? (verification.verifiedEmail === email));
  const pendingEmail = isLoggedIn && verification.pendingEmail && verification.pendingEmail !== email ? verification.pendingEmail : "";

  const subscriptions = useMemo(
    () => activeSettings.map((setting) => toSubscription(setting, programs, emailVerified)),
    [activeSettings, emailVerified, programs],
  );
  const paused = activeSettings.length > 0 && activeSettings.every((setting) => setting.status === "INACTIVE");

  const state = useMemo(
    () => ({ email, pendingEmail, emailVerified, paused, subscriptions }),
    [email, emailVerified, paused, pendingEmail, subscriptions],
  );

  const subscribe = useCallback(async (program) => {
    const created = await createNotificationSetting({
      targetId: program.productId,
      targetType: "ROUND",
      notificationType: "DEADLINE",
      deadlineDate: program.endDate,
    }, accessToken);
    setKnownPrograms((previous) => [...previous, { ...program, productId: program.productId }]);
    setSettings((previous) => [...previous.filter((setting) => setting.id !== created.id), created]);
    return toSubscription(created, [...programs, program], emailVerified);
  }, [accessToken, emailVerified, programs]);

  const remove = useCallback(async (settingId) => {
    await deleteNotificationSetting(settingId, accessToken);
    setSettings((previous) => previous.filter((setting) => setting.id !== settingId));
  }, [accessToken]);

  // 전체 일시정지는 서버에 별도 API가 없어서 설정마다 토글해 맞춘다.
  const setPaused = useCallback(async (nextPaused) => {
    const targets = settings.filter((setting) => (setting.status === "INACTIVE") !== nextPaused);
    for (const target of targets) {
      const updated = await toggleNotificationSetting(target.id, accessToken);
      setSettings((previous) => previous.map((setting) => setting.id === updated.id ? updated : setting));
    }
  }, [accessToken, settings]);

  const requestVerification = useCallback(async (email) => {
    await sendEmailVerification(email, accessToken);
    setVerification(markEmailPending(email));
  }, [accessToken]);

  return { state, status, subscribe, remove, setPaused, requestVerification };
}
