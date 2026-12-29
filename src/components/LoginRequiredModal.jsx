import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import lockIcon from "../assets/login-modal/lock.svg";
import checkIcon from "../assets/login-modal/check.svg";

function Benefit({ children }) {
  return (
    <li className="flex min-h-[72px] items-center gap-[13px] rounded-[10px] bg-[#F0FFFE] py-4 pl-5 pr-[23px]">
      <span className="flex size-[21.7px] shrink-0 items-center justify-center rounded-[10.8px] bg-brand">
        <img src={checkIcon} alt="" />
      </span>
      <p className="break-keep text-[16px] leading-[1.22] text-ink">{children}</p>
    </li>
  );
}

// 비로그인 사용자가 로그인 전용 기능을 눌렀을 때 뜨는 안내 모달.
// 디자인에 닫기 버튼이 없어, 바깥 영역 클릭과 Esc 키로 닫는다.
export default function LoginRequiredModal({ onClose }) {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#98989887] p-4"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-required-title"
        className="my-auto flex w-full max-w-[530px] flex-col items-center gap-6 rounded-[26.5px] bg-white px-[clamp(20px,5vw,38.5px)] pb-[39px] pt-[38.5px] text-center drop-shadow-[0px_9.6px_18px_rgba(0,0,0,0.1)]"
      >
        <div className="flex size-[72px] shrink-0 items-center justify-center rounded-[36px] bg-brand-tint">
          <img src={lockIcon} alt="" />
        </div>
        <div className="flex flex-col gap-[7px]">
          <h2 id="login-required-title" className="pb-1 pt-[2px] text-[26.5px] font-bold text-[#222222]">로그인 후 이용할 수 있어요</h2>
          <p className="break-keep py-[3px] text-[16.9px] text-muted">내가 받을 금리와 실수령액을 로그인 후 바로 확인해보세요</p>
        </div>
        <ul className="flex w-full flex-col gap-[10px] text-left">
          <Benefit>
            실제 충족 가능한 우대조건만 적용해<br />
            <strong className="font-medium">내가 받을 금리와 실수령액</strong>을 계산해드려요.
          </Benefit>
          <Benefit>
            단계2 정보 입력 후 <strong className="font-medium">가입할 수 있는 상품</strong>을<br />
            기준으로 더 정밀한 맞춤 추천이 활성화됩니다.
          </Benefit>
        </ul>
        <div className="flex w-full flex-col gap-[9.6px]">
          <button type="button" autoFocus onClick={() => navigate("/terms")} className="h-[67px] w-full rounded-[13px] bg-brand text-[19.3px] font-semibold text-white hover:bg-brand-dark">회원가입 후 이용하기</button>
          <button type="button" onClick={() => navigate("/login")} className="h-[67px] w-full rounded-[13px] border border-[#E6E8EB] bg-white text-[19.3px] font-semibold text-[#3D3D3D] hover:bg-gray-50">로그인하고 확인하기</button>
        </div>
      </section>
    </div>
  );
}
