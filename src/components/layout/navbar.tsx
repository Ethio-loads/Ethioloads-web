"use client";

import { usePathname, useRouter } from "next/navigation";
import { Bell, ChevronDown, LogOut, Menu, Settings, User } from "lucide-react";
import Link from "next/link";
import { setMobileSidebarOpen, useMobileSidebarOpen } from "@/components/layout/sidebar";
import { greetingTitle, useGreeting } from "@/components/layout/use-greeting";
import { isNavItemActive, navItems } from "@/config/navigation";
import { clearSession, useCurrentUser } from "@/features/auth/session";

type NavbarProps = {
  notificationCount?: number;
};

export function Navbar({ notificationCount = 0 }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useCurrentUser();
  const menuOpen = useMobileSidebarOpen();
  const greeting = useGreeting();

  const item = navItems.find((navItem) => isNavItemActive(navItem, pathname));
  const onSettings = pathname.startsWith("/settings");

  const title =
    item?.href === "/dashboard"
      ? greetingTitle(greeting, user?.name)
      : (item?.title ?? (onSettings ? "Settings" : "Ethio Load"));
  const description =
    item?.description ?? (onSettings ? "Platform, appearance and account preferences." : undefined);

  function logout() {
    clearSession();
    router.push("/");
  }

  return (
    <header className="flex items-center gap-2 px-4 pt-4 pb-3 sm:gap-4 sm:px-6 sm:pt-6 sm:pb-5">
      <button
        type="button"
        className="btn btn-circle shrink-0 border-none bg-base-100 md:hidden"
        aria-label="Open menu"
        aria-expanded={menuOpen}
        aria-controls="app-sidebar"
        onClick={() => setMobileSidebarOpen(true)}
      >
        <Menu className="size-5" aria-hidden />
      </button>

      <div className="mr-auto min-w-0">
        <h1 className="truncate text-xl font-semibold tracking-tight sm:text-2xl lg:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-0.5 hidden truncate text-sm text-base-content/60 sm:block">
            {description}
          </p>
        )}
      </div>

      {/* Icon group in one pill, like the account chip next to it */}
      <div className="flex shrink-0 items-center gap-1 rounded-full bg-base-100 p-1">
        <Link
          href="/settings"
          className="btn btn-ghost btn-circle btn-sm hidden sm:inline-flex"
          aria-label="Settings"
        >
          <Settings className="size-4.5" aria-hidden />
        </Link>
        <button
          type="button"
          className="btn btn-ghost btn-circle btn-sm indicator"
          aria-label={`Notifications${notificationCount ? ` (${notificationCount} new)` : ""}`}
        >
          {notificationCount > 0 && (
            <span className="indicator-item badge badge-xs badge-primary">{notificationCount}</span>
          )}
          <Bell className="size-4.5" aria-hidden />
        </button>
      </div>

      <div className="group dropdown dropdown-end">
        <div
          tabIndex={0}
          role="button"
          aria-label="Account menu"
          className="flex cursor-pointer items-center gap-3 rounded-full bg-base-100 py-1 pr-3 pl-1 transition-colors hover:bg-base-100/70"
        >
          <UserIcon />
          <span className="hidden flex-col leading-tight sm:flex">
            <span className="text-sm font-medium">{user?.name ?? "Account"}</span>
            {user && (
              <span className="text-xs capitalize text-base-content/50">{user.role}</span>
            )}
          </span>
          <ChevronDown
            className="size-4 opacity-60 transition-transform group-focus-within:rotate-180"
            aria-hidden
          />
        </div>
        <div
          tabIndex={0}
          className="dropdown-content z-10 mt-2 w-64 rounded-box bg-base-100 p-2 shadow-lg"
        >
          {user && (
            <div className="flex items-center gap-3 rounded-field bg-base-200 p-3">
              <UserIcon />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{user.name}</p>
                <p className="truncate text-xs text-base-content/60">{user.phone}</p>
              </div>
              <span className="badge badge-primary badge-soft badge-sm ml-auto capitalize">
                {user.role}
              </span>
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

function UserIcon() {
  return (
    <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary ring-2 ring-base-100">
      <User className="size-5" aria-hidden />
      <span className="absolute right-0 bottom-0 size-2.5 rounded-full bg-success ring-2 ring-base-100" />
    </span>
  );
}
