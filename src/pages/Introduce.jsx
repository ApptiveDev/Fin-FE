import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useGoToRecommend from '../hooks/UseGoToRecommend';
import useScrollFadeIn from '../hooks/UseScrollFadeIn';
import heroPhone from '../assets/introduce/hero-phone.png';
import heroCheck from '../assets/introduce/hero-check.svg';
import step1Card from '../assets/introduce/step1-card.png';
import step2Card from '../assets/introduce/step2-card.png';
import step3List from '../assets/introduce/step3-list.png';
import lockGray from '../assets/introduce/lock-gray.svg';
import lockWhite from '../assets/introduce/lock-white.svg';
import scrollHint from '../assets/introduce/scroll-hint.svg';
import calendarScreen from '../assets/introduce/calendar.png';
import emailDeadline from '../assets/introduce/email-deadline.png';
import emailMaturity from '../assets/introduce/email-maturity.png';
import mypageLiked from '../assets/introduce/mypage-liked.png';
import mypageAlerts from '../assets/introduce/mypage-alerts.png';
import mypageInfo from '../assets/introduce/mypage-info.png';
import ctaArrow from '../assets/introduce/cta-arrow.svg';
import ctaChevron from '../assets/introduce/cta-chevron.svg';

// 디자인 기준 가로 폭. 화면이 이보다 좁으면 전체를 비율로 줄여 보여준다.
const DESIGN_WIDTH = 1920;
const MIN_WIDTH = 960;
// 스크롤로 화면이 바뀌는 섹션에서, 한 단계를 넘기는 데 필요한 스크롤 길이(디자인 px).
const STAGE_STEP = 650;
// 마지막 단계가 보인 뒤, 다음 섹션으로 넘어가기 전에 더 머무는 스크롤 길이(디자인 px).
const STAGE_HOLD = 500;
// 화면 위에 고정된 헤더가 가리는 높이(디자인 px). 고정되는 섹션은 이만큼 아래에서 시작한다.
const HEADER_HEIGHT = 72;
// 화면이 아주 낮아도 내용을 이 비율보다 더 줄이지는 않는다(글자가 너무 작아지기 때문).
const MIN_FIT = 0.55;
const FADE = 'opacity-0 translate-y-6 transition-all duration-700 ease-out';
// STEP 섹션의 내용 높이(디자인 px). 다른 섹션 글씨를 STEP과 같은 크기로 보이게 맞추는 기준이다.
const STEP_CONTENT_HEIGHT = 760;

// 내용을 한 화면에 맞추는 축소 비율(디자인 px 기준 높이).
function fitFor(viewHeight, contentHeight) {
  return Math.max(MIN_FIT, Math.min(1, (viewHeight - HEADER_HEIGHT - 24) / contentHeight));
}

// STEP 글씨와 같은 크기로 보이도록, 섹션마다 다른 축소 비율(--ts)을 보정한 글자 크기.
const ts = (px) => ({ fontSize: `calc(${px}px * var(--ts, 1))` });

export default function IntroducePage() {
  const { scale, viewHeight } = useDesignScale();

  return (
    <main className="flex-1">
      <div className="overflow-x-clip" style={{ minWidth: `${MIN_WIDTH}px` }}>
        <div style={{ zoom: scale }}>
          <div className="mx-auto w-[1920px] bg-white">
            <HeroSection viewHeight={viewHeight} />
            <StepSection viewHeight={viewHeight} />
            <StepListSection viewHeight={viewHeight} />
            <CompareSection viewHeight={viewHeight} />
            <CalendarSection viewHeight={viewHeight} />
            <EmailSection viewHeight={viewHeight} />
            <MyPageSection viewHeight={viewHeight} />
            <CtaSection viewHeight={viewHeight} />
          </div>
        </div>
      </div>
    </main>
  );
}

// 창 너비에 맞춘 축소 비율과, 그 비율을 적용한 뒤의 화면 높이(디자인 px)를 돌려준다.
function useDesignScale() {
  const calc = () => {
    const scale = Math.min(1, Math.max(MIN_WIDTH, document.documentElement.clientWidth) / DESIGN_WIDTH);
    return { scale, viewHeight: window.innerHeight / scale };
  };
  const [size, setSize] = useState(calc);

  useEffect(() => {
    const onResize = () => setSize(calc());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return size;
}

// 스크롤 위치에 따라 0 ~ count-1 단계 중 지금 단계를 알려준다. 단계마다 투명한 구간(sentinel)을 두고 화면 가운데를 지나는 구간을 찾는다.
function useScrollStates(count) {
  const [active, setActive] = useState(0);
  const sentinels = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(Number(entry.target.dataset.index));
        });
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    sentinels.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [count]);

  const bindSentinel = (index) => (el) => {
    sentinels.current[index] = el;
  };
  return [active, bindSentinel];
}

