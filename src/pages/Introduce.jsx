import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useGoToRecommend from '../hooks/UseGoToRecommend';
import Spinner from '../components/Spinner';
import useScrollFadeIn from '../hooks/UseScrollFadeIn';
import usePageScale from '../hooks/UsePageScale';
import PhoneAnimation from '../components/phone_motion';
import stepImg1 from '../assets/introduce/step1.png';
import stepImg2 from '../assets/introduce/step2.png';
import stepImg3 from '../assets/introduce/step3.png';
import dotSmall from '../assets/introduce/dot-sm.svg';
import dotLarge from '../assets/introduce/dot-lg.svg';
import lockStep from '../assets/introduce/lock-step.svg';
import lockHead from '../assets/introduce/lock-head.svg';
import lockCard from '../assets/introduce/lock-card.svg';
import arrowStep from '../assets/introduce/arrow-step.svg';
import arrowCta from '../assets/introduce/arrow-cta.svg';
import compareParking from '../assets/introduce/compare-parking.png';
import compareShortAfterTax from '../assets/introduce/compare-short-aftertax.png';
import compareSavingFit from '../assets/introduce/compare-saving-fit.png';
import compareSavingAfterTax from '../assets/introduce/compare-saving-aftertax.png';
import calendarScreen from '../assets/introduce/calendar-screen.png';
import emailDeadline from '../assets/introduce/email-deadline.png';
import emailMaturity from '../assets/introduce/email-maturity.png';
import mypageLiked from '../assets/introduce/mypage-liked.png';
import mypageAlerts from '../assets/introduce/mypage-alerts.png';
import mypageInfo from '../assets/introduce/mypage-info.png';

export default function IntroducePage() {
  usePageScale(1400, 960);

  return (
    <div
      style={{ minWidth: '1400px' }}  // 이 이하로 절대 줄어들지 않음
    >
      <div style={{ zoom:'var(--page-scale, 1)' }}>
        <main className="flex-1">
          <IntroduceSection />
          <StepIntroSection />
          <CompareSection />
          <CalendarSection />
          <MyPageSection />
        </main>
      </div>
    </div>
  );
}

function IntroduceSection() {
  const ref = useScrollFadeIn();

  return (
    <div ref={ref} className="w-full h-screen bg-linear-to-b from-[#EFFFFD] to-[#FFFFFF] flex flex-col items-center justify-center text-center px-6">
      <h1
        data-fade="title"
        className="opacity-0 translate-y-6 transition-all duration-700 ease-out font-gmarket text-[45px] font-extrabold text-[#292929] mb-2 leading-tight tracking-tight"
      >
        아직도 아무 상품이나 가입하세요?
      </h1>
      <p
        data-fade="item"
        className="opacity-0 translate-y-6 transition-all duration-700 ease-out font-gmarket text-[22px] font-medium text-[#03BFA5] leading-relaxed max-w-3xl"
      >
        30초 만에 원하는 금융상품을 찾는 청년 금융 소울메이트, y-Fin.
      </p>
      <div className="mt-10 w-full max-w-150">
        <PhoneAnimation />
      </div>
    </div>
  );
}

