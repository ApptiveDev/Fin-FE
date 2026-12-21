// 모달 뒤의 어두운 덮개. 화면 전체를 덮고 모달을 가운데(또는 위쪽)에 놓는다.
// 겹침 순서(z-*), 안쪽 여백, 바깥 클릭으로 닫기 같은 모달마다 다른 값은 className과 나머지 props로 넘긴다.
//   tone:  "dim"(기본, 검정 40%) | "gray"(회색 53%)
//   align: "center"(기본) | "start"
const TONES = {
  dim: 'bg-black/40',
  gray: 'bg-[#989898]/53',
}
const ALIGNS = {
  center: 'items-center',
  start: 'items-start',
}

export default function ModalOverlay({ tone = 'dim', align = 'center', className = '', children, ...rest }) {
  return (
    <div className={`fixed inset-0 flex justify-center ${ALIGNS[align]} ${TONES[tone]} ${className}`.trim()} {...rest}>
      {children}
    </div>
  )
}
