import { Toggle } from "@/components/ui/toggle";
import { sampleVerification as s } from "../sample-data";
import { SettingRow, SettingsSection, UnitInput } from "./settings-section";

const docLabels: Record<string, string> = {
  trade_license: "Trade license",
  tin_certificate: "TIN certificate",
  kebele_id: "Kebele / national ID",
  vehicle_libre: "Vehicle libre (ownership)",
  insurance: "Insurance certificate",
  driver_license: "Driver's license",
  cross_border_permit: "Cross-border permit (Djibouti)",
};

function DocToggles({ prefix, docs }: { prefix: string; docs: Record<string, boolean> }) {
  return (
    <div className="flex flex-col gap-2">
      {Object.entries(docs).map(([doc, required]) => (
        <Toggle
          key={doc}
          name={`${prefix}.${doc}`}
          label={docLabels[doc] ?? doc}
          defaultChecked={required}
          className="toggle-sm"
        />
      ))}
    </div>
  );
}

export function VerificationSettings() {
  return (
    <div className="flex flex-col gap-5">
      <SettingsSection title="Onboarding & documents" description="What partners must upload before they can trade.">
        <SettingRow
          label="Auto-approve brokers"
          description="Off: new brokers wait in the pending queue for an admin."
          htmlFor="autoApproveBrokers"
        >
          <Toggle id="autoApproveBrokers" name="autoApproveBrokers" defaultChecked={s.autoApproveBrokers} />
        </SettingRow>
        <SettingRow label="Required broker documents">
          <DocToggles prefix="brokerDocs" docs={s.brokerDocs} />
        </SettingRow>
        <SettingRow label="Required carrier documents">
          <DocToggles prefix="carrierDocs" docs={s.carrierDocs} />
        </SettingRow>
        <SettingRow
          label="Document expiry warning"
          description="Raise a verification alert this many days before a document expires."
          htmlFor="documentExpiryWarningDays"
        >
          <UnitInput
            id="documentExpiryWarningDays"
            name="documentExpiryWarningDays"
            unit="days"
            min={1}
            defaultValue={s.documentExpiryWarningDays}
          />
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="Phone OTP sign-in" description="Used by brokers, shippers and carriers.">
        <SettingRow label="Code length" htmlFor="otpLength">
          <UnitInput id="otpLength" name="otpLength" unit="digits" min={4} max={8} defaultValue={s.otpLength} />
        </SettingRow>
        <SettingRow label="Code expires after" htmlFor="otpExpiryMinutes">
          <UnitInput id="otpExpiryMinutes" name="otpExpiryMinutes" unit="min" min={1} defaultValue={s.otpExpiryMinutes} />
        </SettingRow>
        <SettingRow label="Resend cooldown" htmlFor="otpResendSeconds">
          <UnitInput id="otpResendSeconds" name="otpResendSeconds" unit="sec" min={10} defaultValue={s.otpResendSeconds} />
        </SettingRow>
        <SettingRow label="Max wrong attempts" description="The code is invalidated after this many tries." htmlFor="otpMaxAttempts">
          <UnitInput id="otpMaxAttempts" name="otpMaxAttempts" unit="tries" min={1} defaultValue={s.otpMaxAttempts} />
        </SettingRow>
      </SettingsSection>
    </div>
  );
}