// 화면에 고정(sticky)된 채 스크롤 단계에 따라 내용이 바뀌는 섹션 틀. contentHeight는 내용의 디자인 높이.
function ScrollStage({ steps, contentHeight, viewHeight, children }) {
  const [active, bindSentinel] = useScrollStates(steps);
  const fit = fitFor(viewHeight, contentHeight);
  const textScale = fitFor(viewHeight, STEP_CONTENT_HEIGHT) / fit;
  const total = viewHeight + (steps - 1) * STAGE_STEP + STAGE_HOLD;

  return (
    <section className="relative" style={{ height: total }}>
      {Array.from({ length: steps }, (_, i) => (
        <div
          key={i}
          ref={bindSentinel(i)}
          data-index={i}
          className="pointer-events-none absolute left-0 w-full"
          style={{ top: i * STAGE_STEP, height: i === steps - 1 ? total - i * STAGE_STEP : STAGE_STEP }}
        />
      ))}
      <div className="sticky top-0 flex items-center justify-center overflow-hidden" style={{ height: viewHeight, paddingTop: HEADER_HEIGHT }}>
        <div style={{ zoom: fit, "--ts": textScale }}>{children(active)}</div>
      </div>
    </section>
  );
}

// 화면 높이를 꽉 채우는 일반 섹션 틀. 내용이 화면보다 크면 비율을 줄여 한 화면에 들어오게 한다.
function FitSection({ viewHeight, contentHeight, children }) {
  const ref = useScrollFadeIn();
  const fit = fitFor(viewHeight, contentHeight);
  const textScale = fitFor(viewHeight, STEP_CONTENT_HEIGHT) / fit;

  return (
    <section
      ref={ref}
      className="flex items-center justify-center overflow-hidden"
      style={{ minHeight: viewHeight - HEADER_HEIGHT }}
    >
      <div style={{ zoom: fit, "--ts": textScale }}>{children}</div>
    </section>
  );
}

// 같은 자리에 여러 장면을 겹쳐 두고 지금 단계의 것만 보여준다.
function Layer({ show, className = '', children }) {
  return (
    <div
      className={`col-start-1 row-start-1 transition-opacity duration-500 ease-out ${show ? 'opacity-100' : 'pointer-events-none opacity-0'} ${className}`}
    >
      {children}
    </div>
  );
}

// ───────────── 히어로 ─────────────

const HERO_PROOFS = ['336개 저축상품 한 번에 비교', '자격요건 자동 필터링'];

function HeroSection({ viewHeight }) {
  const goToRecommend = useGoToRecommend();

  return (
    <FitSection viewHeight={viewHeight} contentHeight={700}>
      <div className="relative h-[700px] w-[1920px] overflow-hidden">
      <div className="absolute left-[240px] top-[150px] flex w-[754px] flex-col items-start">
        <p data-fade="title" className={`${FADE} whitespace-nowrap text-[26px] font-medium leading-[1.4] text-[#8b95a1]`}>
          아직도 아무 상품이나 가입하세요?
        </p>
        <h1
          data-fade="item"
          className={`${FADE} mt-[18px] whitespace-nowrap font-gmarket text-[70px] font-bold leading-[1.32] tracking-[-0.01em] text-[#191f28]`}
        >
          내 조건에 꼭 맞는<br />저축상품, <span className="text-brand">30초</span>면 찾아요
        </h1>
        <button
          data-fade="item"
          type="button"
          onClick={goToRecommend}
          className={`${FADE} mt-[52px] flex items-center gap-[10px] rounded-[16px] bg-brand py-[22px] pl-[36px] pr-[30px] text-[22px] font-bold leading-[1.2] text-white`}
        >
          내 조건으로 추천받기
          <img src={ctaArrow} alt="" className="size-[22px]" />
        </button>
        <ul data-fade="item" className={`${FADE} mt-[20px] flex gap-[22px]`}>
          {HERO_PROOFS.map((text) => (
            <li key={text} className="flex items-center gap-[7px] whitespace-nowrap text-[16px] font-medium leading-[1.3] text-[#6b7684]">
              <img src={heroCheck} alt="" className="size-[16px]" />
              {text}
            </li>
          ))}
        </ul>
      </div>

      <img
        data-fade="item"
        src={heroPhone}
        alt="추천 결과 화면이 담긴 스마트폰"
        className={`${FADE} absolute left-[984px] top-[-260px] h-[909px] w-[780px] max-w-none [mask-image:linear-gradient(to_bottom,#000_calc(100%-220px),transparent)]`}
      />
      <div className="pointer-events-none absolute bottom-0 left-0 h-[200px] w-full bg-linear-to-b from-white/0 to-white" />
      </div>
    </FitSection>
  );
}

