import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { readPersistedRecommendation } from "../utils/recommendationResult";
import { searchWithSavedProfile } from "../utils/profileRecommendation";

// "추천 받기"를 눌렀을 때 어디로 보낼지 정하는 공통 동작. (헤더 메뉴, 소개 페이지 버튼이 같이 쓴다)
// 1) 이번 탭에 추천 결과가 있으면 결과 화면으로
// 2) 로그인했고 서버에 저장해 둔 입력 정보가 있으면 입력 없이 바로 검색한 결과 화면으로
// 3) 그 외에는 입력 화면으로
// { goToRecommend, loading }을 돌려준다.
export default function useGoToRecommend() {
  const navigate = useNavigate();
  const location = useLocation();
  const { accessToken } = useAuth();
  const searchingRef = useRef(false);
  const [loading, setLoading] = useState(false);

  const goToRecommend = async () => {
    if (readPersistedRecommendation()?.result) {
      navigate("/products");
      return;
    }

    // 이미 추천 입력 화면에 있을 때는 직접 입력하려는 것이므로 그대로 둔다.
    if (accessToken && location.pathname !== "/recommend") {
      if (searchingRef.current) return;
      searchingRef.current = true;
      setLoading(true);
      try {
        const recommendation = await searchWithSavedProfile(accessToken);
        if (recommendation?.result) {
          navigate("/products", {
            state: {
              recommendationResult: recommendation.result,
              recommendationRequest: recommendation.request,
            },
          });
          return;
        }
      } catch (e) {
        console.error("저장된 입력 정보로 추천 결과를 불러오지 못했어요:", e);
      } finally {
        searchingRef.current = false;
        setLoading(false);
      }
    }
    navigate("/recommend");
  };

  // loading: 서버에 저장해 둔 정보로 검색하는 동안 true (수십 초 걸릴 수 있어 화면에 표시한다)
  return { goToRecommend, loading };
}
