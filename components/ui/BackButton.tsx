"use client";

import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/cn";

export function BackIconButton({
  onClick,
  className,
}: {
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label="Back"
      onClick={onClick}
      className={cn(
        "grid size-11 cursor-pointer place-items-center rounded-round border border-foreground bg-sage text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
        className,
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        className="size-6"
        fill="none"
      >
        <path
          d="M19 7c-1 3-4 6-8 9 4 3 7 6 8 9"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 16h10"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d="M22 8c1.2 1.4.6 3-1 3.4 1.2-.2 2.4-1.4 1-3.4Z"
          fill="#C19A6B"
        />
      </svg>
    </button>
  );
}

export function BackButton() {
  const pathname = usePathname();
  const router = useRouter();
  if (pathname === "/" || pathname === "/auth/code") {
    return null;
  }

  return (
    <BackIconButton
      onClick={() => router.back()}
      className="absolute top-1/2 left-4 -translate-y-1/2"
    />
  );
}