// ───────────── 단 세 단계 (STEP 1 → STEP 2 스크롤 전환) ─────────────

function StepLabel({ badge, name }) {
  return (
    <div className="flex items-center gap-[9.4px]">
      <span
        className="whitespace-nowrap rounded-full border-[1.7px] border-brand bg-[#f0fffe] px-[1em] py-[0.43em] font-semibold text-brand"
        style={ts(16.4)}
      >
        {badge}
      </span>
      <span className="whitespace-nowrap font-medium text-ink" style={ts(17)}>{name}</span>
    </div>
  );
}

function StepText({ badge, name, title, desc }) {
  return (
    <div className="flex w-[399px] flex-col gap-[13.6px]">
      <StepLabel badge={badge} name={name} />
      <p className="w-[441px] text-[28.1px] font-bold leading-[1.4] text-[#222]">
        {title.map((line) => <span key={line} className="block">{line}</span>)}
      </p>
      <p className="w-[441px] text-[18.76px] leading-[1.55] text-ink">
        {desc.map((line) => <span key={line} className="block">{line}</span>)}
      </p>
    </div>
  );
}

const STEP_SLIDES = [
  {
    badge: 'STEP 1',
    name: '키워드 선택',
    title: ['원하는 저축 혜택을', '키워드로 골라요'],
    desc: ['저축 기간을 고르고, 현재 신분 · 핵심 혜택 ·', '은행 우대 조건을 키워드 태그로 선택해요.'],
    img: step1Card,
    imgWidth: 971,
  },
  {
    badge: 'STEP 2',
    name: '자격요건 필터링',
    title: ['자격 요건 필터링으로 가입하지', '못하는 상품은 걸러요'],
    desc: ['나이 · 소득 · 거주 지역 등을 입력하면 자격이', '안 되는 상품은 추천에서 제외해요.'],
    img: step2Card,
    imgWidth: 990,
  },
];

function StepSection({ viewHeight }) {
  return (
    <ScrollStage steps={STEP_SLIDES.length} contentHeight={STEP_CONTENT_HEIGHT} viewHeight={viewHeight}>
      {(active) => (
        <div className="w-[1920px] pb-[24px] pt-[24px]">
          <h2 className="text-center text-[40px] font-bold leading-[1.35] text-ink">
            단 <span className="text-brand">세 단계</span>로 나에게 맞는 저축상품을 바로 확인해요
          </h2>
          <p className="mt-[60px] text-center text-[24px] text-ink">
            <b className="font-semibold">간단한 정보 입력</b> 후 <b className="font-semibold">자격요건 필터링</b>을 거쳐{' '}
            <b className="font-semibold">맞춤 리스트</b>를 제공받아요
          </p>
          <div className="mx-auto mt-[100px] grid w-[1450px]">
            {STEP_SLIDES.map((slide, i) => (
              <Layer key={slide.badge} show={active === i}>
                <div className="flex items-center gap-[80px]">
                  <div className="h-[520px] w-[971px] shrink-0">
                    <img src={slide.img} alt="" className="block h-[520px] max-w-none" style={{ width: slide.imgWidth }} />
                  </div>
                  <StepText {...slide} />
                </div>
              </Layer>
            ))}
          </div>
        </div>
      )}
    </ScrollStage>
  );
}

// STEP 3 은 전환 없이 한 번 나타난다.
function StepListSection({ viewHeight }) {
  return (
    <FitSection viewHeight={viewHeight} contentHeight={800}>
      <div data-fade="item" className={`${FADE} mx-auto flex w-[1450px] items-center gap-[80px]`}>
        <StepText
          badge="STEP 3"
          name="맞춤 리스트"
          title={['맞춤 리스트로 한눈에 비교해요']}
          desc={['내 저축 목적에 맞는 상품만 모아', '원하는 기준으로 정렬하여 보여드려요.']}
        />
        <img src={step3List} alt="" className="block h-[774px] w-[971px] shrink-0" />
      </div>
    </FitSection>
  );
}

