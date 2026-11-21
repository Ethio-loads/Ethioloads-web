"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { ChevronDown, LogOut, Truck, User } from "lucide-react";
import { PendingBrokerBanner } from "@/components/auth/pending-broker-banner";
import { StatusBadge } from "@/components/data-display/status-badge";
import {
  BROKER_HOME,
  brokerNavItems,
  isBrokerNavItemActive,
} from "@/config/navigation-broker";
import { clearSession, useCurrentUser } from "@/features/auth/session";

/**
 * A9 broker portal frame: a sidebar from md up, a bottom tab bar on phones
 * (brokers sign in by phone, so many will use one), and a top bar with the
 * page title and account menu. Independent of the admin console's
 * Sidebar/Navbar and config/navigation.ts.
 */
export function BrokerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const title =
    brokerNavItems.find((item) => isBrokerNavItemActive(item, pathname))?.title ?? "Ethio Load";

  return (
    <div className="flex min-h-screen flex-1 bg-base-200">
      <BrokerSidebar pathname={pathname} />
      <div className="flex min-w-0 flex-1 flex-col">
        <BrokerTopBar title={title} />
        <PendingBrokerBanner />
        {/* Bottom padding keeps content clear of the phone tab bar. */}
        <main className="flex-1 px-3 pb-24 sm:px-4 md:pb-6">{children}</main>
      </div>
      <BrokerBottomTabs pathname={pathname} />
    </div>
  );
}

function useLogout() {
  const router = useRouter();
  return () => {
    clearSession();
    router.push("/");
  };
}

function Brand() {
  return (
    <Link href={BROKER_HOME} className="flex items-center gap-2 px-2 text-primary" aria-label="Broker home">
      <Truck className="size-7 shrink-0" aria-hidden />
      <span className="flex flex-col leading-tight">
        <span className="text-lg font-semibold tracking-tight">Ethio Load</span>
        <span className="text-[11px] font-semibold tracking-wider text-base-content/50 uppercase">
          Broker
        </span>
      </span>
    </Link>
  );
}

const itemBase =
  "flex h-11 w-full items-center gap-3 rounded-2xl px-3.5 text-sm font-medium text-base-content/60 transition-colors hover:bg-base-200 hover:text-base-content";

function BrokerSidebar({ pathname }: { pathname: string }) {
  const logout = useLogout();

  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-6 bg-base-100 px-4 py-6 md:flex">
      <Brand />
      <nav aria-label="Broker" className="flex-1">
        <ul className="flex flex-col gap-1">
          {brokerNavItems.map((item) => {
            const active = isBrokerNavItemActive(item, pathname);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`${itemBase} ${active ? "bg-base-200 text-primary" : ""}`}
                >
                  <Icon className="size-5 shrink-0" aria-hidden />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-base-content/10 pt-4">
        <button type="button" className={itemBase} onClick={logout}>
          <LogOut className="size-5 shrink-0" aria-hidden />
          Log out
        </button>
      </div>
    </aside>
  );
}

function BrokerTopBar({ title }: { title: string }) {
  const user = useCurrentUser();
  const logout = useLogout();
  const status = user?.profile?.kind === "broker" ? user.profile.status : null;

  return (
    <header className="flex items-center gap-3 px-4 pt-4 pb-2 sm:px-6 sm:pt-6">
      <div className="md:hidden">
        <Link href={BROKER_HOME} className="text-primary" aria-label="Broker home">
          <Truck className="size-7" aria-hidden />
        </Link>
      </div>

      <h1 className="mr-auto min-w-0 truncate text-xl font-semibold tracking-tight sm:text-2xl lg:text-3xl">
        {title}
      </h1>

      <div className="group dropdown dropdown-end">
        <div
          tabIndex={0}
          role="button"
          aria-label="Account menu"
          className="flex cursor-pointer items-center gap-3 rounded-full bg-base-100 py-1.5 pr-3 pl-1.5 shadow-sm transition-shadow hover:shadow-md"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <User className="size-5" aria-hidden />
          </span>
          <span className="hidden flex-col leading-tight sm:flex">
            <span className="text-sm font-medium">{user?.name ?? "Account"}</span>
            <span className="text-xs text-base-content/50">Broker</span>
          </span>
          <ChevronDown
            className="size-4 opacity-60 transition-transform group-focus-within:rotate-180"
            aria-hidden
          />
        </div>
        <div tabIndex={0} className="dropdown-content z-10 mt-2 w-64 rounded-box bg-base-100 p-2 shadow-lg">
          {user && (
            <div className="flex flex-col gap-1 rounded-field bg-base-200 p-3">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-base-content/60">{user.phone}</p>
              {status && (
                <span className="mt-1 flex items-center gap-2 text-xs text-base-content/60">
                  Account <StatusBadge status={status} />
                </span>
              )}
            </div>
          )}
          <ul className="menu w-full p-0 pt-2">
            <li>
              <button type="button" onClick={logout} className="text-error">
                <LogOut className="size-4" aria-hidden />
                Log out
              </button>
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
}

function BrokerBottomTabs({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Broker"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-base-content/10 bg-base-100 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-4">
        {brokerNavItems.map((item) => {
          const active = isBrokerNavItemActive(item, pathname);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${
                  active ? "text-primary" : "text-base-content/60"
                }`}
              >
                <Icon className="size-5" aria-hidden />
                {item.shortLabel}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
