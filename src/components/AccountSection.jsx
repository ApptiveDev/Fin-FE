import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ModalShell } from "./MyPageEditModals";
import { accountErrorMessage, deleteMyAccount, fetchMyAccount, updateMyName } from "../api/account";
import { clearPersistedRecommendation } from "../utils/recommendationResult";
import { clearEmailVerification } from "../utils/emailVerification";

const JOINED_PRODUCTS_KEY = "fin-joined-products";

function PencilIcon({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function NameModal({ initialName, onClose, onSaved }) {
  const { accessToken } = useAuth();
  const [name, setName] = useState(initialName);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const trimmed = name.trim();

  const handleSave = async () => {
    if (!trimmed || saving) return;
    setSaving(true);
    setError("");
    try {
      await updateMyName(trimmed, accessToken);
      onSaved(trimmed);
    } catch (e) {
      setError(accountErrorMessage(e, "이름을 저장하지 못했어요. 잠시 후 다시 시도해 주세요."));
      setSaving(false);
    }
  };

  return (
    <ModalShell title="이름" required onClose={onClose} onSave={handleSave} saveDisabled={!trimmed || trimmed === initialName || saving}>
      <input
        type="text"
        value={name}
        onChange={(event) => setName(event.target.value)}
        onKeyDown={(event) => { if (event.key === "Enter") handleSave(); }}
        autoFocus
        aria-label="이름"
        className="h-12 w-full rounded-lg border border-[#E0DFDF] px-4 text-[17px] text-[#181818] outline-none focus:border-[#03BFA5]"
      />
      {error && <p className="mt-2 text-[14px] text-[#D3455B]">{error}</p>}
    </ModalShell>
  );
}

function WithdrawModal({ onClose, onWithdrawn }) {
  const { accessToken } = useAuth();
  const [agreed, setAgreed] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleWithdraw = async () => {
    if (!agreed || deleting) return;
    setDeleting(true);
    setError("");
    try {
      await deleteMyAccount(accessToken);
      onWithdrawn();
    } catch (e) {
      setError(accountErrorMessage(e, "탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요."));
      setDeleting(false);
    }
  };

  return (
    <ModalShell
      title="정말 탈퇴하시겠어요?"
      onClose={onClose}
      onSave={handleWithdraw}
      saveDisabled={!agreed || deleting}
      saveLabel={deleting ? "탈퇴 중..." : "탈퇴하기"}
      danger
    >
      <p className="text-[15px] leading-relaxed text-[#454545]">탈퇴하면 아래 정보가 모두 삭제되고 되돌릴 수 없어요.</p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px] text-[#454545]">
        <li>저장해 둔 개인정보(금융 프로필)</li>
        <li>약관 동의 기록</li>
        <li>찜해둔 상품</li>
      </ul>
      <label className="mt-5 flex cursor-pointer items-start gap-2 text-[15px] text-[#181818]">
        <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} className="mt-1 size-4 accent-[#03BFA5]" />
        <span>위 내용을 확인했고, 탈퇴할게요.</span>
      </label>
      {error && <p className="mt-3 text-[14px] text-[#D3455B]">{error}</p>}
    </ModalShell>
  );
}

// 개인정보 탭 맨 아래의 계정 영역: 이름 수정, 회원 탈퇴.
export default function AccountSection() {
  const navigate = useNavigate();
  const { accessToken, setAccessToken } = useAuth();
  const [name, setName] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [modal, setModal] = useState(null);

  useEffect(() => {
    if (!accessToken) return undefined;
    let cancelled = false;
    fetchMyAccount(accessToken)
      .then((account) => { if (!cancelled) setName(account.name || ""); })
      .catch(() => { if (!cancelled) setLoadFailed(true); });
    return () => { cancelled = true; };
  }, [accessToken]);

  // 서버에서 탈퇴가 끝난 뒤, 이 브라우저에 남은 계정 관련 값을 정리하고 처음 화면으로 보낸다.
  const handleWithdrawn = () => {
    clearPersistedRecommendation();
    clearEmailVerification();
    try {
      localStorage.removeItem(JOINED_PRODUCTS_KEY);
    } catch {
      // 지우지 못해도 탈퇴 자체는 끝났으니 계속 진행한다.
    }
    setAccessToken(null);
    navigate("/", { replace: true });
  };

  return (
    <section className="mt-10 flex flex-col gap-4" aria-label="계정">
      <h2 className="text-[22px] font-bold text-[#26313A]">계정</h2>

      <div className="relative rounded-[10px] border border-[#E6E9E8] bg-white px-5 py-4 pr-12">
        <p className="mb-1 text-[17px] font-medium text-[#626866]">이름</p>
        <p className="text-[21px] font-bold leading-[1.3] text-[#26313A]">
          {name === null ? (loadFailed ? "불러오지 못했어요" : "불러오는 중...") : name || "이름 없음"}
        </p>
        <button
          type="button"
          onClick={() => setModal("name")}
          disabled={name === null}
          aria-label="이름 수정"
          className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-md border border-[#E6E9E8] bg-white text-[#03BFA5] transition-colors hover:border-[#03BFA5] disabled:opacity-40"
        >
          <PencilIcon className="size-4" />
        </button>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setModal("withdraw")}
          className="text-[15px] text-[#8A8F99] underline underline-offset-2 transition-colors hover:text-[#D3455B]"
        >
          회원 탈퇴
        </button>
      </div>

      {modal === "name" && (
        <NameModal
          initialName={name || ""}
          onClose={() => setModal(null)}
          onSaved={(saved) => { setName(saved); setModal(null); }}
        />
      )}
      {modal === "withdraw" && <WithdrawModal onClose={() => setModal(null)} onWithdrawn={handleWithdrawn} />}
    </section>
  );
}
