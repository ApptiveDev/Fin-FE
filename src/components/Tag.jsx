export default function Tag({ label, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`h-[46px] rounded-full border-2 px-[18px] text-[20px] font-medium transition-all cursor-pointer ${
        selected
          ? "bg-brand text-white border-brand"
          : "bg-white text-ink border-[#E0DFDF] hover:border-brand"
      }`}
    >
      #{label}
    </button>
  );
}
