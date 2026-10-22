"use client";

import { useState, type ComponentType } from "react";
import {
  Bell,
  Lock,
  Package,
  Palette,
  Receipt,
  Settings2,
  ShieldCheck,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Tabs } from "@/components/layout/tabs";
import { AppearanceSettings } from "./appearance-settings";
import { FeeSettings } from "./fee-settings";
import { GeneralSettings } from "./general-settings";
import { MarketplaceSettings } from "./marketplace-settings";
import { NotificationSettings } from "./notification-settings";
import { SecuritySettings } from "./security-settings";
import { TeamSettings } from "./team-settings";
import { TripSettings } from "./trip-settings";
import { VerificationSettings } from "./verification-settings";

const sections: { value: string; label: string; icon: LucideIcon; panel: ComponentType }[] = [
  { value: "general", label: "General", icon: Settings2, panel: GeneralSettings },
  { value: "appearance", label: "Appearance", icon: Palette, panel: AppearanceSettings },
  { value: "marketplace", label: "Loads & quotes", icon: Package, panel: MarketplaceSettings },
  { value: "trips", label: "Trips & dispatch", icon: Truck, panel: TripSettings },
  { value: "fees", label: "Fees & settlement", icon: Receipt, panel: FeeSettings },
  { value: "verification", label: "Verification", icon: ShieldCheck, panel: VerificationSettings },
  { value: "notifications", label: "Notifications", icon: Bell, panel: NotificationSettings },
  { value: "team", label: "Team & roles", icon: Users, panel: TeamSettings },
  { value: "security", label: "Security", icon: Lock, panel: SecuritySettings },
];

const tabs = sections.map(({ value, label, icon: Icon }) => ({
  value,
  label: (
    <span className="flex items-center gap-1.5 whitespace-nowrap">
      <Icon className="size-4" aria-hidden />
      {label}
    </span>
  ),
}));

export function SettingsView() {
  const [tab, setTab] = useState(sections[0].value);
  const Panel = sections.find((s) => s.value === tab)!.panel;

  return (
    <div className="min-w-0">
      <Tabs tabs={tabs} value={tab} onChange={setTab}>
        {/* key: remount so each tab's form starts from its saved values */}
        <div key={tab} className="max-w-4xl">
          <Panel />
        </div>
      </Tabs>
    </div>
  );
}
