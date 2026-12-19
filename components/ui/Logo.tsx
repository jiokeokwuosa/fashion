export function ClothMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 72 48"
      className={className}
      fill="none"
    >
      <path
        d="M8 30c6-14 14-18 22-10 4 4 6 12 2 18-6 2-16 0-24-8Z"
        fill="#A8B49A"
      />
      <path
        d="M28 16c8-6 18-4 24 6 4 8 2 16-6 18-10 2-20-4-22-14 0-4 2-8 4-10Z"
        fill="#C19A6B"
      />
      <path d="M58 10c2 4 1 8-2 10-3-3-4-7-2-10 2-1 3-1 4 0Z" fill="#A8B49A" />
      <path d="M56 20c0-6 2-10 2-10" stroke="#2E2E2B" strokeWidth="1.5" />
    </svg>
  );
}

export function Logo({ name = "Laya" }: { name?: string }) {
  return (
    <div className="inline-flex items-center gap-3">
      <ClothMark className="h-10 w-16" />
      <span className="font-display text-2xl text-foreground">{name}</span>
    </div>
  );
}
