"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const stars = [
  { top: "8%", left: "14%", color: "#A8B49A", size: 16, rotate: 12 },
  { top: "16%", left: "78%", color: "#C19A6B", size: 12, rotate: -18 },
  { top: "30%", left: "8%", color: "#C19A6B", size: 9, rotate: 28 },
  { top: "24%", left: "90%", color: "#A8B49A", size: 14, rotate: 8 },
  { top: "72%", left: "12%", color: "#A8B49A", size: 11, rotate: -12 },
  { top: "80%", left: "84%", color: "#C19A6B", size: 15, rotate: 20 },
  { top: "88%", left: "28%", color: "#C19A6B", size: 8, rotate: -6 },
  { top: "68%", left: "92%", color: "#A8B49A", size: 10, rotate: 16 },
];

export function Notice({
  tone,
  title,
  message,
  onClose,
  actionLabel = "Try again",
  children,
}: {
  tone: "success" | "failure";
  title: string;
  message: string;
  onClose?: () => void;
  actionLabel?: string;
  children?: ReactNode;
}) {
  const titleId = useId();
  const messageId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function focusable() {
      return [
        ...dialog!.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input, [tabindex]:not([tabindex="-1"])',
        ),
      ];
    }

    const items = focusable();
    const actions = items.filter((item) => item.dataset.noticeClose !== "true");
    (actions[actions.length - 1] ?? dialog).focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeRef.current?.();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  const success = tone === "success";

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center p-6">
      <div
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={() => onClose?.()}
      />
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        {stars.map((star) => (
          <svg
            key={`${star.top}-${star.left}`}
            viewBox="0 0 16 16"
            className="absolute"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              transform: `rotate(${star.rotate}deg)`,
            }}
            fill={star.color}
          >
            <path d="M8 0.4 9.5 6.1 15.6 8 9.5 9.9 8 15.6 6.5 9.9 0.4 8 6.5 6.1Z" />
          </svg>
        ))}
      </div>
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        tabIndex={-1}
        data-tone={tone}
        className="card-in relative w-full max-w-[22rem] rounded-[1.75rem] border border-foreground bg-background px-6 pt-16 pb-6 text-center shadow-[0_18px_40px_rgba(46,46,43,0.16)] outline-none"
      >
        <div
          aria-hidden="true"
          className={cn(
            "absolute top-0 left-1/2 size-36 -translate-x-1/2 -translate-y-1/2 rounded-full",
            success ? "bg-mist" : "bg-surface",
          )}
        />
        <div
          aria-hidden="true"
          className={cn(
            "absolute top-0 left-1/2 grid size-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-background text-foreground",
            success
              ? "bg-sage shadow-[0_6px_0_0_var(--color-sage-lip)]"
              : "bg-camel shadow-[0_6px_0_0_var(--color-camel-lip)]",
          )}
        >
          {success ? <CheckMark /> : <AttentionMark />}
        </div>
        {onClose ? (
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            data-notice-close="true"
            className="absolute top-4 right-4 grid size-9 place-items-center rounded-full border border-foreground bg-background text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <svg
              viewBox="0 0 16 16"
              className="size-3.5"
              aria-hidden="true"
              fill="none"
            >
              <path
                d="M3 3 13 13M13 3 3 13"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>
        ) : null}
        <h2
          id={titleId}
          className="relative font-display text-3xl text-foreground"
        >
          {title}
        </h2>
        <p
          id={messageId}
          role="alert"
          className="relative mt-3 font-body text-foreground"
        >
          {message}
        </p>
        <div className="relative mt-6 grid gap-3">
          {children ??
            (onClose ? (
              <Button full onClick={onClose}>
                {actionLabel}
              </Button>
            ) : null)}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function CheckMark() {
  return (
    <svg viewBox="0 0 64 64" className="size-12" fill="none" aria-hidden="true">
      <path
        d="M16 33.5 27 44.5 48 21"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AttentionMark() {
  return (
    <svg viewBox="0 0 64 64" className="size-12" fill="none" aria-hidden="true">
      <path
        d="M32 16v22"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="48" r="3.2" fill="currentColor" />
    </svg>
  );
}