// ───────────── 비교하는 기준 (로그인 없이 → 로그인 후 스크롤 전환) ─────────────

const TAG_TONES = {
  gray: 'bg-[#f2f3f5] text-[#333]',
  blue: 'bg-[#e2f3fd] text-[#1664c0]',
  teal: 'bg-[#e0fdf9] text-[#333]',
};

const COMPARE_ROWS = [
  {
    title: '단기 예치',
    period: '1개월 · 3개월',
    desc: ['잠깐 둘 돈은', '이자부터 챙겨요'],
    before: {
      eyebrow: '파킹통장',
      title: '최고금리순',
      desc: ['최고금리와 적용 한도를 함께 보여줘요.', '얼마까지 높은 이자를 받는지 바로 알 수 있어요.'],
      items: [
        { tags: [['최고이율 중심', 'gray'], ['마케팅 동의 OK', 'blue']], name: '매일이자 Wa파킹통장', meta: '광주은행 · 기간 자유', value: '연 5.1%', caption: '한도 30만원' },
        { tags: [['최고이율 중심', 'gray'], ['급여이체 우대', 'blue']], name: '스마트박스 통장', meta: 'SC제일은행 · 기간 자유', value: '연 5.0%', caption: '잔액의 50%까지' },
      ],
    },
    after: {
      eyebrow: '단기 예적금',
      title: '세후 실수령액순',
      desc: ['이자소득세 15.4%를 떼고,', '만기에 실제로 받는 금액 순으로 보여드려요.'],
      items: [
        { tags: [['최고이율 중심', 'gray'], ['마케팅 동의 OK', 'blue']], name: '헤이(hey) 정기예금', meta: 'Sh은행 · 3개월 만기', value: '302.3만원', caption: '연 3.4%' },
        { tags: [['우대조건 간편', 'gray'], ['자동이체 우대', 'blue']], name: 'KB 특★한 적금', meta: 'KB국민은행 · 1·3개월 만기', value: '302.2만원', caption: '연 4.4%' },
      ],
    },
  },
  {
    title: '목돈 만들기',
    period: '6개월 · 1년 · 2년 · 3년',
    desc: ['오래 모을 돈은', '나와 맞는지부터 봐요'],
    before: {
      eyebrow: '예적금',
      title: '적합도순',
      desc: ['고른 키워드와 우대 조건을 얼마나 충족하는지', '점수로 매겨 나와 잘 맞는 상품부터 보여드려요.'],
      items: [
        { tags: [['비과세', 'gray'], ['정부기여금', 'teal']], name: '청년 미래 적금', meta: '정부 지원 · 3년 만기', value: '92%', caption: '적합도' },
        { tags: [['급여이체 우대', 'blue']], name: '급여하나 월복리 적금', meta: '하나은행 · 1~3년 만기', value: '88%', caption: '적합도' },
      ],
    },
    after: {
      eyebrow: '예적금',
      title: '세후 실수령액순',
      desc: ['가입 자격이 안 되는 상품은 빼고,', '만기에 실제로 받는 금액 순으로 보여드려요.'],
      items: [
        { tags: [['비과세', 'gray'], ['정부기여금', 'teal']], name: '청년 내일 저축 계좌', meta: '정부 지원 · 3년 만기', value: '1,080만원', caption: '연 33.3%' },
        { tags: [['우대조건 간편', 'gray'], ['마케팅 동의 OK', 'blue']], name: 'NH1934 월복리 적금', meta: 'NH농협은행 · 2년 만기', value: '748만원', caption: '세후 · 연 4.35%' },
      ],
    },
  },
];

function LoginSwitch({ loggedIn }) {
  const on = 'bg-[#222] text-white';
  const off = 'text-[#999]';
  return (
    <div className="flex w-fit items-start gap-[4px] rounded-full bg-[#f2f3f5] p-[4px]">
      <span className={`flex items-center rounded-full px-[12px] py-[6px] text-[13px] font-semibold leading-[1.45] ${loggedIn ? off : on}`}>
        로그인 없이
      </span>
      <span className={`flex items-center gap-[4px] rounded-full px-[12px] py-[6px] text-[13px] font-semibold leading-[1.45] ${loggedIn ? on : off}`}>
        <img src={loggedIn ? lockWhite : lockGray} alt="" className="size-[12.8px]" />
        로그인 후
      </span>
    </div>
  );
}

