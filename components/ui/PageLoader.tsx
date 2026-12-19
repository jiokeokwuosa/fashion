export function PageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="grid min-h-56 w-full place-items-center"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 48 48"
        className="size-16 animate-spin motion-reduce:animate-none"
      >
        <circle
          cx="24"
          cy="24"
          r="18"
          fill="#a8b49a"
          stroke="#e6dccb"
          strokeWidth="4"
        />
        <circle
          cx="24"
          cy="24"
          r="18"
          fill="none"
          stroke="#c19a6b"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="28 86"
        />
      </svg>
    </div>
  );
}
