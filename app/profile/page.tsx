import { Suspense } from "react";
import { PageLoader } from "@/components/ui/PageLoader";
import { ProfileForm } from "@/features/profile/ProfileForm";
import { saveProfile } from "@/features/profile/server";

export const metadata = { title: "Laya" };

export default function ProfilePage() {
  return (
    <main className="-mt-16 flex min-h-dvh w-full flex-col bg-background pt-16 md:bg-mist">
      <div className="mx-auto flex w-full max-w-120 flex-1 flex-col md:max-w-160 md:justify-center md:py-6">
        <Suspense fallback={<PageLoader />}>
          <ProfileBody />
        </Suspense>
      </div>
    </main>
  );
}

async function ProfileBody() {
  const { requirePerson } = await import("@/lib/guard");
  await requirePerson("profile");
  return (
    <section className="flex w-full flex-col px-6 py-8 md:min-h-170 md:rounded-card md:bg-background md:px-10 md:py-8">
      <ProfileForm save={saveProfile} />
    </section>
  );
}