function CompareItem({ item, rank }) {
  const first = rank === 1;
  return (
    <div className={`flex items-center gap-[18px] py-[20px] ${first ? 'border-b border-[#e9ecec]' : ''}`}>
      <span className={`text-[20px] font-bold leading-[1.45] ${first ? 'text-[#222]' : 'text-[#a0a0a0]'}`}>{rank}</span>
      <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
        <div className="flex gap-[5px]">
          {item.tags.map(([text, tone]) => (
            <span key={text} className={`whitespace-nowrap rounded-[5px] px-[8px] py-[3px] text-[13px] font-semibold leading-[1.45] ${TAG_TONES[tone]}`}>
              {text}
            </span>
          ))}
        </div>
        <p className="whitespace-nowrap text-[20px] font-semibold leading-[1.45] text-[#222]">{item.name}</p>
        <p className="whitespace-nowrap text-[14px] leading-[1.45] text-[#888]">{item.meta}</p>
      </div>
      <div className="flex flex-col items-end gap-[2px] whitespace-nowrap text-right">
        {first && <span className="rounded-full bg-[#e6faf7] px-[7px] py-[2px] text-[11px] font-bold leading-[1.45] text-brand-dark">정렬 기준</span>}
        <p className="text-[30px] font-bold leading-[1.45] text-brand">{item.value}</p>
        <p className="text-[14px] font-medium leading-[1.45] text-[#555]">{item.caption}</p>
      </div>
    </div>
  );
}

function CompareCard({ scene, loggedIn }) {
  return (
    <div
      className={`flex h-[358px] w-[1202px] items-center gap-[56px] border-[1.5px] border-[#e5e5e5] bg-white px-[48px] py-[44px] ${loggedIn ? 'rounded-[24px]' : 'rounded-[20px]'}`}
    >
      <div className="flex w-[420px] shrink-0 flex-col gap-[24px]">
        <LoginSwitch loggedIn={loggedIn} />
        <div className="flex flex-col gap-[4px] whitespace-nowrap leading-[1.45]">
          <p className="text-[18px] font-semibold text-[#888]">{scene.eyebrow}</p>
          <p className="text-[40px] font-bold text-[#222]">{scene.title}</p>
        </div>
        <p className="whitespace-nowrap text-[18px] leading-[1.45] text-[#666]">
          {scene.desc.map((line) => <span key={line} className="block">{line}</span>)}
        </p>
      </div>
      <div className="min-w-0 flex-1 rounded-[18px] bg-[#f7f9f9] px-[28px] py-[6px]">
        {scene.items.map((item, i) => <CompareItem key={item.name} item={item} rank={i + 1} />)}
      </div>
    </div>
  );
}

function CompareSection({ viewHeight }) {
  return (
    <ScrollStage steps={2} contentHeight={1050} viewHeight={viewHeight}>
      {(active) => (
        <div className="w-[1920px] pb-[32px] pt-[32px]">
          <h2 className="text-center text-[40px] font-bold leading-[1.35] text-ink">
            잠깐 둘 돈과 오래 모을 돈,<br /><span className="text-brand">비교하는 기준</span>부터 달라요
          </h2>
          <div className="mx-auto mt-[56px] flex w-[1560px] flex-col gap-[48px]">
            {COMPARE_ROWS.map((row) => (
              <div key={row.title} className="flex items-start gap-[18px]">
                <div className="mt-[44px] flex w-[320px] shrink-0 flex-col gap-[8px] pt-[39px]">
                  <p className="whitespace-nowrap font-bold text-[#222]" style={ts(28.1)}>{row.title}</p>
                  <p className="whitespace-nowrap font-semibold text-brand" style={ts(18.76)}>{row.period}</p>
                  <p className="text-[26px] leading-[1.5] text-muted">
                    {row.desc.map((line) => <span key={line} className="block">{line}</span>)}
                  </p>
                </div>
                <div className="mt-0 grid">
                  <Layer show={active === 0}><CompareCard scene={row.before} loggedIn={false} /></Layer>
                  <Layer show={active === 1}><CompareCard scene={row.after} loggedIn /></Layer>
                </div>
              </div>
            ))}
          </div>
          <div
            className={`mt-[28px] flex items-center justify-center gap-[8px] transition-opacity duration-500 ${active === 1 ? 'opacity-100' : 'opacity-0'}`}
          >
            <img src={scrollHint} alt="" className="h-[28px] w-[20px]" />
            <p className="whitespace-nowrap text-[18px] font-medium leading-[1.45] text-[#999]">로그인하면 이렇게 더 정확해져요</p>
          </div>
        </div>
      )}
    </ScrollStage>
  );
}

