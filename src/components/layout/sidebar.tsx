"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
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

/** Shared with the role portals' rail (features/portal), so it is one preference per browser. */
export function setSidebarExpanded(value: boolean) {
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

export function useSidebarExpanded() {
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

// ---- Floating tooltip for the collapsed rail ----
// Rendered on <body> with fixed positioning so the scrolling menu can't clip it
// (CSS tooltips live inside the scroll area and get cut off).

export type Tip = { label: string; top: number; left: number };

export function RailTooltip({ tip }: { tip: Tip | null }) {
  if (!tip) return null;
  return createPortal(
    <div
      aria-hidden
      className="pointer-events-none fixed z-50 -translate-y-1/2 rounded-field bg-neutral px-2.5 py-1 text-xs font-medium whitespace-nowrap text-neutral-content shadow-sm"
      style={{ top: tip.top, left: tip.left }}
    >
      {tip.label}
    </div>,
    document.body,
  );
}

// ---- Sidebar ----

const panel = "rounded-box bg-base-100 p-2";
const activeClass =
  "bg-primary text-primary-content hover:bg-primary hover:text-primary-content";

type SidebarItemProps = {
  label: string;
  /** Show/hide the floating tooltip; undefined when labels are visible. */
  onTip?: (label: string | null, target?: HTMLElement) => void;
  className?: string;
  children: ReactNode;
};

/** On the collapsed desktop rail, hovering or focusing an item shows its label. */
export function SidebarItem({ label, onTip, className, children }: SidebarItemProps) {
  if (!onTip) return <li className={className}>{children}</li>;
  return (
    <li
      className={className}
      onPointerEnter={(e) => onTip(label, e.currentTarget)}
      onPointerLeave={() => onTip(null)}
      onFocus={(e) => onTip(label, e.currentTarget)}
      onBlur={() => onTip(null)}
    >
      {children}
    </li>
  );
}

/**
 * Below md: an off-canvas drawer opened from the navbar menu button, always showing labels.
 * md and up: a sticky rail of floating panels that collapses to round icons
 * (remembered per browser). The menu scrolls if the window is too short, so icons
 * never run into the bottom panel.
 */
export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const expanded = useSidebarExpanded();
  const open = useMobileSidebarOpen();
  const [tip, setTip] = useState<Tip | null>(null);

  // "md:" variants only apply to the desktop rail; the drawer always looks expanded.
  const collapsed = (classes: string) => (expanded ? "" : classes);
  const labelClass = `truncate text-sm font-medium ${collapsed("md:sr-only")}`;
  const itemBase = `flex h-11 w-full items-center gap-3 rounded-full px-3.5 text-base-content/60 transition-colors hover:bg-base-200 hover:text-base-content ${collapsed(
    "md:mx-auto md:size-10 md:justify-center md:px-0",
  )}`;

  const showTip = useCallback((label: string | null, target?: HTMLElement) => {
    // Only the collapsed desktop rail hides labels; the mobile drawer shows them.
    if (!label || !target || !window.matchMedia("(min-width: 768px)").matches) {
      setTip(null);
      return;
    }
    const rect = target.getBoundingClientRect();
    setTip({ label, top: rect.top + rect.height / 2, left: rect.right + 10 });
  }, []);
  const onTip = expanded ? undefined : showTip;

  // A tooltip left over from the collapsed rail would point at nothing.
  const visibleTip = expanded ? null : tip;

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

  const settingsActive = pathname.startsWith("/settings");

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
        className={`fixed inset-y-0 left-0 z-40 flex h-dvh w-72 max-w-[85vw] shrink-0 flex-col gap-3 bg-base-200 p-3 transition-[translate,visibility] duration-200 md:sticky md:top-0 md:z-auto md:max-w-none md:translate-x-0 md:bg-transparent md:py-4 md:pr-0 md:pl-4 md:transition-[width] ${
          open ? "translate-x-0" : "invisible -translate-x-full md:visible"
        } ${expanded ? "md:w-64" : "md:w-[5.25rem]"}`}
      >
        {/* Brand (+ close button in the mobile drawer) */}
        <div className={`${panel} flex items-center justify-between gap-2 ${collapsed("md:justify-center")}`}>
          <Link
            href="/dashboard"
            onClick={closeMobileSidebar}
            className="flex min-w-0 items-center gap-2.5"
            aria-label="Ethio Load home"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-content">
              <Truck className="size-5" aria-hidden />
            </span>
            <span
              className={`text-lg font-semibold tracking-tight whitespace-nowrap ${collapsed("md:hidden")}`}
            >
              Ethio Load
            </span>
          </Link>

          <button
            type="button"
            className="btn btn-ghost btn-circle btn-sm text-base-content/60 md:hidden"
            aria-label="Close menu"
            onClick={closeMobileSidebar}
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        {/* Scrolls when the window is too short; the scrollbar is hidden on the narrow rail. */}
        <nav
          aria-label="Main"
          onScroll={() => setTip(null)}
          className={`${panel} min-h-0 flex-1 overflow-x-hidden overflow-y-auto py-3 ${collapsed(
            "md:py-2 md:[scrollbar-width:none] md:[&::-webkit-scrollbar]:hidden",
          )}`}
        >
          <div className={`flex flex-col gap-4 ${collapsed("md:gap-2")}`}>
            {navGroups.map((group, index) => {
              const headingId = `nav-group-${group.label.replace(/\W+/g, "-").toLowerCase()}`;
              return (
                <section key={group.label} aria-labelledby={headingId}>
                  <h2
                    id={headingId}
                    className={`mb-1.5 px-3.5 text-[11px] font-semibold tracking-wider whitespace-nowrap text-base-content/40 uppercase ${collapsed("md:sr-only")}`}
                  >
                    {group.label}
                  </h2>
                  {!expanded && index > 0 && (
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
                          onTip={onTip}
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
                                  className={`absolute -top-1 -right-1 hidden size-2 rounded-full ring-2 md:block ${
                                    active ? "ring-primary" : "ring-base-100"
                                  } ${attention ? "bg-warning" : "bg-base-content/30"}`}
                                  aria-hidden
                                />
                              )}
                            </span>
                            <span className={labelClass}>{item.label}</span>
                            {badge && (
                              <span
                                className={`badge badge-sm ml-auto rounded-full border-none ${collapsed("md:hidden")} ${
                                  active
                                    ? "bg-primary-content/20 text-primary-content"
                                    : attention
                                      ? "badge-warning badge-soft"
                                      : "bg-base-200 text-base-content/70"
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

        <ul className={`${panel} flex flex-col gap-1`}>
          {/* Desktop only: the mobile drawer has its own close button */}
          <SidebarItem
            label={expanded ? "Collapse sidebar" : "Expand sidebar"}
            onTip={onTip}
            className="hidden md:block"
          >
            <button
              type="button"
              className={itemBase}
              aria-expanded={expanded}
              aria-controls="app-sidebar"
              onClick={() => {
                setTip(null);
                setSidebarExpanded(!expanded);
              }}
            >
              {expanded ? (
                <PanelLeftClose className="size-5 shrink-0" aria-hidden />
              ) : (
                <PanelLeftOpen className="size-5 shrink-0" aria-hidden />
              )}
              <span className={labelClass}>{expanded ? "Collapse sidebar" : "Expand sidebar"}</span>
            </button>
          </SidebarItem>
          <SidebarItem label="Settings" onTip={onTip}>
            <Link
              href="/settings"
              onClick={closeMobileSidebar}
              aria-current={settingsActive ? "page" : undefined}
              className={`${itemBase} ${settingsActive ? activeClass : ""}`}
            >
              <Settings className="size-5 shrink-0" aria-hidden />
              <span className={labelClass}>Settings</span>
            </Link>
          </SidebarItem>
          <SidebarItem label="Log out" onTip={onTip}>
            <button type="button" className={itemBase} onClick={logout}>
              <LogOut className="size-5 shrink-0" aria-hidden />
              <span className={labelClass}>Log out</span>
            </button>
          </SidebarItem>
        </ul>
      </aside>

      <RailTooltip tip={visibleTip} />
    </>
  );
}
