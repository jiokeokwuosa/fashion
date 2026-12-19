import { CodeGate } from "@/features/access/CodeGate";
import { confirmEmailCode, sendMagicLink } from "@/features/access/server";
import { FIXTURE_EMAIL_CODE } from "@/features/access/schema";
import { getEnv } from "@/lib/env";

export const metadata = { title: "Laya" };

export default function CodePage() {
  return (
    <main className="-mt-16 flex min-h-dvh w-full flex-col bg-background pt-16 md:bg-mist">
      <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center md:max-w-[640px] md:py-6">
        <section className="flex w-full flex-col items-center px-6 py-8 md:min-h-[680px] md:justify-center md:rounded-card md:bg-background md:px-10 md:py-8">
          <CodeGate
            fixtureCode={getEnv().PRODUCT_API_URL ? null : FIXTURE_EMAIL_CODE}
            sendLink={sendMagicLink}
            confirmCode={confirmEmailCode}
          />
        </section>
      </div>
    </main>
  );
}
