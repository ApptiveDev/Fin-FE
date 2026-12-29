import { useCallback, useEffect, useRef, useState } from "react";
import {
  createNotificationSetting, deleteJoinedProduct, deleteNotificationSetting, fetchNotificationState,
  notificationErrorMessage, saveJoinedProduct, sendEmailVerification, setGlobalNotifications, toggleNotificationSetting,
} from "../api/notifications";
import { fetchProductDetailsBatch } from "../api/search";
import { useAuth } from "../context/AuthContext";
import { notificationRequest, toNotification } from "../utils/calendarApi";

const EMPTY = { email: "", emailVerified: null, paused: false, subscriptions: [] };

export default function useNotifications() {
  const { accessToken } = useAuth();
  const [snapshot, setSnapshot] = useState({ token: null, value: EMPTY });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const state = snapshot.token === accessToken ? snapshot.value : EMPTY;

  const reload = useCallback(async () => {
    if (!accessToken) return;
    const { settings, email, global, joined } = await fetchNotificationState(accessToken);
    const ids = [...new Set(settings.filter((item) => item.targetType === "ROUND").map((item) => item.targetId))];
    const details = ids.length
      ? await fetchProductDetailsBatch({ items: ids.map((productId) => ({ productId })) }, accessToken).catch(() => [])
      : [];
    const names = new Map(details.map((item) => [item.productId, item.productName]));
    setSnapshot({ token: accessToken, value: {
      ...EMPTY,
      email: email.email || "",
      emailVerified: email.verified,
      pendingEmail: email.pendingEmail,
      joined: joined,
      subscriptions: settings.map((item) => {
        const record = item.targetType === "SUBSCRIPTION" && joined.find((entry) => entry.id === item.targetId);
        const notification = toNotification(item, record?.productName || names.get(item.targetId));
        return record ? { ...notification, productId: record.productId, eventDate: record.maturityDate } : notification;
      }),
      paused: !global.enabled,
    } });
    setError("");
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return undefined;
    let active = true;
    const refresh = () => reload().catch((cause) => { if (active) setError(notificationErrorMessage(cause)); });
    refresh();
    window.addEventListener("focus", refresh);
    return () => { active = false; window.removeEventListener("focus", refresh); };
  }, [accessToken, reload]);

  const run = async (operation) => {
    if (locked.current) return false;
    if (!accessToken) { setError("로그인이 필요해요."); return false; }
    locked.current = true;
    setBusy(true);
    setError("");
    try {
      try { await operation(); }
      catch (cause) {
        try { await reload(); } catch { /* 원래 요청 오류를 우선 표시한다. */ }
        setError(notificationErrorMessage(cause));
        return false;
      }
      try { await reload(); }
      catch (cause) { setError(`요청은 완료됐지만 최신 알림 정보를 불러오지 못했어요. ${notificationErrorMessage(cause)}`); }
      return true;
    } finally { locked.current = false; setBusy(false); }
  };

  return {
    state, error, busy, reload, ready: snapshot.token === accessToken,
    subscribe: async (program, type, email) => {
      const request = notificationRequest(program, type);
      const existing = state.subscriptions.find((item) => item.productId === request.targetId && item.type === type && item.eventDate === (program.startDate && type === "start" ? program.startDate : program.endDate));
      let subscription = existing;
      const saved = await run(async () => {
        if (existing?.status === "off") {
          const data = await toggleNotificationSetting(existing.id, accessToken);
          subscription = data?.notificationType ? toNotification(data, program.name) : { ...existing, status: "active" };
        } else if (!existing) {
          const data = await createNotificationSetting(request, accessToken);
          subscription = toNotification(data, program.name);
        }
      });
      if (!saved) return { saved: false, verificationSent: false };
      if (!email || (email === state.email && state.emailVerified)) return { saved: true, verificationSent: false, verified: true, subscription };
      let verified = false;
      const success = await run(async () => {
        const response = await sendEmailVerification(email, accessToken);
        verified = response.verified;
      });
      const verificationSent = success && !verified;
      if (!success) setError((previous) => `알림 설정은 저장됐지만 인증 메일 요청에 실패했어요. ${previous}`);
      return { saved: true, verificationSent, verified, subscription };
    },
    saveJoined: (body, id) => run(() => saveJoinedProduct(body, id, accessToken)),
    removeJoined: (id) => run(() => deleteJoinedProduct(id, accessToken)),
    sendVerification: (email) => run(() => sendEmailVerification(email, accessToken)),
    toggle: (id) => run(() => toggleNotificationSetting(id, accessToken)),
    remove: (id) => run(() => deleteNotificationSetting(id, accessToken)),
    setPaused: (paused) => run(() => setGlobalNotifications(!paused, accessToken)),
  };
}
