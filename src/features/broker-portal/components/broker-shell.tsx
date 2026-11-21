"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { ChevronDown, LogOut, Settings, Truck, User } from "lucide-react";
import { PendingBrokerBanner } from "@/components/auth/pending-broker-banner";
import { StatusBadge } from "@/components/data-display/status-badge";
import { greetingTitle, useGreeting } from "@/components/layout/use-greeting";
import {
  BROKER_HOME,
  brokerNavItems,
  brokerSettingsPage,
  isBrokerNavItemActive,
} from "@/config/navigation-broker";
import { clearSession, useCurrentUser } from "@/features/auth/session";

/**
 * A9 broker portal frame. With only four pages, the menu is a pill tab bar in
 * the top bar from md up, and a floating bottom tab bar on phones (brokers sign
 * in by phone, so many will use one). Under it, the page heading: a greeting on
 * Home, the page title elsewhere. Independent of the admin console's
 * Sidebar/Navbar and config/navigation.ts.
 */
export function BrokerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const user = useCurrentUser();
  const greeting = useGreeting();
  const item =
    brokerNavItems.find((navItem) => isBrokerNavItemActive(navItem, pathname)) ??
    (pathname.startsWith(brokerSettingsPage.href) ? brokerSettingsPage : undefined);

  const title =
    item?.href === BROKER_HOME ? greetingTitle(greeting, user?.name) : (item?.title ?? "Ethio Load");

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-base-200">
      <BrokerTopBar pathname={pathname} />

      <div className="px-4 pt-5 pb-4 sm:px-6 sm:pt-7 sm:pb-5">
        <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {item?.description && (
          <p className="mt-1 text-sm text-base-content/60">{item.description}</p>
        )}
      </div>

      <PendingBrokerBanner />
      {/* Bottom padding keeps content clear of the floating phone tab bar. */}
      <main className="flex-1 px-4 pb-28 sm:px-6 md:pb-6">{children}</main>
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
    <Link href={BROKER_HOME} className="flex min-w-0 items-center gap-2.5" aria-label="Broker home">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-content">
        <Truck className="size-5" aria-hidden />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-base font-semibold tracking-tight whitespace-nowrap sm:text-lg">
          Ethio Load
        </span>
        <span className="text-[10px] font-semibold tracking-wider text-base-content/50 uppercase">
          Broker
        </span>
      </span>
    </Link>
  );
}

function BrokerTopNav({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Broker" className="hidden md:block">
      <ul className="flex items-center gap-1 rounded-full bg-base-100 p-1">
        {brokerNavItems.map((item) => {
          const active = isBrokerNavItemActive(item, pathname);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-10 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors lg:px-5 ${
                  active
                    ? "bg-primary text-primary-content"
                    : "text-base-content/70 hover:bg-base-200 hover:text-base-content"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function BrokerTopBar({ pathname }: { pathname: string }) {
  const user = useCurrentUser();
  const logout = useLogout();
  const status = user?.profile?.kind === "broker" ? user.profile.status : null;
  const onSettings = pathname.startsWith(brokerSettingsPage.href);

  return (
    // Three columns from md up so the pill menu sits in the true center.
    <header className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-5 md:grid md:grid-cols-[1fr_auto_1fr]">
      <div className="min-w-0 justify-self-start">
        <Brand />
      </div>

      <BrokerTopNav pathname={pathname} />

      <div className="flex items-center gap-2 justify-self-end">
        <Link
          href={brokerSettingsPage.href}
          aria-label="Settings"
          aria-current={onSettings ? "page" : undefined}
          className={`btn btn-circle shrink-0 border-none ${
            onSettings ? "bg-primary text-primary-content" : "bg-base-100 text-base-content/70"
          }`}
        >
          <Settings className="size-4.5" aria-hidden />
        </Link>

        <div className="group dropdown dropdown-end">
          <div
            tabIndex={0}
            role="button"
            aria-label="Account menu"
            className="flex cursor-pointer items-center gap-3 rounded-full bg-base-100 py-1 pr-3 pl-1 transition-colors hover:bg-base-100/70"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <User className="size-5" aria-hidden />
            </span>
            {/* Name hidden where the pill menu needs the room (md to lg). */}
            <span className="hidden flex-col leading-tight sm:flex md:hidden lg:flex">
              <span className="max-w-40 truncate text-sm font-medium">{user?.name ?? "Account"}</span>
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
                <Link href={brokerSettingsPage.href}>
                  <Settings className="size-4" aria-hidden />
                  Settings
                </Link>
              </li>
              <li>
                <button type="button" onClick={logout} className="text-error">
                  <LogOut className="size-4" aria-hidden />
                  Log out
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </header>
  );
}

function BrokerBottomTabs({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Broker"
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 rounded-full bg-base-100 p-1.5 shadow-lg ring-1 ring-base-content/5 md:hidden"
    >
      <ul className="grid grid-cols-4 gap-1">
        {brokerNavItems.map((item) => {
          const active = isBrokerNavItemActive(item, pathname);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-14 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-medium transition-colors ${
                  active ? "bg-primary text-primary-content" : "text-base-content/60"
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
