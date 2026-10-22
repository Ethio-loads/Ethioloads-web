import Link from "next/link";
import { BellRing, Clock, Landmark, ShieldCheck, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { sampleAlerts, type AlertKind } from "../sample-data";

const kindStyle: Record<AlertKind, { icon: LucideIcon; border: string; tone: string; button: string }> = {
  dispatch: { icon: Clock, border: "border-warning", tone: "text-warning", button: "btn-warning" },
  verification: { icon: ShieldCheck, border: "border-info", tone: "text-info", button: "btn-info" },
  settlement: { icon: Landmark, border: "border-success", tone: "text-success", button: "btn-success" },
};

export function OperationalAlerts() {
  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          <BellRing className="size-4 text-warning" aria-hidden />
          Operational alerts
        </span>
      }
      actions={<span className="badge badge-error badge-soft badge-sm">{sampleAlerts.length} open</span>}
    >
      <ul className="flex flex-col gap-3">
        {sampleAlerts.map((alert) => {
          const style = kindStyle[alert.kind];
          const Icon = style.icon;
          return (
            <li key={alert.id} className={`rounded-box border-l-4 bg-base-200 p-4 ${style.border}`}>
              <div className="flex items-start justify-between gap-2">
                <p className="flex items-center gap-2 text-sm font-medium">
                  <Icon className={`size-4 shrink-0 ${style.tone}`} aria-hidden />
                  {alert.title}
                </p>
                <span className="badge badge-ghost badge-sm shrink-0">{alert.tag}</span>
              </div>
              <p className="mt-2 text-sm text-base-content/70">{alert.body}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-base-content/60">{alert.meta}</span>
                <Link href={alert.action.href} className={`btn btn-xs ${style.button}`}>
                  {alert.action.label}
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
