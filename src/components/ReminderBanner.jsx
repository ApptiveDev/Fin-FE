import bellIcon from "../assets/calendar/ca794.svg";
import "./CalendarAlertButton.css";

// 7일 이내 알림 예정 배너. 캘린더 페이지와 전역 배너(GlobalReminderBanner)가 함께 쓴다.
export default function ReminderBanner({ reminder, count, onOpen, onDismiss }) {
  const { subscription, label } = reminder;
  return (
    <section className="b2-reminder-banner" aria-label="7일 이내 알림 예정">
      <div className="b2-reminder-title"><img src={bellIcon} alt="" aria-hidden="true" />7일 이내 내 일정</div>
      <div className="b2-reminder-main">
        <span className={`b2-reminder-pill${subscription.type === "start" ? " is-start" : subscription.type === "maturity" ? " is-maturity" : ""}`}>{label.replace("D-0", "당일")}</span>
        <span>{subscription.name}</span>
        {count > 1 && <small>외 {count - 1}건</small>}
      </div>
      {subscription.tier === 2 && <button className="b2-reminder-action" onClick={onOpen}>온통청년 보기 ↗</button>}
      <button className="b2-reminder-action" onClick={onOpen}>내 일정 보기 ›</button>
      <button className="b2-reminder-dismiss" onClick={onDismiss} aria-label="오늘 배너 닫기">×</button>
    </section>
  );
}
