export default function StepBadge({ step }) {
  return (
    <span className="inline-flex w-fit items-center justify-center rounded-full border-2 border-brand bg-[#F0FFFE] px-4 py-1 text-[18px] font-semibold text-brand font-pretendard mb-5 shadow-sm">
      STEP{step}
    </span>
  );
}
