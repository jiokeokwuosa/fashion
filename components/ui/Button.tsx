import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "quiet";
  size?: "default" | "compact";
  full?: boolean;
};

export function Button({
  variant = "primary",
  size = "default",
  full = false,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  const compact = size === "compact";
  return (
    <button
      type={type}
      className={cn(
        "cursor-pointer rounded-round border border-foreground font-body font-medium tracking-wide text-foreground uppercase transition-[transform,box-shadow,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none motion-reduce:transition-none motion-reduce:active:translate-y-0",
        compact ? "px-3 py-1.5 text-xs" : "px-4",
        full ? "w-full py-4 text-base" : compact ? null : "py-2.5",
        variant === "primary" &&
          (compact
            ? "bg-sage shadow-[0_3px_0_0_var(--color-sage-lip)] enabled:hover:-translate-y-0.5 enabled:hover:bg-[#b7c3ab] enabled:hover:shadow-[0_4px_0_0_var(--color-sage-lip)] active:translate-y-0.5 active:bg-sage active:shadow-[0_1px_0_0_var(--color-sage-lip)]"
            : "bg-sage shadow-[0_5px_0_0_var(--color-sage-lip)] enabled:hover:-translate-y-0.5 enabled:hover:bg-[#b7c3ab] enabled:hover:shadow-[0_7px_0_0_var(--color-sage-lip)] active:translate-y-1 active:bg-sage active:shadow-[0_2px_0_0_var(--color-sage-lip)]"),
        variant === "quiet" &&
          (compact
            ? "bg-surface shadow-[0_3px_0_0_var(--color-surface-lip)] enabled:hover:-translate-y-0.5 enabled:hover:bg-[#efe6d8] enabled:hover:shadow-[0_4px_0_0_var(--color-surface-lip)] active:translate-y-0.5 active:bg-surface active:shadow-[0_1px_0_0_var(--color-surface-lip)]"
            : "bg-surface shadow-[0_5px_0_0_var(--color-surface-lip)] enabled:hover:-translate-y-0.5 enabled:hover:bg-[#efe6d8] enabled:hover:shadow-[0_7px_0_0_var(--color-surface-lip)] active:translate-y-1 active:bg-surface active:shadow-[0_2px_0_0_var(--color-surface-lip)]"),
        className,
      )}
      {...props}
    />
  );
}
