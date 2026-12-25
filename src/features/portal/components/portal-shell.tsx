"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { ChevronDown, LogOut, Settings, Truck, User } from "lucide-react";
import { greetingTitle, useGreeting } from "@/components/layout/use-greeting";
import { isPortalNavItemActive, type PortalNavItem, type PortalPage } from "@/config/navigation-portal";
import { clearSession, useCurrentUser } from "@/features/auth/session";
import { PortalSidebar } from "./portal-sidebar";

export type PortalShellProps = {
  /** Shown under the brand and the user's name, e.g. "Broker" */
  roleLabel: string;
  home: string;
  navItems: PortalNavItem[];
  settingsPage: PortalPage;
  /** Extra lines in the account menu card, e.g. the broker's account status */
  accountExtra?: ReactNode;
  /** Rendered between the page heading and the content, e.g. a status banner */
  banner?: ReactNode;
  /** Shown to the right of the page heading on every page, e.g. "Post a load" */
  headerAction?: ReactNode;
  /**
   * Where the menu sits from md up: "topbar" (default) is the centred pill tab
   * bar; "sidebar" is a left rail like the admin console's. Phones always get
   * the floating bottom tab bar.
   */
  nav?: "topbar" | "sidebar";
  children: ReactNode;
};

/**
 * Frame shared by the role portals (broker, shipper, carrier). From md up the
 * menu is either a pill tab bar in the top bar or, with nav="sidebar", a left
 * rail (PortalSidebar); on phones it is always a floating bottom tab bar
 * (portal users sign in by phone, so many will use one). The page heading is a
 * greeting on Home and the page title elsewhere.
 */
export function PortalShell({
  roleLabel,
  home,
  navItems,
  settingsPage,
  accountExtra,
  banner,
  headerAction,
  nav = "topbar",
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const user = useCurrentUser();
  const greeting = useGreeting();
  const isActive = (item: PortalNavItem) => isPortalNavItemActive(item, pathname, home);
  const item =
    navItems.find(isActive) ?? (pathname.startsWith(settingsPage.href) ? settingsPage : undefined);

  const title = item?.href === home ? greetingTitle(greeting, user?.name) : (item?.title ?? "Ethio Load");
  const onSettings = pathname.startsWith(settingsPage.href);

  const heading = (
    <>
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {item?.description && <p className="mt-1 text-sm text-base-content/60">{item.description}</p>}
      </div>
      {headerAction && <div className="shrink-0">{headerAction}</div>}
    </>
  );
  const account = (
    <AccountArea
      roleLabel={roleLabel}
      settingsPage={settingsPage}
      onSettings={onSettings}
      accountExtra={accountExtra}
    />
  );

  if (nav === "sidebar") {
    return (
      <div className="flex min-h-screen flex-1 bg-base-200">
        <PortalSidebar
          roleLabel={roleLabel}
          home={home}
          navItems={navItems}
          settingsPage={settingsPage}
          isActive={isActive}
          onSettings={onSettings}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Phones: brand + account, the heading wraps onto its own row.
              md up: the rail carries the brand, so heading and account share one row. */}
          <header className="flex flex-wrap items-center gap-x-3 gap-y-5 px-4 pt-4 pb-4 sm:gap-y-7 sm:px-6 sm:pt-5 sm:pb-5 md:flex-nowrap md:items-end md:pt-6">
            <div className="min-w-0 md:hidden">
              <Brand home={home} roleLabel={roleLabel} />
            </div>
            <div className="order-last flex basis-full items-end justify-between gap-3 md:order-none md:min-w-0 md:flex-1 md:basis-auto">
              {heading}
            </div>
            <div className="ml-auto md:ml-0">{account}</div>
          </header>

          {banner}
          {/* Bottom padding keeps content clear of the floating phone tab bar. */}
          <main className="flex-1 px-4 pb-28 sm:px-6 md:pb-6">{children}</main>
          <BottomTabs label={roleLabel} items={navItems} isActive={isActive} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-base-200">
      <header className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-5 md:grid md:grid-cols-[1fr_auto_1fr]">
        {/* Three columns from md up so the pill menu sits in the true center. */}
        <div className="min-w-0 justify-self-start">
          <Brand home={home} roleLabel={roleLabel} />
        </div>
        <TopNav label={roleLabel} items={navItems} isActive={isActive} />
        {account}
      </header>

      <div className="flex items-end justify-between gap-3 px-4 pt-5 pb-4 sm:px-6 sm:pt-7 sm:pb-5">
        {heading}
      </div>

      {banner}
      {/* Bottom padding keeps content clear of the floating phone tab bar. */}
      <main className="flex-1 px-4 pb-28 sm:px-6 md:pb-6">{children}</main>
      <BottomTabs label={roleLabel} items={navItems} isActive={isActive} />
    </div>
  );
}

function Brand({ home, roleLabel }: { home: string; roleLabel: string }) {
  return (
    <Link href={home} className="flex min-w-0 items-center gap-2.5" aria-label={`${roleLabel} home`}>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-content">
        <Truck className="size-5" aria-hidden />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-base font-semibold tracking-tight whitespace-nowrap sm:text-lg">Ethio Load</span>
        <span className="text-[10px] font-semibold tracking-wider text-base-content/50 uppercase">
          {roleLabel}
        </span>
      </span>
    </Link>
  );
}

type NavProps = {
  label: string;
  items: PortalNavItem[];
  isActive: (item: PortalNavItem) => boolean;
};

function TopNav({ label, items, isActive }: NavProps) {
  return (
    <nav aria-label={label} className="hidden md:block">
      <ul className="flex items-center gap-1 rounded-full bg-base-100 p-1">
        {items.map((item) => {
          const active = isActive(item);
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

function AccountArea({
  roleLabel,
  settingsPage,
  onSettings,
  accountExtra,
}: {
  roleLabel: string;
  settingsPage: PortalPage;
  onSettings: boolean;
  accountExtra?: ReactNode;
}) {
  const router = useRouter();
  const user = useCurrentUser();

  function logout() {
    clearSession();
    router.push("/");
  }

  return (
    <div className="flex items-center gap-2 justify-self-end">
      <Link
        href={settingsPage.href}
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
            <span className="text-xs text-base-content/50">{roleLabel}</span>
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
              {accountExtra}
            </div>
          )}
          <ul className="menu w-full p-0 pt-2">
            <li>
              <Link href={settingsPage.href}>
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
  );
}

// Static class names so Tailwind keeps them; portals have 2–5 menu items.
const GRID_COLS: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
};

function BottomTabs({ label, items, isActive }: NavProps) {
  return (
    <nav
      aria-label={label}
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 rounded-full bg-base-100 p-1.5 shadow-lg ring-1 ring-base-content/5 md:hidden"
    >
      <ul className={`grid gap-1 ${GRID_COLS[items.length] ?? "grid-flow-col auto-cols-fr"}`}>
        {items.map((item) => {
          const active = isActive(item);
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
