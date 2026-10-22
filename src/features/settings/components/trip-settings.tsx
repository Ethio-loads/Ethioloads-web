import { Lock } from "lucide-react";
import { Select } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { sampleTrips as s } from "../sample-data";
import { SettingRow, SettingsSection, UnitInput } from "./settings-section";

export function TripSettings() {
  return (
    <div className="flex flex-col gap-5">
      <SettingsSection title="Capacity & consolidation" description="Limits for carrier trips and broker allocations.">
        <SettingRow label="Default truck capacity" description="Pre-filled when a carrier posts a trip." htmlFor="defaultCapacityQ">
          <UnitInput id="defaultCapacityQ" name="defaultCapacityQ" unit="q" min={1} defaultValue={s.defaultCapacityQ} />
        </SettingRow>
        <SettingRow label="Maximum trip capacity" description="Upper limit a carrier can declare." htmlFor="maxCapacityQ">
          <UnitInput id="maxCapacityQ" name="maxCapacityQ" unit="q" min={1} defaultValue={s.maxCapacityQ} />
        </SettingRow>
        <SettingRow label="Overbooking" description="Allocations can never exceed a trip's remaining capacity.">
          <span className="badge badge-ghost gap-1">
            <Lock className="size-3" aria-hidden />
            Always blocked
          </span>
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="Dispatch" description="When and by whom a trip can leave.">
        <SettingRow label="Who can dispatch" htmlFor="dispatchBy">
          <Select
            id="dispatchBy"
            name="dispatchBy"
            defaultValue={s.dispatchBy}
            options={[
              { value: "carrier_or_admin", label: "Carrier or admin" },
              { value: "admin", label: "Admin only" },
            ]}
          />
        </SettingRow>
        <SettingRow
          label="Minimum fill to dispatch"
          description="Warn before dispatching a trip below this fill level."
          htmlFor="minFillPercentToDispatch"
        >
          <UnitInput
            id="minFillPercentToDispatch"
            name="minFillPercentToDispatch"
            unit="%"
            min={0}
            max={100}
            defaultValue={s.minFillPercentToDispatch}
          />
        </SettingRow>
        <SettingRow label="Freeze trip after dispatch" description="Allocations and carrier payout are locked once dispatched.">
          <span className="badge badge-ghost gap-1">
            <Lock className="size-3" aria-hidden />
            Always on
          </span>
        </SettingRow>
        <SettingRow
          label="Pull loads after departure date"
          description="Brokers may take a load off a trip that missed its departure date (load returns to booked)."
          htmlFor="allowPullAfterDeparture"
        >
          <Toggle id="allowPullAfterDeparture" name="allowPullAfterDeparture" defaultChecked={s.allowPullAfterDeparture} />
        </SettingRow>
        <SettingRow label="Grace period before pulling" htmlFor="pullGraceHours">
          <UnitInput id="pullGraceHours" name="pullGraceHours" unit="hours" min={0} defaultValue={s.pullGraceHours} />
        </SettingRow>
      </SettingsSection>
    </div>
  );
}