// ───────────── 캘린더 · 이메일 알림 ─────────────

const ALERT_TIMING_PILLS = ['마감 7, 3, 1일 전', '시작 전날, 당일', '만기 30, 7일 전'];

function CalendarSection({ viewHeight }) {
  return (
    <FitSection viewHeight={viewHeight} contentHeight={1100}>
      <div className="relative h-[1100px] w-[1920px]">
      <div className="absolute left-0 top-[80px] w-full text-center text-ink">
        <h2 data-fade="title" className={`${FADE} text-[40px] font-bold leading-[1.35]`}>
          청년이라 받을 수 있는 금융 혜택,<br /><span className="text-brand">마감 지나고 알면</span> 아깝잖아요
        </h2>
        <p data-fade="item" className={`${FADE} mt-[80px] text-[24px]`}>
          정부 청년 상품과 금융 지원 정책 일정을 <b className="font-semibold">Fin. 캘린더</b>에 모으고, 놓치기 전에{' '}
          <b className="font-semibold">이메일</b>로 알려드려요
        </p>
      </div>

      <div data-fade="item" className={`${FADE} absolute left-[100px] top-[415px] flex w-[1720px] items-center gap-[60px]`}>
        <img src={calendarScreen} alt="Fin. 캘린더 화면" className="block h-[599px] w-[900px] shrink-0" />
        <div className="flex w-[760px] flex-col gap-[14px] py-[41px]">
          <StepLabel badge="Fin. 캘린더" name="신청 일정 모아보기" />
          <p className="w-[760px] font-bold leading-[1.4] text-[#222]" style={ts(28.1)}>신청할 수 있는 일정만 골라 보여줘요</p>
          <p className="w-[760px] leading-[1.55] text-ink" style={ts(18.76)}>
            <span className="block">시작 · 마감 · 만기 일정을 달력 한 장에 모았어요.</span>
            <span className="block">내 조건 맞춤을 켜면 내가 신청할 수 없는 일정은 숨겨요.</span>
          </p>
        </div>
      </div>
      </div>
    </FitSection>
  );
}

// 이메일 알림 예시 (캘린더 섹션 바로 아래 화면)
function EmailSection({ viewHeight }) {
  return (
    <FitSection viewHeight={viewHeight} contentHeight={560}>
      <div className="relative h-[502px] w-[1920px]">
      <img data-fade="item" src={emailDeadline} alt="마감 D-7 알림 메일" className={`${FADE} absolute left-[253px] top-0 h-[442px] w-[427px]`} />
      <img data-fade="item" src={emailMaturity} alt="만기 D-30 알림 메일" className={`${FADE} absolute left-[721px] top-0 h-[502px] w-[427px]`} />
      <div data-fade="item" className={`${FADE} absolute left-[1196px] top-[79px] flex w-[680px] flex-col gap-[13.6px]`}>
        <StepLabel badge="이메일 알림" name="마감 · 만기 알림" />
        <p className="font-bold leading-[1.4] text-[#222]" style={ts(28.1)}>알림은 한 번만 켜두세요</p>
        <p className="leading-[1.55] text-ink" style={ts(18.76)}>
          <span className="block">챙기는 건 Y-Fin.이 할게요.</span>
          <span className="block">중요한 날 오전 9시에 이메일로 알려드려요.</span>
        </p>
        <div className="flex flex-wrap gap-[8px]">
          {ALERT_TIMING_PILLS.map((text) => (
            <span key={text} className="whitespace-nowrap rounded-full bg-[#f2f3f5] px-[1em] py-[0.43em] font-medium text-[#333]" style={ts(14)}>{text}</span>
          ))}
        </div>
      </div>
      </div>
    </FitSection>
  );
}

// ───────────── 마이페이지 (찜 → 내 알림 → 개인 정보 스크롤 전환) ─────────────

