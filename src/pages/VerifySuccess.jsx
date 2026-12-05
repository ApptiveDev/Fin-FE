import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function VerifySuccess() {
  const { accessToken } = useAuth();

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#E0F8F4] text-3xl text-[#03BFA5]" aria-hidden="true">✓</span>
      <h1 className="text-3xl font-bold text-[#202020]">이메일 인증 링크를 확인했어요</h1>
      <p className="mt-4 text-[#626875]">인증 메일의 링크를 통해 이 페이지로 이동했다면 인증이 완료됐습니다. 내 알림에서 설정한 일정을 확인해 주세요.</p>
      <Link className="mt-8 rounded-xl bg-[#03BFA5] px-8 py-3 font-semibold text-white" to={accessToken ? "/mypage" : "/login"} state={accessToken ? { activeTab: "alerts" } : undefined}>
        {accessToken ? "내 알림 확인하기" : "로그인하기"}
      </Link>
    </main>
  );
}
