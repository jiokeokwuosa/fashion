"use client";

import { useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { TextField } from "@/components/ui/TextField";
import { cn } from "@/lib/cn";
import { dressStyleSchema, fabricSchema, type ProfileInput } from "./schema";

const styles = [
  ["menswear", "Men's Wear"],
  ["womenswear", "Women's Wear"],
  ["both", "Both"],
] as const;

const fabrics = [
  ["wool", "Wool"],
  ["polyester", "Polyester"],
  ["synthetics", "Synthetics"],
  ["silk", "Silk"],
] as const;

export function ProfileForm({
  save,
  initialStyle = null,
}: {
  save: (input: ProfileInput) => Promise<{ ok: false } | void>;
  initialStyle?: ProfileInput["dressStyle"] | null;
}) {
  const [dressStyle, setDressStyle] = useState<
    ProfileInput["dressStyle"] | null
  >(initialStyle ?? "both");
  const [fabricsToAvoid, setFabrics] = useState<ProfileInput["fabricsToAvoid"]>(
    [],
  );
  const [otherText, setOtherText] = useState("");
  const [none, setNone] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function toggleFabric(fabric: ProfileInput["fabricsToAvoid"][number]) {
    setFabrics((current) => {
      const next = current.includes(fabric)
        ? current.filter((item) => item !== fabric)
        : [...current, fabric];
      setNone(next.length === 0 && otherText.trim() === "");
      return next;
    });
  }

  function chooseNone() {
    setNone(true);
    setFabrics([]);
    setOtherText("");
  }

  async function continueProfile() {
    const parsed = dressStyleSchema.safeParse(dressStyle);
    if (!parsed.success) {
      return;
    }
    setPending(true);
    setError(null);
    const result = await save({
      dressStyle: parsed.data,
      fabricsToAvoid: fabricsToAvoid.filter(
        (fabric) => fabricSchema.safeParse(fabric).success,
      ),
      otherText: otherText.trim() ? otherText.trim() : null,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    });
    setPending(false);
    if (result && result.ok === false) {
      setError("Couldn't save. Try again.");
    }
  }

  return (
    <section className="flex w-full flex-col gap-8 md:min-h-full md:flex-1">
      <fieldset className="grid gap-3">
        <legend className="mb-1 font-display text-2xl text-foreground">
          Dress style
        </legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {styles.map(([value, label]) => (
            <Choice
              key={value}
              type="radio"
              name="dressStyle"
              value={value}
              checked={dressStyle === value}
              onChange={() => setDressStyle(value)}
            >
              {label}
            </Choice>
          ))}
        </div>
      </fieldset>
      <fieldset className="grid gap-3">
        <legend className="mb-1 font-display text-2xl text-foreground">
          Fabrics to avoid
        </legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {fabrics.map(([value, label]) => (
            <Choice
              key={value}
              type="checkbox"
              name="fabric"
              value={value}
              checked={fabricsToAvoid.includes(value)}
              onChange={() => toggleFabric(value)}
            >
              {label}
            </Choice>
          ))}
          <Choice type="checkbox" checked={none} onChange={chooseNone}>
            None
          </Choice>
        </div>
        <TextField
          id="other-fabric"
          label="Other fabric"
          value={otherText}
          onChange={(event) => {
            const value = event.target.value;
            setOtherText(value);
            if (value.trim()) {
              setNone(false);
            } else if (fabricsToAvoid.length === 0) {
              setNone(true);
            }
          }}
        />
      </fieldset>
      {error ? (
        <Notice
          tone="failure"
          title="Not saved"
          message={error}
          onClose={() => setError(null)}
        />
      ) : null}
      <Button
        full
        className="md:mt-auto"
        disabled={dressStyle === null || pending}
        onClick={continueProfile}
      >
        Continue
      </Button>
    </section>
  );
}

function Choice({
  checked,
  children,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { children: ReactNode }) {
  return (
    <label
      className={cn(
        "relative flex min-h-14 cursor-pointer items-center justify-center rounded-card border border-foreground px-3 py-3 text-center font-body font-medium tracking-wide text-foreground uppercase transition-[transform,box-shadow,background-color] duration-150 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-foreground hover:-translate-y-0.5 active:translate-y-1 motion-reduce:transition-none motion-reduce:active:translate-y-0",
        checked
          ? "bg-sage shadow-[0_5px_0_0_var(--color-sage-lip)] hover:bg-[#b7c3ab] hover:shadow-[0_7px_0_0_var(--color-sage-lip)] active:bg-sage active:shadow-[0_2px_0_0_var(--color-sage-lip)]"
          : "bg-surface shadow-[0_5px_0_0_var(--color-surface-lip)] hover:bg-[#efe6d8] hover:shadow-[0_7px_0_0_var(--color-surface-lip)] active:bg-surface active:shadow-[0_2px_0_0_var(--color-surface-lip)]",
        className,
      )}
    >
      <input
        checked={checked}
        className="absolute inset-0 cursor-pointer opacity-0"
        {...props}
      />
      <span>{children}</span>
    </label>
  );
}
