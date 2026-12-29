import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ReminderBanner from "./ReminderBanner";
import useNotifications from "../hooks/UseNotifications";
import { getUpcomingNotifications } from "../utils/calendarNotifications";
import { dismissReminder, isReminderDismissed } from "../utils/reminderDismiss";

// 캘린더는 자체 배너가 있고, 약관 동의·이메일 인증 화면에는 보여주지 않는다.
const HIDDEN_PATHS = ["/calendar", "/terms", "/verify-success"];

function Banner() {
  const navigate = useNavigate();
  const { state } = useNotifications();
  const [dismissed, setDismissed] = useState(isReminderDismissed);
  const reminders = getUpcomingNotifications(state, 7);

  if (dismissed || reminders.length === 0) return null;

  return (
    // 배너 스타일의 위쪽 음수 여백(캘린더 전용)을 pt-8로 상쇄한다.
    <div className="mx-auto w-full max-w-310 px-4 pt-8">
      <ReminderBanner
        reminder={reminders[0]}
        count={reminders.length}
        onOpen={() => navigate("/calendar")}
        onDismiss={() => {
          dismissReminder();
          setDismissed(true);
        }}
      />
    </div>
  );
}

export default function GlobalReminderBanner() {
  const { pathname } = useLocation();
  if (HIDDEN_PATHS.includes(pathname)) return null;
  // 페이지를 옮길 때마다 알림 설정을 다시 읽어, 방금 바꾼 내용이 반영되게 한다.
  return <Banner key={pathname} />;
}
