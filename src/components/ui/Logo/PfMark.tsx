/** The Pro Football mark: a pitch seen from above with "PF" on the halfway line. Takes the text colour around it. */
const PfMark = ({ size = 40, className }: { size?: number; className?: string }) => (
  <svg className={className} style={{ flexShrink: 0 }} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="5">
      <rect x="4" y="4" width="92" height="92" rx="25" />
      <path d="M50 4V32M50 68V96" />
    </g>
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M29 38h11.5a8.25 8.25 0 0 1 0 16.5H36V62h-7zM36 43.8h4a2.5 2.5 0 0 1 0 5h-4zM52 38h18.5v6H59v4h10v6H59v8h-7z"
    />
  </svg>
);
export default PfMark;
