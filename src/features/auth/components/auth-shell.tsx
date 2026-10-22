import Link from "next/link";
import type { ReactNode } from "react";
import { Truck } from "lucide-react";
import { env } from "@/config/env";

type AuthShellProps = {
  /** Small pill link in the corner, e.g. Register on the login screen */
  switchLink: { href: string; label: string };
  /** Content over the video panel (lg and up) */
  panel: {
    eyebrow: string;
    heading: string;
    body: ReactNode;
  };
  children: ReactNode;
};

/** Split auth layout: brand video panel on the left (lg+), form on the right. */
export function AuthShell({ switchLink, panel, children }: AuthShellProps) {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-base-200 p-3 sm:p-8">
      <div aria-hidden className="absolute inset-0 hidden bg-base-300 lg:block" />

      <div className="relative grid w-full max-w-6xl overflow-hidden rounded-[2rem] bg-base-100 p-3 lg:min-h-[640px] lg:grid-cols-[1.1fr_1fr]">
        <VideoPanel switchLink={switchLink} {...panel} />

        <section className="flex flex-col px-4 py-5 sm:px-10 sm:py-6 lg:px-14">
          <header className="flex items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-2 text-primary">
              <Truck className="size-7" aria-hidden />
              <span className="text-xl font-bold tracking-tight">Ethio Load</span>
            </Link>
            <Link href={switchLink.href} className="btn btn-outline btn-sm rounded-full lg:hidden">
              {switchLink.label}
            </Link>
          </header>

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8 sm:py-10">
            {children}
          </div>

          <p className="text-center text-xs text-base-content/50">
            © {new Date().getFullYear()} Ethio Load · Freight marketplace
          </p>
        </section>
      </div>
    </main>
  );
}

type VideoPanelProps = AuthShellProps["panel"] & Pick<AuthShellProps, "switchLink">;

function VideoPanel({ eyebrow, heading, body, switchLink }: VideoPanelProps) {
  return (
    <section
      className="relative hidden min-h-[560px] overflow-hidden rounded-[1.6rem] bg-primary text-primary-content lg:block"
      style={{ clipPath: "polygon(0 0, 100% 0, 93% 100%, 0 100%)" }}
    >
      {env.loginVideoUrl ? (
        <video
          className="absolute inset-0 size-full object-cover"
          src={env.loginVideoUrl}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden
        />
      ) : (
        // Fallback until a video URL is configured
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#cfe3d8_0%,transparent_45%),radial-gradient(circle_at_80%_90%,#2f8f5b_0%,transparent_50%)] opacity-40" />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/70" />

      <div className="relative flex h-full flex-col justify-between p-8 pr-14">
        <div className="flex items-center justify-between gap-4">
          <span className="text-lg font-semibold">{eyebrow}</span>
          <Link
            href={switchLink.href}
            className="btn btn-sm rounded-full border-primary-content/80 bg-transparent text-primary-content hover:bg-primary-content hover:text-primary"
          >
            {switchLink.label}
          </Link>
        </div>

        <div className="max-w-sm">
          <h2 className="text-3xl font-bold leading-tight">{heading}</h2>
          <div className="mt-3 text-sm text-primary-content/80">{body}</div>
        </div>
      </div>
    </section>
  );
}
