import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
};

export function TextField({ id, label, className, ...props }: TextFieldProps) {
  return (
    <label htmlFor={id} className="grid gap-1 font-body text-foreground">
      <span>{label}</span>
      <input
        {...props}
        id={id}
        className={cn(
          "rounded-card border border-foreground bg-background px-3 py-2 text-foreground placeholder:text-foreground/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
          className,
        )}
      />
    </label>
  );
}
