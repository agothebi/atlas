import { auth } from "@clerk/nextjs/server";
import { AppShell } from "@/components/app-shell";
import { Landing } from "@/components/landing";
import { Starfield } from "@/components/starfield";
import { ensureProfile } from "@/lib/profile";

export default async function HomePage() {
  const { userId } = await auth();
  if (!userId) return <Landing />;

  await ensureProfile();

  return (
    <AppShell>
      <main className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden bg-space text-white">
        <Starfield />
        {/* placeholder earth — replaced by the interactive globe in the next stage */}
        <div className="relative flex size-64 items-center justify-center">
          <div className="absolute inset-0 animate-pulse rounded-full bg-blue/20 blur-2xl" />
          <div className="relative size-52 rounded-full bg-earth shadow-[inset_-16px_-12px_40px_rgb(0_0_0/0.45)]" />
        </div>
        <div className="relative mt-10 text-center">
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Your globe is warming up
          </h1>
          <p className="mt-2 max-w-[16rem] text-sm text-white/60">
            Soon you&apos;ll tap the countries you&apos;ve been to and watch
            the world light up coral.
          </p>
        </div>
      </main>
    </AppShell>
  );
}
