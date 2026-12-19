export function LooksPreparing() {
  return (
    <div
      role="status"
      aria-label="Preparing looks"
      className="mx-auto grid w-full max-w-md gap-5 md:max-w-2xl"
    >
      <article className="rounded-card border border-foreground bg-surface p-4 shadow-[0_5px_0_0_var(--color-surface-lip)]">
        <div className="flex items-center justify-between gap-2">
          <div className="look-shimmer h-6 w-28 rounded-round" />
          <div className="look-shimmer h-6 w-24 rounded-round" />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="look-shimmer aspect-[4/5] rounded-[1rem]" />
          <div className="look-shimmer aspect-[4/5] rounded-[1rem]" />
          <div className="look-shimmer aspect-[4/5] rounded-[1rem]" />
          <div className="look-shimmer aspect-[4/5] rounded-[1rem]" />
        </div>
        <div className="look-shimmer mt-4 h-3 w-4/5 rounded-round" />
        <div className="look-shimmer mt-2 h-3 w-3/5 rounded-round" />
      </article>
      <div className="grid place-items-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          className="size-14 animate-spin motion-reduce:animate-none"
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
    </div>
  );
}