const MYPAGE_SLIDES = [
  {
    label: '찜해둔 Fin.',
    title: '고민되는 상품은 찜해두고 천천히',
    desc: ['찜한 상품은 나란히 놓고 수익률을 비교해요.', '가입 상품은 만기 수익을 계산하고 다음 추천도 받아요.'],
    img: mypageLiked,
    top: 52,
  },
  {
    label: '내 알림',
    title: '켜둔 알림은 한눈에, 끄는 건 한 번에',
    desc: ['설정해둔 알림과 다가오는 발송 일정을 확인하고,', '필요 없는 알림은 바로 끌 수 있어요.'],
    img: mypageAlerts,
    top: 248,
  },
  {
    label: '개인 정보',
    title: '한 번 입력하면 다음 추천은 더 빨라요',
    desc: ['저장해둔 정보가 다음 추천 시 자동으로 채워져요.', '업데이트된 정보는 마이페이지에서 수정해요.'],
    img: mypageInfo,
    top: 444,
  },
];

function MyPageSection({ viewHeight }) {
  return (
    <ScrollStage steps={MYPAGE_SLIDES.length} contentHeight={1014} viewHeight={viewHeight}>
      {(active) => (
        <div className="w-[1920px] pb-[80px] pt-[80px]">
          <h2 className="text-center text-[40px] font-bold leading-[1.35] text-ink">
            찜한 상품부터 개인 정보까지,<br />내 저축은 <span className="text-brand">마이페이지</span> 한 곳에서 관리해요
          </h2>
          <div className="relative ml-[311px] mt-[99px] h-[647px] w-[1335px]">
            <div className="grid h-[647px] w-[879px]">
              {MYPAGE_SLIDES.map((slide, i) => (
                <Layer key={slide.label} show={active === i}>
                  <img src={slide.img} alt="" className="block w-[879px]" />
                </Layer>
              ))}
            </div>
            {MYPAGE_SLIDES.map((slide, i) => (
              <div
                key={slide.label}
                className={`absolute left-[959px] flex w-[560px] flex-col gap-[12px] transition-opacity duration-500 ease-out ${active === i ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
                style={{ top: slide.top }}
              >
                <p className="font-semibold text-brand" style={ts(16.4)}>{slide.label}</p>
                <p className="font-bold leading-[1.4] text-[#222]" style={ts(28.1)}>{slide.title}</p>
                <p className="leading-[1.55] text-ink" style={ts(18.76)}>
                  {slide.desc.map((line) => <span key={line} className="block">{line}</span>)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </ScrollStage>
  );
}

// ───────────── 마지막 CTA ─────────────

function CtaSection({ viewHeight }) {
  const navigate = useNavigate();
  const { accessToken, isInitialized } = useAuth();
  const goToRecommend = useGoToRecommend();
  // 이미 로그인한 사람에게는 회원가입 링크가 의미가 없다. 로그인 여부가 확정되기 전에는 깜빡이지 않게 숨긴다.
  const showSignupLink = isInitialized && !accessToken;

  return (
    <FitSection viewHeight={viewHeight} contentHeight={320}>
      <div className="flex w-[1920px] flex-col items-center">
      <h2 data-fade="title" className={`${FADE} text-[64px] font-bold leading-[1.3] text-[#191f28]`}>
        <span className="text-brand">30초</span>면 충분해요
      </h2>
      <p data-fade="item" className={`${FADE} mt-[16px] text-[22px] font-medium leading-[1.4] text-[#6b7684]`}>
        로그인 없이 지금 바로, 나에게 맞는 저축상품을 확인해보세요
      </p>
      <button
        data-fade="item"
        type="button"
        onClick={goToRecommend}
        className={`${FADE} mt-[48px] flex items-center gap-[10px] rounded-[16px] bg-brand py-[22px] pl-[36px] pr-[30px] text-[22px] font-bold leading-[1.2] text-white`}
      >
        내 조건으로 추천받기
        <img src={ctaArrow} alt="" className="size-[22px]" />
      </button>
      {showSignupLink && (
        <button
          data-fade="item"
          type="button"
          onClick={() => navigate('/login')}
          className={`${FADE} mt-[22px] flex items-center gap-[4px] text-[18px] font-semibold text-[#4e5968]`}
        >
          회원가입하고 실수령액까지 보기
          <img src={ctaChevron} alt="" className="size-[16px]" />
        </button>
      )}
      </div>
    </FitSection>
  );
}
