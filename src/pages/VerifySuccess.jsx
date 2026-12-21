import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import client, { withAuth } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { markEmailVerified } from "../utils/emailVerification";

// 인증 메일의 링크(GET /notifications/email/verify)가 성공하면 서버가 이 페이지로 302 이동시킨다.
// 인증이 끝나면 회원 이메일이 인증한 주소로 바뀌므로, 로그인 상태라면 /user/me로 바뀐 이메일을 보여준다.
export default function VerifySuccess() {
  const navigate = useNavigate();
  const { accessToken, isInitialized } = useAuth();
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (!isInitialized || !accessToken) return undefined;
    let cancelled = false;
    client.get("/user/me", withAuth(accessToken))
      .then((response) => {
        if (cancelled) return;
        const verifiedEmail = response.data.email || "";
        setEmail(verifiedEmail);
        // 서버에 인증 여부 조회 API가 없어, 이 브라우저에서 인증된 이메일을 기억해 둔다.
        if (verifiedEmail) markEmailVerified(verifiedEmail);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [accessToken, isInitialized]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#EFFFFD] px-6 py-20">
      <section className="w-full max-w-[520px] rounded-[24px] bg-white px-10 py-14 text-center shadow-[0_8px_30px_rgba(3,191,165,0.12)]">
        <div className="mx-auto mb-6 flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#EFFFFD] text-[36px] text-[#03BFA5]" aria-hidden="true">✓</div>
        <h1 className="text-[28px] font-bold">이메일 인증이 완료됐어요</h1>
        {email && <p className="mt-3 text-[18px] font-medium text-[#03BFA5]">{email}</p>}
        <p className="mt-4 text-[16px] leading-relaxed text-[#8A8F99]">
          이제 설정해 둔 알림을 이 이메일로 받을 수 있어요.<br />
          알림은 매일 오전 9시에 발송돼요.
        </p>
        <div className="mt-10 flex flex-col gap-3">
          <button
            type="button"
            className="h-[56px] rounded-[14px] bg-[#03BFA5] text-[18px] font-semibold text-white"
            onClick={() => navigate("/calendar")}
          >
            캘린더로 이동
          </button>
          {accessToken && (
            <button
              type="button"
              className="h-[56px] rounded-[14px] border-2 border-[#03BFA5] bg-white text-[18px] font-semibold text-[#03BFA5]"
              onClick={() => navigate("/mypage", { state: { activeTab: "alerts" } })}
            >
              내 알림 보기
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
