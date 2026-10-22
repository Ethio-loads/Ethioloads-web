"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { sampleFees as s } from "../sample-data";
import { SettingRow, SettingsSection, UnitInput } from "./settings-section";

const methodLabels: Record<keyof typeof s.methods, string> = {
  cash: "Cash",
  telebirr: "telebirr",
  bank: "Bank transfer",
};

export function FeeSettings() {
  const [feeType, setFeeType] = useState(s.feeType);

  return (
    <div className="flex flex-col gap-5">
      <SettingsSection
        title="Platform fee"
        description="Charged to the broker on each allocation, on top of their cost share. Brokers keep their own margin."
      >
        <SettingRow label="Fee type" htmlFor="feeType">
          <Select
            id="feeType"
            name="feeType"
            value={feeType}
            onChange={(e) => setFeeType(e.target.value)}
            options={[
              { value: "percent", label: "Percent of cost share" },
              { value: "per_quintal", label: "Flat per quintal" },
            ]}
          />
        </SettingRow>
        {feeType === "percent" ? (
          <SettingRow label="Fee rate" htmlFor="feePercent">
            <UnitInput id="feePercent" name="feePercent" unit="%" step={0.1} min={0} defaultValue={s.feePercent} />
          </SettingRow>
        ) : (
          <SettingRow label="Fee per quintal" htmlFor="feePerQuintal">
            <UnitInput id="feePerQuintal" name="feePerQuintal" unit="ETB / q" min={0} defaultValue={s.feePerQuintal} />
          </SettingRow>
        )}
        <SettingRow label="Minimum fee per allocation" htmlFor="minFeeEtb">
          <UnitInput id="minFeeEtb" name="minFeeEtb" unit="ETB" min={0} defaultValue={s.minFeeEtb} />
        </SettingRow>
        <SettingRow label="VAT" description="Added to the platform fee on broker charges." htmlFor="vatPercent">
          <UnitInput id="vatPercent" name="vatPercent" unit="%" min={0} defaultValue={s.vatPercent} />
        </SettingRow>
      </SettingsSection>

      <SettingsSection
        title="Settlement"
        description="Money is recorded only; payments happen outside the platform and staff confirm them here."
      >
        <SettingRow label="Carrier payout" description="One payout per trip, created at dispatch." htmlFor="payoutCycle">
          <Select
            id="payoutCycle"
            name="payoutCycle"
            defaultValue={s.payoutCycle}
            options={[
              { value: "per_trip", label: "After each delivered trip" },
              { value: "weekly", label: "Weekly batch" },
            ]}
          />
        </SettingRow>
        <SettingRow label="Accepted payment methods">
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {(Object.keys(methodLabels) as (keyof typeof s.methods)[]).map((method) => (
              <Toggle
                key={method}
                name={`methods.${method}`}
                label={methodLabels[method]}
                defaultChecked={s.methods[method]}
                className="toggle-sm"
              />
            ))}
          </div>
        </SettingRow>
        <SettingRow label="Platform bank" htmlFor="bankName">
          <Input id="bankName" name="bankName" defaultValue={s.bankName} />
        </SettingRow>
        <SettingRow label="Account number" description="Shown to brokers when they pay a charge." htmlFor="bankAccount">
          <Input id="bankAccount" name="bankAccount" defaultValue={s.bankAccount} className="font-mono" />
        </SettingRow>
      </SettingsSection>
    </div>
  );
}
