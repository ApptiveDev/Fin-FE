import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { searchWithSavedProfile } from '../utils/profileRecommendation'
import Spinner from '../components/Spinner'
import FullScreenCenter from '../components/FullScreenCenter'

const LOADING_PATH = '/recommend/loading'

// 서버에 저장해 둔 입력 정보로 추천을 검색하는 동안(수십 초 걸릴 수 있다) 보여주는 화면.
// 검색이 끝나면 결과 화면으로, 저장된 정보가 없거나 실패하면 입력 화면으로 보낸다.
export default function RecommendLoading() {
  const navigate = useNavigate()
  const { accessToken } = useAuth()
  const startedRef = useRef(false)

  useEffect(() => {
    if (startedRef.current) return
    if (!accessToken) {
      navigate('/recommend', { replace: true })
      return
    }
    startedRef.current = true

    const run = async () => {
      let target = null
      try {
        const recommendation = await searchWithSavedProfile(accessToken)
        if (recommendation?.result) {
          target = {
            path: '/products',
            state: {
              recommendationResult: recommendation.result,
              recommendationRequest: recommendation.request,
            },
          }
        }
      } catch (e) {
        console.error('저장된 입력 정보로 추천 결과를 불러오지 못했어요:', e)
      }
      // 기다리는 동안 사용자가 다른 화면으로 이동했다면 그 이동을 덮어쓰지 않는다.
      if (window.location.pathname !== LOADING_PATH) return
      navigate(target?.path ?? '/recommend', { replace: true, state: target?.state })
    }
    run()
  }, [accessToken, navigate])

  return (
    <FullScreenCenter className="gap-4 bg-white font-pretendard text-[#515151]">
      <Spinner className="size-12 text-[#03BFA5]" />
      <p className="text-[18px] font-medium">추천 결과를 불러오는 중…</p>
      <p className="text-[14px] text-gray-400">저장해 둔 정보로 상품을 찾고 있어요. 잠시만 기다려 주세요.</p>
    </FullScreenCenter>
  )
}
