import { useCallback, useEffect, useRef, useState } from "react";
import client, { withAuth } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { notificationRequest, toNotification } from "../utils/calendarApi";

const EMPTY = { email: "", emailVerified: null, paused: false, subscriptions: [] };

function notificationErrorMessage(cause) {
  const code = cause.response?.data?.code;
  if (code === "N003") return "인증 메일을 보낸 지 60초가 지나지 않았어요. 잠시 후 다시 시도해 주세요. (N003)";
  if (code === "C002") return "서버에서 요청 처리 중 오류가 발생했어요. 백엔드 확인이 필요합니다. (C002)";
  const message = cause.response?.data?.message || cause.message || "알림 요청에 실패했어요.";
  return code ? `${message} (${code})` : message;
}

export default function useNotifications() {
  const { accessToken } = useAuth();
  const [snapshot, setSnapshot] = useState({ token: null, value: EMPTY });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const state = snapshot.token === accessToken ? snapshot.value : EMPTY;

  const reload = useCallback(async () => {
    if (!accessToken) return;
    const [settings, user] = await Promise.all([
      client.get("/notifications/settings", withAuth(accessToken)),
      client.get("/user/me", withAuth(accessToken)),
    ]);
    const ids = [...new Set(settings.data.map((item) => item.targetId))];
    const details = await Promise.allSettled(ids.map((id) => client.post(`/search/products/${id}/detail`, {}, withAuth(accessToken))));
    const names = new Map(details.flatMap((result, index) => result.status === "fulfilled"
      ? [[ids[index], result.value.data.productName || result.value.data.name || result.value.data.title]] : []));
    setSnapshot({ token: accessToken, value: {
      ...EMPTY,
      email: user.data.email || "",
      subscriptions: settings.data.map((item) => toNotification(item, names.get(item.targetId))),
      paused: settings.data.length > 0 && settings.data.every((item) => item.status === "INACTIVE"),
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
    state, error, busy, reload,
    subscribe: async (program, type, email) => {
      const request = notificationRequest(program, type);
      const existing = state.subscriptions.find((item) => item.productId === request.targetId && item.type === type);
      const saved = await run(async () => {
        if (existing?.status === "off") await client.patch(`/notifications/settings/${existing.id}/toggle`, null, withAuth(accessToken));
        else if (!existing) await client.post("/notifications/settings", request, withAuth(accessToken));
      });
      if (!saved) return { saved: false, verificationSent: false };
      if (!email) return { saved: true, verificationSent: false };
      const verificationSent = await run(() => client.post("/notifications/email/send-verification", { email }, withAuth(accessToken)));
      if (!verificationSent) setError((previous) => `마감 알림 설정은 저장됐지만 인증 메일 요청에 실패했어요. ${previous}`);
      return { saved: true, verificationSent };
    },
    sendVerification: (email) => run(() => client.post("/notifications/email/send-verification", { email }, withAuth(accessToken))),
    toggle: (id) => run(() => client.patch(`/notifications/settings/${id}/toggle`, null, withAuth(accessToken))),
    remove: (id) => run(() => client.delete(`/notifications/settings/${id}`, withAuth(accessToken))),
    setPaused: (paused) => run(async () => {
      const targets = state.subscriptions.filter((item) => (item.status === "active") === paused);
      const results = await Promise.allSettled(targets.map((item) => client.patch(`/notifications/settings/${item.id}/toggle`, null, withAuth(accessToken))));
      if (results.some((result) => result.status === "rejected")) throw new Error("일부 알림을 변경하지 못했어요. 다시 조회해 주세요.");
    }),
  };
}
