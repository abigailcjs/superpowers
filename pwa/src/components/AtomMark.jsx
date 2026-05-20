export default function AtomMark({ size = 36, color = 'currentColor' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <ellipse cx="32" cy="32" rx="22" ry="9" transform="rotate(30 32 32)" />
      <ellipse cx="32" cy="32" rx="22" ry="9" transform="rotate(-30 32 32)" />
      <circle cx="32" cy="32" r="4" fill={color} stroke="none" />
    </svg>
  );
}
