import client, { withAuth } from "./client";

export async function listNotificationSettings(accessToken) {
  const res = await client.get("/notifications/settings", withAuth(accessToken));
  return Array.isArray(res.data) ? res.data : [];
}

export async function createNotificationSetting(body, accessToken) {
  const res = await client.post("/notifications/settings", body, withAuth(accessToken));
  return res.data;
}

export async function toggleNotificationSetting(settingId, accessToken) {
  const res = await client.patch(`/notifications/settings/${settingId}/toggle`, null, withAuth(accessToken));
  return res.data;
}

export async function deleteNotificationSetting(settingId, accessToken) {
  await client.delete(`/notifications/settings/${settingId}`, withAuth(accessToken));
}

export async function sendEmailVerification(email, accessToken) {
  const res = await client.post("/notifications/email/send-verification", { email }, withAuth(accessToken));
  return res.data;
}

export async function fetchNotificationState(accessToken) {
  const auth = withAuth(accessToken);
  const [settings, email, global, joined] = await Promise.all([
    listNotificationSettings(accessToken),
    client.get("/notifications/email", auth),
    client.get("/notifications/global", auth),
    client.get("/joined-products", auth),
  ]);
  return { settings, email: email.data, global: global.data, joined: joined.data };
}

export async function saveJoinedProduct(body, id, accessToken) {
  if (id) await client.put(`/joined-products/${id}`, body, withAuth(accessToken));
  else await client.post("/joined-products", body, withAuth(accessToken));
}

export async function deleteJoinedProduct(id, accessToken) {
  await client.delete(`/joined-products/${id}`, withAuth(accessToken));
}

export async function setGlobalNotifications(enabled, accessToken) {
  await client.put("/notifications/global", { enabled }, withAuth(accessToken));
}

const ERROR_MESSAGES = {
  N003: "인증 메일은 1분 뒤에 다시 보낼 수 있어요.",
  N004: "인증 메일을 보내지 못했어요. 잠시 후 다시 시도해 주세요.",
  N008: "이미 삭제됐거나 없는 알림이에요.",
  N009: "이미 설정된 알림이에요.",
  N010: "마감일이 지난 일정은 알림을 설정할 수 없어요.",
  C003: "입력한 내용을 확인해 주세요.",
  A001: "로그인이 만료됐어요. 다시 로그인해 주세요.",
};

export function notificationErrorMessage(error) {
  const code = error?.response?.data?.code;
  return ERROR_MESSAGES[code] || error?.response?.data?.message || "잠시 후 다시 시도해 주세요.";
}
