"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { LogOut, PanelLeftClose, PanelLeftOpen, Settings, Truck } from "lucide-react";
import {
  RailTooltip,
  SidebarItem,
  setSidebarExpanded,
  useSidebarExpanded,
  type Tip,
} from "@/components/layout/sidebar";
import type { PortalNavItem, PortalPage } from "@/config/navigation-portal";
import { clearSession } from "@/features/auth/session";

type PortalSidebarProps = {
  roleLabel: string;
  home: string;
  navItems: PortalNavItem[];
  settingsPage: PortalPage;
  isActive: (item: PortalNavItem) => boolean;
  onSettings: boolean;
};

const panel = "rounded-box bg-base-100 p-2";
const activeClass = "bg-primary text-primary-content hover:bg-primary hover:text-primary-content";

/**
 * md and up only: a role portal's menu as a sticky left rail, styled like the
 * admin console's Sidebar and sharing its collapsed/expanded preference and
 * tooltips. Phones keep the portal's floating bottom tab bar instead.
 */
export function PortalSidebar({ roleLabel, home, navItems, settingsPage, isActive, onSettings }: PortalSidebarProps) {
  const router = useRouter();
  const expanded = useSidebarExpanded();
  const [tip, setTip] = useState<Tip | null>(null);

  const collapsed = (classes: string) => (expanded ? "" : classes);
  const labelClass = `truncate text-sm font-medium ${collapsed("sr-only")}`;
  const itemBase = `flex h-11 w-full items-center gap-3 rounded-full px-3.5 text-base-content/60 transition-colors hover:bg-base-200 hover:text-base-content ${collapsed(
    "mx-auto size-10 justify-center px-0",
  )}`;

  const showTip = useCallback((label: string | null, target?: HTMLElement) => {
    if (!label || !target) {
      setTip(null);
      return;
    }
    const rect = target.getBoundingClientRect();
    setTip({ label, top: rect.top + rect.height / 2, left: rect.right + 10 });
  }, []);
  const onTip = expanded ? undefined : showTip;

  function logout() {
    clearSession();
    router.push("/");
  }

  return (
    <>
      <aside
        id="portal-sidebar"
        className={`sticky top-0 hidden h-dvh shrink-0 flex-col gap-3 py-4 pl-4 transition-[width] md:flex ${
          expanded ? "w-64" : "w-[5.25rem]"
        }`}
      >
        <div className={`${panel} flex items-center ${collapsed("justify-center")}`}>
          <Link href={home} className="flex min-w-0 items-center gap-2.5" aria-label={`${roleLabel} home`}>
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-content">
              <Truck className="size-5" aria-hidden />
            </span>
            <span className={`flex flex-col leading-tight ${collapsed("hidden")}`}>
              <span className="text-lg font-semibold tracking-tight whitespace-nowrap">Ethio Load</span>
              <span className="text-[10px] font-semibold tracking-wider text-base-content/50 uppercase">
                {roleLabel}
              </span>
            </span>
          </Link>
        </div>

        <nav
          aria-label={roleLabel}
          onScroll={() => setTip(null)}
          className={`${panel} min-h-0 flex-1 overflow-x-hidden overflow-y-auto py-3 ${collapsed(
            "py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          )}`}
        >
          <ul className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isActive(item);
              const Icon = item.icon;
              return (
                <SidebarItem key={item.href} label={item.label} onTip={onTip}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`${itemBase} ${active ? activeClass : ""}`}
                  >
                    <Icon className="size-5 shrink-0" aria-hidden />
                    <span className={labelClass}>{item.label}</span>
                  </Link>
                </SidebarItem>
              );
            })}
          </ul>
        </nav>

        <ul className={`${panel} flex flex-col gap-1`}>
          <SidebarItem label={expanded ? "Collapse sidebar" : "Expand sidebar"} onTip={onTip}>
            <button
              type="button"
              className={itemBase}
              aria-expanded={expanded}
              aria-controls="portal-sidebar"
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
              href={settingsPage.href}
              aria-current={onSettings ? "page" : undefined}
              className={`${itemBase} ${onSettings ? activeClass : ""}`}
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

      {/* Only the collapsed rail hides labels. */}
      <RailTooltip tip={expanded ? null : tip} />
    </>
  );
}
