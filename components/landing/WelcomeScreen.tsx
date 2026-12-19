"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { BackIconButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { SplashOutfit } from "@/components/landing/SplashOutfit";
import { ClothMark } from "@/components/ui/Logo";
import { SignUpForm } from "@/features/access/SignUpForm";
import type { Campaign } from "@/features/access/schema";

type SendResult = { status: "sent" | "invalid" | "failed" };
type Step = "choices" | "start" | "return";
type Phase = "play" | "leave" | "done";

function subscribeToMotion(onChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function WelcomeScreen({
  sendLink,
  campaign,
}: {
  sendLink: (input: {
    email: string;
    campaign: Campaign | null;
  }) => Promise<SendResult>;
  campaign: Campaign | null;
}) {
  const [phase, setPhase] = useState<Phase>("play");
  const [step, setStep] = useState<Step>("choices");
  const finished = useRef(false);
  const reduce = useSyncExternalStore(
    subscribeToMotion,
    reducedMotion,
    () => false,
  );

  useEffect(() => {
    if (reduce) return;
    const leaveTimer = window.setTimeout(() => {
      if (!finished.current) setPhase("leave");
    }, 1020);
    const doneTimer = window.setTimeout(() => {
      if (!finished.current) setPhase("done");
    }, 1500);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
    };
  }, [reduce]);

  function dismiss() {
    if (finished.current) return;
    finished.current = true;
    setPhase("leave");
    window.setTimeout(() => setPhase("done"), 480);
  }

  const shown: Phase = reduce ? "done" : phase;
  const revealed = shown !== "play";

  return (
    <>
      {step !== "choices" ? (
        <BackIconButton
          onClick={() => setStep("choices")}
          className="fixed top-2.5 left-4 z-40"
        />
      ) : null}
      {shown !== "done" ? (
        <button
          type="button"
          aria-label="Laya"
          onClick={dismiss}
          className={`fixed inset-0 z-50 flex h-dvh w-full cursor-pointer flex-col items-center border-0 bg-sage p-0 text-foreground ${
            shown === "leave" ? "splash-leave pointer-events-none" : ""
          }`}
        >
          <span className="flex flex-1 items-center">
            <SplashOutfit />
          </span>
          <span className="splash-word pb-20 font-display text-5xl text-foreground">
            Laya
          </span>
        </button>
      ) : null}
      <main
        className={`-mt-16 flex h-dvh w-full flex-col overflow-hidden bg-background pt-16 md:h-auto md:min-h-dvh md:overflow-visible md:bg-mist ${
          revealed ? "card-in" : "opacity-0"
        }`}
      >
        <div className="mx-auto flex h-full min-h-0 w-full max-w-[480px] flex-1 flex-col md:h-auto md:max-w-[640px] md:justify-center md:py-6">
          <section className="flex h-full min-h-0 w-full flex-col items-center px-6 pt-4 pb-6 md:h-auto md:min-h-[680px] md:rounded-card md:bg-background md:px-10 md:py-8">
            <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
              <Image
                src="/landing/layers.gif"
                alt=""
                width={320}
                height={320}
                unoptimized
                className="h-40 w-40 motion-reduce:hidden md:h-48 md:w-48"
              />
              <ClothMark className="hidden h-28 w-44 motion-reduce:block" />
              {step === "choices" ? (
                <>
                  <h1 className="font-display text-5xl text-foreground">
                    Laya
                  </h1>
                  <p className="max-w-[22rem] font-body text-lg leading-snug text-foreground">
                    Streamline your outfit decisions, reducing fatigue while
                    maximizing your closet potential.
                  </p>
                </>
              ) : (
                <>
                  <h1 className="font-display text-4xl text-foreground">
                    {step === "return" ? "Welcome back" : "Start layering"}
                  </h1>
                  {step === "return" ? (
                    <p className="max-w-[18rem] font-body text-foreground">
                      {"We'll send a code to the email you used."}
                    </p>
                  ) : null}
                </>
              )}
            </div>
            <div className="grid w-full max-w-sm shrink-0 gap-3 md:max-w-none">
              {step === "choices" ? (
                <>
                  <Button full onClick={() => setStep("start")}>
                    Start layering
                  </Button>
                  <Button
                    full
                    variant="quiet"
                    onClick={() => setStep("return")}
                  >
                    I already have an account
                  </Button>
                </>
              ) : (
                <>
                  <SignUpForm
                    key="email"
                    sendLink={sendLink}
                    campaign={campaign}
                  />
                </>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
