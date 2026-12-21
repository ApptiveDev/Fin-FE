import { useNavigate } from "react-router-dom";
import FullScreenCenter from "../components/FullScreenCenter";

// 정의되지 않은 주소로 들어왔을 때 보여주는 화면.
export default function NotFound() {
  const navigate = useNavigate();

  return (
    <FullScreenCenter className="bg-[#EFFFFD] py-20">
      <section className="w-full max-w-[520px] rounded-[24px] bg-white px-10 py-14 text-center shadow-[0_8px_30px_rgba(3,191,165,0.12)]">
        <p className="font-gmarket text-[56px] font-bold leading-none text-[#03BFA5]">404</p>
        <h1 className="mt-5 text-[28px] font-bold">페이지를 찾을 수 없어요</h1>
        <p className="mt-4 text-[16px] leading-relaxed text-[#8A8F99]">
          주소가 잘못됐거나 사라진 페이지예요.<br />
          아래 버튼으로 원하는 곳으로 이동해 주세요.
        </p>
        <div className="mt-10 flex flex-col gap-3">
          <button
            type="button"
            className="h-[56px] rounded-[14px] bg-[#03BFA5] text-[18px] font-semibold text-white"
            onClick={() => navigate("/recommend")}
          >
            내 조건 맞춤 추천 받기
          </button>
          <button
            type="button"
            className="h-[56px] rounded-[14px] border-2 border-[#03BFA5] bg-white text-[18px] font-semibold text-[#03BFA5]"
            onClick={() => navigate("/")}
          >
            서비스 소개로 가기
          </button>
        </div>
      </section>
    </FullScreenCenter>
  );
}
