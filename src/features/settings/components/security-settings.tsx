import { Toggle } from "@/components/ui/toggle";
import { sampleSecurity as s } from "../sample-data";
import { SettingRow, SettingsSection, UnitInput } from "./settings-section";

export function SecuritySettings() {
  return (
    <div className="flex flex-col gap-5">
      <SettingsSection title="Staff sign-in" description="Password rules and sessions for admins and agents.">
        <SettingRow label="Minimum password length" htmlFor="passwordMinLength">
          <UnitInput id="passwordMinLength" name="passwordMinLength" unit="chars" min={8} defaultValue={s.passwordMinLength} />
        </SettingRow>
        <SettingRow
          label="Require strong passwords"
          description="Mix of upper and lower case, numbers and symbols."
          htmlFor="requireStrongPassword"
        >
          <Toggle id="requireStrongPassword" name="requireStrongPassword" defaultChecked={s.requireStrongPassword} />
        </SettingRow>
        <SettingRow label="Lock after failed attempts" htmlFor="maxLoginAttempts">
          <UnitInput id="maxLoginAttempts" name="maxLoginAttempts" unit="tries" min={1} defaultValue={s.maxLoginAttempts} />
        </SettingRow>
        <SettingRow label="Session length" description="Staff must sign in again after this." htmlFor="sessionHours">
          <UnitInput id="sessionHours" name="sessionHours" unit="hours" min={1} defaultValue={s.sessionHours} />
        </SettingRow>
        <SettingRow label="Idle logout" htmlFor="idleLogoutMinutes">
          <UnitInput id="idleLogoutMinutes" name="idleLogoutMinutes" unit="min" min={5} defaultValue={s.idleLogoutMinutes} />
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="Audit log">
        <SettingRow
          label="Keep audit records for"
          description="Every approval, allocation, dispatch and payment is logged with who did it."
          htmlFor="auditRetentionDays"
        >
          <UnitInput id="auditRetentionDays" name="auditRetentionDays" unit="days" min={90} defaultValue={s.auditRetentionDays} />
        </SettingRow>
      </SettingsSection>
    </div>
  );
}
