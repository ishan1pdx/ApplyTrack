// ApplyTrack logo: a rounded square with a check mark, plus the name.
export function BrandMark({ size = 30 }) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="9" fill="#2f7f82" />
      <path
        d="M9 16.5l4.5 4.5L23 11.5"
        fill="none"
        stroke="#fff"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Brand({ size }) {
  return (
    <>
      <BrandMark size={size} />
      <span>ApplyTrack</span>
    </>
  );
}
