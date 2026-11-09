"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { LogOut, PanelLeftClose, PanelLeftOpen, Settings, Truck, X } from "lucide-react";
import { isNavItemActive, navGroups } from "@/config/navigation";
import { clearSession } from "@/features/auth/session";

// ---- Remember expanded/collapsed per browser (desktop rail) ----

const STORAGE_KEY = "ethio_load_sidebar_expanded";
const listeners = new Set<() => void>();

function readExpanded() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function writeExpanded(value: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    // Storage blocked: the toggle still works for this page view.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function useSidebarExpanded() {
  // Collapsed on the server, then the saved value after hydration.
  return useSyncExternalStore(subscribe, readExpanded, () => false);
}

// ---- Drawer open/closed on small screens (below md) ----

let mobileOpen = false;
const mobileListeners = new Set<() => void>();

export function setMobileSidebarOpen(value: boolean) {
  mobileOpen = value;
  mobileListeners.forEach((listener) => listener());
}

function subscribeMobile(listener: () => void) {
  mobileListeners.add(listener);
  return () => mobileListeners.delete(listener);
}

export function useMobileSidebarOpen() {
  return useSyncExternalStore(subscribeMobile, () => mobileOpen, () => false);
}

function closeMobileSidebar() {
  setMobileSidebarOpen(false);
}

// ---- Sidebar ----

const itemBase =
  "flex h-11 w-full items-center gap-3 rounded-2xl px-3.5 text-base-content/60 transition-colors hover:bg-base-200 hover:text-base-content";
const activeClass = "bg-base-200 text-primary";

type SidebarItemProps = {
  label: string;
  expanded: boolean;
  children: ReactNode;
};

/** Shows a tooltip with the label only on the collapsed desktop rail. */
function SidebarItem({ label, expanded, children }: SidebarItemProps) {
  return (
    <li className={expanded ? undefined : "md:tooltip md:tooltip-right"} data-tip={label}>
      {children}
    </li>
  );
}

/**
 * Below md: an off-canvas drawer opened from the navbar menu button, always showing labels.
 * md and up: a sticky rail that collapses to icons (remembered per browser).
 */