// 섹션 내용이 화면 높이보다 크면 한 화면에 들어오도록 비율을 줄인다. (designHeight: 디자인 기준 내용 높이)
function useFitScale(designHeight) {
  const calc = () => Math.min(1, Math.max(0.5, (window.innerHeight - 150) / designHeight));
  const [scale, setScale] = useState(calc);

  useEffect(() => {
    const onResize = () => setScale(calc());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [designHeight]);

  return scale;
}

const FADE = 'opacity-0 translate-y-6 transition-all duration-700 ease-out';

// 브라우저 창처럼 보이는 스크린샷 프레임. 이미지는 디자인에서 잘라 쓴 비율(imgClass)대로 배치한다.
function BrowserFrame({ width, height, radius, barHeight, dotSrc, dotSize, dotTop, dotLefts, screenTop, screenHeight, imgSrc, imgClass }) {
  return (
    <div
      className="relative shrink-0 overflow-hidden border border-[#e6e8eb] bg-white shadow-[0px_6px_20px_0px_#00000014]"
      style={{ width, height, borderRadius: radius }}
    >
      <div className="absolute bg-[#f2f3f5]" style={{ left: -1, top: -1, width, height: barHeight }} />
      {dotLefts.map((left) => (
        <img key={left} src={dotSrc} alt="" className="absolute" style={{ left, top: dotTop, width: dotSize, height: dotSize }} />
      ))}
      <div className="absolute" style={{ left: -1, top: screenTop, width, height: screenHeight }}>
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img src={imgSrc} alt="" className={`absolute max-w-none ${imgClass}`} />
        </div>
      </div>
    </div>
  );
}

function SmallFrame({ imgSrc, imgClass, height }) {
  return (
    <BrowserFrame
      width={376}
      height={height}
      radius={8.4}
      barHeight={12}
      dotSrc={dotSmall}
      dotSize={4}
      dotTop={3}
      dotLefts={[7.4, 14.6, 21.8]}
      screenTop={11}
      screenHeight={height - 12}
      imgSrc={imgSrc}
      imgClass={imgClass}
    />
  );
}

const STEPS = [
  {
    badge: 'STEP 1',
    label: '키워드 선택',
    title: ['원하는 저축 혜택을 키워드로 골라요'],
    desc: ['저축 목적에 따라 저축 기간을 고르고,', '현재 신분 · 핵심 혜택 · 은행 우대 조건을', '키워드 태그로 선택해요.'],
    img: stepImg1,
    imgClass: 'left-0 top-0 h-[134.68%] w-full',
  },
  {
    badge: 'STEP 2',
    label: '자격 요건 정보 입력 (로그인 후)',
    locked: true,
    title: ['자격 요건 필터링으로', '가입하지 못하는 상품은 걸러요'],
    desc: ['나이 · 소득 · 거주 지역 등을 입력하면', '자격이 안 되는 상품은 추천에서 제외해요.'],
    img: stepImg2,
    imgClass: 'left-0 top-0 h-[134.68%] w-full',
  },
  {
    badge: 'STEP 3',
    label: '맞춤 저축상품 리스트',
    title: ['맞춤 리스트로 한눈에 비교해요'],
    desc: ['내 저축 목적에 맞는 상품만 모아', '원하는 기준으로 정렬하여 보여드려요.'],
    img: stepImg3,
    imgClass: 'left-0 top-0 h-[123.4%] w-full',
  },
];

function StepIntroSection() {
  const ref = useScrollFadeIn();
  const fit = useFitScale(800);

  return (
    <section ref={ref} className="flex min-h-screen w-full flex-col justify-center bg-white py-[40px]">
      <div style={{ zoom: fit }}>
      <h2 data-fade="title" className={`${FADE} text-center font-gmarket text-[50px] font-bold leading-[1.35] text-[#454545]`}>
        단 <span className="text-[#03BFA5]">세 단계</span>로 나에게 맞는 저축상품을 바로 확인해요
      </h2>
      <p data-fade="item" className={`${FADE} mt-[50px] text-center text-[22px] text-[#454545]`}>
        간단한 정보 입력 후 자격요건 필터링을 거쳐 <b className="font-semibold">맞춤 리스트</b>를 제공받아요
      </p>
      <div className="relative mx-auto mt-[90px] flex w-[1424px] items-start gap-[52px]">
        {STEPS.map((step) => (
          <div
            key={step.badge}
            data-fade="item"
            className={`${FADE} flex h-[557px] w-[440px] shrink-0 flex-col justify-between overflow-hidden rounded-[24px] border border-[#e6e8eb] bg-white p-[32px] shadow-[0px_4px_20px_0px_#0000000f]`}
          >
            <div className="flex flex-col gap-[12px]">
              <div className="flex items-center gap-[8px]">
                <span className="rounded-full border border-[#03BFA5] px-[14px] py-[6px] text-[14px] font-semibold text-[#03BFA5]">{step.badge}</span>
                {step.locked && <img src={lockStep} alt="" className="h-[14px] w-[12px]" />}
                <span className="whitespace-nowrap text-[14px] font-medium text-[#8a8f99]">{step.label}</span>
              </div>
              <p className="w-[376px] text-[24px] font-bold leading-[1.4] text-[#222]">
                {step.title.map((line) => <span key={line} className="block">{line}</span>)}
              </p>
              <p className="w-[376px] text-[16px] leading-[1.55] text-[#8a8f99]">
                {step.desc.map((line) => <span key={line} className="block">{line}</span>)}
              </p>
            </div>
            <SmallFrame imgSrc={step.img} imgClass={step.imgClass} height={318} />
          </div>
        ))}
        {[446, 938].map((left) => (
          <div key={left} className="absolute size-[40px]" style={{ left, top: 155.5 }}>
            <img src={arrowStep} alt="" className="absolute max-w-none" style={{ inset: '-40% -50% -60% -50%', width: '200%', height: '200%' }} />
          </div>
        ))}
      </div>
          </div>
    </section>
  );
}

const COMPARE_ROWS = [
  {
    title: '단기 예치',
    period: '1개월 · 3개월',
    desc: ['잠깐 둘 돈은', '이자부터 챙겨요'],
    headPadding: 'pt-[37px]',
    cards: [
      {
        title: '파킹통장 - 최고금리순',
        desc: ['최고금리와 적용 한도를 함께 보여줘서', '얼마까지 높은 이자를 받는지 바로 알 수 있어요.'],
        img: compareParking,
        imgClass: 'left-[-3.14%] top-[-23.91%] h-[217.1%] w-[106.27%]',
      },
      {
        title: '단기 예적금 - 세후 실수령액순',
        locked: true,
        desc: ['이자소득세 15.4%를 떼고, 만기에 실제로 받는 금액 순으로 보여드려요.'],
        img: compareShortAfterTax,
        imgClass: 'left-[-2.63%] top-[-23.68%] h-[215.04%] w-[105.26%]',
      },
    ],
  },
  {
    title: '목돈 만들기',
    period: '6개월 · 1년 · 2년 · 3년',
    desc: ['오래 모을 돈은', '나와 맞는지부터 봐요'],
    headPadding: 'pt-[22px]',
    cards: [
      {
        title: '예적금 - 적합도순',
        desc: ['고른 키워드와 우대 조건을 얼마나 충족하는지 점수로 매겨', '나와 잘 맞는 상품부터 보여드려요.'],
        img: compareSavingFit,
        imgClass: 'left-[-3.06%] top-[-23.87%] h-[253.15%] w-[106.11%]',
      },
      {
        title: '예적금 - 세후 실수령액순',
        locked: true,
        desc: ['가입 자격이 안 되는 상품은 빼고, 만기에 실제로 받는 금액 순으로 보여드려요.'],
        img: compareSavingAfterTax,
        imgClass: 'left-[-2.64%] top-[-23.69%] h-[251.17%] w-[105.28%]',
      },
    ],
  },
];

function CompareCard({ card }) {
  return (
    <div
      data-fade="item"
      className={`${FADE} flex h-[401px] w-[590px] flex-col gap-[10px] overflow-hidden rounded-[20px] bg-white px-[24px] pb-[22px] pt-[20px] shadow-[0px_4px_20px_0px_#0000000f] ${card.locked ? 'border-[1.5px] border-[#03BFA5]' : 'border border-[#e6e8eb]'}`}
    >
      <div className="flex items-center gap-[8px]">
        {card.locked && <img src={lockCard} alt="" className="h-[16.333px] w-[14px]" />}
        <h3 className="whitespace-nowrap text-[21px] font-bold text-[#03BFA5]">{card.title}</h3>
      </div>
      <p className="w-[542px] text-[15px] leading-[1.5] text-[#8a8f99]">
        {card.desc.map((line) => <span key={line} className="block">{line}</span>)}
      </p>
      <div className="relative h-[266px] w-[542px] shrink-0 rounded-[12px] border border-[#e6e8eb] shadow-[0px_4px_16px_0px_#0000000f]">
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[12px]">
          <img src={card.img} alt="" className={`absolute max-w-none ${card.imgClass}`} />
        </div>
      </div>
    </div>
  );
}

function CompareSection() {
  const ref = useScrollFadeIn();
  const fit = useFitScale(990);

  return (
    <section ref={ref} className="flex min-h-screen w-full flex-col justify-center bg-white py-[40px]">
      <div style={{ zoom: fit }}>
      <h2 data-fade="title" className={`${FADE} text-center font-gmarket text-[40px] font-bold leading-[1.35] text-[#454545]`}>
        잠깐 둘 돈과 오래 모을 돈,<br /><span className="text-[#03BFA5]">비교하는 기준</span>부터 달라요
      </h2>
      <div className="mx-auto mt-[24px] grid w-[1424px] grid-cols-[222px_590px_590px] gap-x-[22px] gap-y-[29px]">
        <div />
        <p className="text-[17px] font-bold text-[#02a38d]">로그인 없이 바로</p>
        <p className="flex items-center gap-[7px] text-[17px] font-bold text-[#3d3d3d]">
          <img src={lockHead} alt="" className="h-[15.167px] w-[13px]" />
          로그인하면 한 단계 더
        </p>
        {COMPARE_ROWS.map((row) => (
          <React.Fragment key={row.title}>
            <div className={`flex flex-col gap-[8px] ${row.headPadding}`}>
              <p className="whitespace-nowrap text-[28px] font-bold text-[#222]">{row.title}</p>
              <p className="whitespace-nowrap text-[16px] font-semibold text-[#02a38d]">{row.period}</p>
              <p className="w-[200px] text-[16px] leading-[1.5] text-[#8a8f99]">
                {row.desc.map((line) => <span key={line} className="block">{line}</span>)}
              </p>
            </div>
            {row.cards.map((card) => <CompareCard key={card.title} card={card} />)}
          </React.Fragment>
        ))}
      </div>
          </div>
    </section>
  );
}

const ALERT_TIMING_PILLS = ['마감 7, 3, 1일 전', '시작 전날, 당일', '만기 30, 7일 전'];

function CalendarSection() {
  const ref = useScrollFadeIn();
  const fit = useFitScale(810);

  return (
    <section ref={ref} className="flex min-h-screen w-full flex-col justify-center bg-white py-[40px]">
      <div style={{ zoom: fit }}>
      <h2 data-fade="title" className={`${FADE} text-center font-gmarket text-[40px] font-bold leading-[1.35] text-[#454545]`}>
        청년이라 받을 수 있는 금융 혜택,<br /><span className="text-[#03BFA5]">마감 지나고 알면</span> 아깝잖아요
      </h2>
      <p data-fade="item" className={`${FADE} mt-[16px] text-center text-[22px] text-[#8a8f99]`}>
        정부 청년 상품과 금융 지원 정책 일정을 <b className="font-semibold">Fin. 캘린더</b>에 모으고, 놓치기 전에 <b className="font-semibold">이메일</b>로 알려드려요
      </p>
      <div className="mx-auto mt-[48px] flex w-[1424px] items-start gap-[44px]">
        <div data-fade="item" className={FADE}>
          <BrowserFrame
            width={900}
            height={599}
            radius={12.6}
            barHeight={18}
            dotSrc={dotLarge}
            dotSize={6}
            dotTop={5}
            dotLefts={[11.6, 22.4, 33.2]}
            screenTop={17}
            screenHeight={581}
            imgSrc={calendarScreen}
            imgClass="left-0 top-0 h-[156.21%] w-full"
          />
        </div>
        <div data-fade="item" className={`${FADE} flex w-[480px] shrink-0 flex-col gap-[20px]`}>
          <div className="flex flex-col gap-[10px]">
            <p className="text-[14px] font-semibold text-[#02a38d]">Fin. 캘린더</p>
            <p className="text-[24px] font-bold leading-[1.4] text-[#222]">신청할 수 있는 일정만 골라 보여줘요</p>
            <p className="text-[17px] leading-[1.55] text-[#8a8f99]">
              <span className="block">시작 · 마감 · 만기 일정을 달력 한 장에 모았어요.</span>
              <span className="block">내 조건 맞춤을 켜면 내가 신청할 수 없는 일정은 숨겨요.</span>
            </p>
          </div>
          <div className="h-px w-[480px] bg-[#e6e8eb]" />
          <div className="flex flex-col gap-[10px]">
            <p className="text-[14px] font-semibold text-[#02a38d]">이메일 알림</p>
            <p className="text-[24px] font-bold leading-[1.4] text-[#222]">알림은 한 번만 켜두세요</p>
            <p className="text-[17px] leading-[1.55] text-[#8a8f99]">
              <span className="block">챙기는 건 Y-Fin.이 할게요.</span>
              <span className="block">중요한 날 오전 9시에 이메일로 알려드려요.</span>
            </p>
            <div className="flex gap-[8px]">
              {ALERT_TIMING_PILLS.map((text) => (
                <span key={text} className="whitespace-nowrap rounded-full border border-[#03BFA5] px-[14px] py-[6px] text-[14px] font-medium text-[#02a38d]">{text}</span>
              ))}
            </div>
            <div className="flex h-[300px] w-[480px] items-center justify-center gap-[20px] rounded-[12px] bg-[#f2f3f5] py-[16px]">
              <img src={emailDeadline} alt="마감 D-7 알림 메일" className="h-[268px] w-[183px] rounded-[6px] border border-[#e6e8eb] object-cover shadow-[0px_4px_12px_0px_#00000014]" />
              <img src={emailMaturity} alt="만기 D-30 알림 메일" className="h-[268px] w-[175px] rounded-[6px] border border-[#e6e8eb] object-cover shadow-[0px_4px_12px_0px_#00000014]" />
            </div>
          </div>
        </div>
      </div>
          </div>
    </section>
  );
}

const MYPAGE_CARDS = [
  {
    label: '찜해둔 Fin.',
    title: '고민되는 상품은 찜해두고 천천히',
    desc: ['찜한 상품은 나란히 놓고 수익률을 비교해요.', '가입 상품은 만기 수익을 계산하고 다음 추천도 받아요.'],
    img: mypageLiked,
    imgClass: 'left-0 top-0 h-full w-full',
  },
  {
    label: '내 알림',
    title: '켜둔 알림은 한눈에, 끄는 건 한 번에',
    desc: ['설정해둔 알림과 다가오는 발송 일정을 확인하고,', '필요 없는 알림은 바로 끌 수 있어요.'],
    img: mypageAlerts,
    imgClass: 'left-0 top-0 h-[139.92%] w-full',
  },
  {
    label: '개인 정보',
    title: '한 번 입력하면 다음 추천은 더 빨라요',
    desc: ['저장해둔 정보가 다음 추천 시 자동으로 채워져요.', '업데이트된 정보는 마이페이지에서 수정해요.'],
    img: mypageInfo,
    imgClass: 'left-0 top-0 h-[117.12%] w-full',
  },
];

function MyPageSection() {
  const ref = useScrollFadeIn();
  const fit = useFitScale(850);
  const navigate = useNavigate();
  const { accessToken, isInitialized } = useAuth();
  const { goToRecommend, loading } = useGoToRecommend();
  // 이미 로그인한 사람에게는 회원가입 버튼이 의미가 없다. 로그인 여부가 확정되기 전에는 깜빡이지 않게 숨긴다.
  const showSignupButton = isInitialized && !accessToken;

  return (
    <section ref={ref} className="flex min-h-screen w-full flex-col justify-center bg-linear-to-b from-white to-[#EFFFFD] py-[40px]">
      <div style={{ zoom: fit }}>
      <h2 data-fade="title" className={`${FADE} text-center font-gmarket text-[40px] font-bold leading-[1.35] text-[#454545]`}>
        찜한 상품부터 개인 정보까지,<br />내 저축은 <span className="text-[#03BFA5]">마이페이지</span> 한 곳에서 관리해요
      </h2>
      <div className="mx-auto mt-[48px] flex w-[1424px] items-start gap-[52px]">
        {MYPAGE_CARDS.map((card) => (
          <div
            key={card.label}
            data-fade="item"
            className={`${FADE} flex h-[486px] w-[440px] shrink-0 flex-col justify-between overflow-hidden rounded-[24px] border border-[#e6e8eb] bg-white p-[32px] shadow-[0px_4px_20px_0px_#0000000f]`}
          >
            <div className="flex h-[133px] flex-col gap-[12px]">
              <p className="text-[14px] font-semibold text-[#02a38d]">{card.label}</p>
              <p className="w-[376px] text-[24px] font-bold leading-[1.4] text-[#222]">{card.title}</p>
              <p className="w-[376px] text-[16px] leading-[1.55] text-[#8a8f99]">
                {card.desc.map((line) => <span key={line} className="block">{line}</span>)}
              </p>
            </div>
            <SmallFrame imgSrc={card.img} imgClass={card.imgClass} height={295} />
          </div>
        ))}
      </div>
      <div
        data-fade="item"
        className={`${FADE} mx-auto mt-[44px] flex w-[1424px] items-center justify-between rounded-[24px] bg-linear-to-r from-[#d8f7f1] to-[#effffd] py-[32px] pl-[56px] pr-[40px]`}
      >
        <div className="flex flex-col gap-[6px] whitespace-nowrap">
          <p className="font-gmarket text-[30px] font-bold text-[#222]">30초면 충분해요</p>
          <p className="text-[18px] text-[#3d3d3d]">로그인 없이 지금 바로, 나에게 맞는 저축상품을 확인해보세요</p>
        </div>
        <div className="flex items-center gap-[12px]">
          {showSignupButton && (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="whitespace-nowrap rounded-full border-[1.5px] border-[#03BFA5] bg-white px-[28px] py-[17px] text-[18px] font-semibold text-[#02a38d]"
            >
              회원가입하고 실수령액까지 보기
            </button>
          )}
          <button
            type="button"
            onClick={goToRecommend}
            disabled={loading}
            className="flex items-center gap-[10px] whitespace-nowrap rounded-full bg-[#03BFA5] py-[18px] pl-[32px] pr-[28px] text-[20px] font-bold text-white disabled:cursor-wait"
          >
            {loading ? '불러오는 중…' : '내 조건 맞춤 추천 받기'}
            {loading ? <Spinner className="size-[18px]" /> : <img src={arrowCta} alt="" className="h-[12px] w-[14px]" />}
          </button>
        </div>
      </div>
          </div>
    </section>
  );
}
