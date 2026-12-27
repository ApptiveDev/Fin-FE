import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { readPersistedRecommendation } from "../utils/recommendationResult";

// "추천 받기"를 눌렀을 때 어디로 보낼지 정하는 공통 동작. (헤더 메뉴, 소개 페이지 버튼이 같이 쓴다)
// 1) 이번 탭에 추천 결과가 있으면 결과 화면으로
// 2) 로그인했으면 로딩 화면으로 (거기서 서버에 저장해 둔 입력 정보로 검색하고, 없으면 입력 화면으로 보낸다)
// 3) 그 외에는 입력 화면으로
export default function useGoToRecommend() {
  const navigate = useNavigate();
  const location = useLocation();
  const { accessToken } = useAuth();

  return () => {
    if (readPersistedRecommendation()?.result) {
      navigate("/products");
      return;
    }
    // 이미 추천 입력 화면에 있을 때는 직접 입력하려는 것이므로 그대로 둔다.
    if (accessToken && location.pathname !== "/recommend") {
      navigate("/recommend/loading");
      return;
    }
    navigate("/recommend");
  };
}