export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const expanded = useSidebarExpanded();
  const open = useMobileSidebarOpen();

  // "md:" variants only apply to the desktop rail; the drawer always looks expanded.
  const collapsed = (classes: string) => (expanded ? "" : classes);
  const labelClass = `truncate text-sm font-medium ${collapsed("md:sr-only")}`;

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMobileSidebar();
    };
    const onResize = () => {
      if (desktop.matches) closeMobileSidebar();
    };
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
      document.body.style.overflow = "";
    };
  }, [open]);

  function logout() {
    closeMobileSidebar();
    clearSession();
    router.push("/");
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          aria-hidden
          onClick={closeMobileSidebar}
        />
      )}

      <aside
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex h-dvh w-72 max-w-[85vw] shrink-0 flex-col gap-6 bg-base-100 px-4 py-6 transition-[translate,visibility] duration-200 md:sticky md:top-0 md:z-auto md:max-w-none md:translate-x-0 md:transition-[width] ${
          open ? "translate-x-0" : "invisible -translate-x-full md:visible"
        } ${expanded ? "md:w-60" : "md:w-20"}`}
      >
        <div
          className={`flex items-center justify-between gap-2 ${collapsed("md:flex-col md:justify-start")}`}
        >
          <Link
            href="/dashboard"
            onClick={closeMobileSidebar}
            className={`flex items-center gap-2 px-2 text-primary ${collapsed("md:flex-col md:gap-1 md:px-0")}`}
            aria-label="Ethio Load home"
          >
            <Truck className="size-7 shrink-0" aria-hidden />
            <span
              className={`text-lg font-semibold tracking-tight whitespace-nowrap ${collapsed("md:hidden")}`}
            >
              Ethio Load
            </span>
            {!expanded && (
              <span className="hidden text-[10px] font-bold tracking-widest md:inline">E-LOAD</span>
            )}
          </Link>

          <button
            type="button"
            className="btn btn-ghost btn-sm btn-square text-base-content/60 md:hidden"
            aria-label="Close menu"
            onClick={closeMobileSidebar}
          >
            <X className="size-5" aria-hidden />
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-sm btn-square hidden text-base-content/60 md:inline-flex"
            aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
            aria-expanded={expanded}
            aria-controls="app-sidebar"
            onClick={() => writeExpanded(!expanded)}
          >
            {expanded ? (
              <PanelLeftClose className="size-5" aria-hidden />
            ) : (
              <PanelLeftOpen className="size-5" aria-hidden />
            )}
          </button>
        </div>

        {/* No scrolling on the collapsed rail: overflow would clip its tooltips. */}
        <nav
          aria-label="Main"
          className={`-mx-4 flex-1 overflow-y-auto px-4 ${collapsed("md:mx-0 md:overflow-visible md:px-0")}`}
        >
          <div className="flex flex-col gap-5">
            {navGroups.map((group) => {
              const headingId = `nav-group-${group.label.replace(/\W+/g, "-").toLowerCase()}`;
              return (
                <section key={group.label} aria-labelledby={headingId}>
                  <h2
                    id={headingId}
                    className={`mb-1.5 px-3.5 text-[11px] font-semibold tracking-wider whitespace-nowrap text-base-content/40 uppercase ${collapsed("md:sr-only")}`}
                  >
                    {group.label}
                  </h2>
                  {!expanded && (
                    <hr
                      className="mx-auto mb-2 hidden w-6 border-base-content/10 md:block"
                      aria-hidden
                    />
                  )}
                  <ul className="flex flex-col gap-1">
                    {group.items.map((item) => {
                      const active = isNavItemActive(item, pathname);
                      const Icon = item.icon;
                      const badge = item.badge;
                      const attention = badge?.tone === "attention";
                      return (
                        <SidebarItem
                          key={item.href}
                          label={badge ? `${item.label} (${badge.value})` : item.label}
                          expanded={expanded}
                        >
                          <Link
                            href={item.href}
                            onClick={closeMobileSidebar}
                            aria-current={active ? "page" : undefined}
                            className={`${itemBase} ${active ? activeClass : ""}`}
                          >
                            <span className="relative shrink-0">
                              <Icon className="size-5" aria-hidden />
                              {badge && !expanded && (
                                <span
                                  className={`absolute -top-1 -right-1 hidden size-2 rounded-full ring-2 ring-base-100 md:block ${
                                    attention ? "bg-warning" : "bg-base-content/30"
                                  }`}
                                  aria-hidden
                                />
                              )}
                            </span>
                            <span className={labelClass}>{item.label}</span>
                            {badge && (
                              <span
                                className={`badge badge-sm ml-auto ${collapsed("md:hidden")} ${
                                  attention ? "badge-warning badge-soft" : "badge-ghost"
                                }`}
                              >
                                {badge.value}
                                <span className="sr-only">
                                  {" "}
                                  {attention ? "need attention" : "total"}
                                </span>
                              </span>
                            )}
                          </Link>
                        </SidebarItem>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>
        </nav>

        <ul className="flex flex-col gap-1 border-t border-base-content/10 pt-4">
          <SidebarItem label="Settings" expanded={expanded}>
            <Link
              href="/settings"
              onClick={closeMobileSidebar}
              aria-current={pathname.startsWith("/settings") ? "page" : undefined}
              className={`${itemBase} ${pathname.startsWith("/settings") ? activeClass : ""}`}
            >
              <Settings className="size-5 shrink-0" aria-hidden />
              <span className={labelClass}>Settings</span>
            </Link>
          </SidebarItem>
          <SidebarItem label="Log out" expanded={expanded}>
            <button type="button" className={itemBase} onClick={logout}>
              <LogOut className="size-5 shrink-0" aria-hidden />
              <span className={labelClass}>Log out</span>
            </button>
          </SidebarItem>
        </ul>
      </aside>
    </>
  );
}
