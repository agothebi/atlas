import { SignInButton } from "@clerk/nextjs";
import { Starfield } from "@/components/starfield";

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.85-.07-1.46-.22-2.1H12v3.98h6.6c-.13 1.07-.85 2.68-2.44 3.76l-.02.15 3.54 2.68.25.02c2.25-2.03 3.56-5.01 3.56-8.49"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.04 7.94-2.83l-3.78-2.85c-1.01.68-2.37 1.16-4.16 1.16-3.16 0-5.85-2.03-6.8-4.85l-.14.01-3.68 2.78-.05.13C3.3 21.3 7.33 24 12 24"
      />
      <path
        fill="#FBBC05"
        d="M5.2 14.63a7.05 7.05 0 0 1-.4-2.36c0-.82.15-1.62.38-2.36l-.01-.16-3.72-2.82-.12.06A11.75 11.75 0 0 0 .05 12.3c0 1.92.47 3.73 1.28 5.31z"
      />
      <path
        fill="#EA4335"
        d="M12 4.87c2.25 0 3.76.95 4.63 1.74l3.38-3.22C17.95 1.29 15.24 0 12 0 7.33 0 3.3 2.7 1.33 6.6l3.85 2.94C6.15 6.9 8.84 4.87 12 4.87"
      />
    </svg>
  );
}

export function Landing() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-space px-6 text-white">
      <Starfield />
      <div className="relative flex size-56 items-center justify-center">
        <div className="absolute inset-0 animate-pulse rounded-full bg-blue/20 blur-2xl" />
        <div className="relative size-44 rounded-full bg-earth shadow-[inset_-16px_-12px_40px_rgb(0_0_0/0.45)]" />
      </div>
      <div className="relative mt-10 text-center">
        <h1 className="font-display text-4xl font-semibold tracking-tight">
          Atlas
        </h1>
        <p className="mx-auto mt-3 max-w-[17rem] text-[0.9375rem] leading-relaxed text-white/70">
          Tap the countries you&apos;ve been to. Watch your world light up.
          Share it with anyone.
        </p>
      </div>
      <div className="relative mt-10">
        <SignInButton mode="modal">
          <button
            type="button"
            className="flex items-center gap-3 rounded-full bg-white px-6 py-3.5 font-medium text-navy shadow-float transition-transform hover:scale-[1.02] active:scale-95"
          >
            <GoogleMark />
            Continue with Google
          </button>
        </SignInButton>
      </div>
      <p className="relative mt-6 text-xs text-white/40">
        One tap. No forms, no fuss.
      </p>
    </main>
  );
}
