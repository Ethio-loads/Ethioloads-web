import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { sampleGeneral as s } from "../sample-data";
import { SettingRow, SettingsSection } from "./settings-section";

export function GeneralSettings() {
  return (
    <div className="flex flex-col gap-5">
      <SettingsSection title="Platform profile" description="Shown on SMS messages, receipts and the apps.">
        <SettingRow label="Platform name" htmlFor="platformName">
          <Input id="platformName" name="platformName" defaultValue={s.platformName} />
        </SettingRow>
        <SettingRow label="Support phone" description="Shippers and carriers call this number." htmlFor="supportPhone">
          <Input id="supportPhone" name="supportPhone" type="tel" defaultValue={s.supportPhone} />
        </SettingRow>
        <SettingRow label="Support email" htmlFor="supportEmail">
          <Input id="supportEmail" name="supportEmail" type="email" defaultValue={s.supportEmail} />
        </SettingRow>
        <SettingRow label="Office address" htmlFor="officeAddress">
          <Input id="officeAddress" name="officeAddress" defaultValue={s.officeAddress} />
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="Regional" description="How dates, times and amounts are shown.">
        <SettingRow label="Time zone" htmlFor="timezone">
          <Select
            id="timezone"
            name="timezone"
            defaultValue={s.timezone}
            options={[{ value: "Africa/Addis_Ababa", label: "East Africa Time (UTC+3)" }]}
          />
        </SettingRow>
        <SettingRow label="Calendar" description="Ethiopian calendar dates are shown next to Gregorian ones." htmlFor="calendar">
          <Select
            id="calendar"
            name="calendar"
            defaultValue={s.calendar}
            options={[
              { value: "gregorian", label: "Gregorian" },
              { value: "ethiopian", label: "Ethiopian (ዓ.ም)" },
              { value: "both", label: "Both" },
            ]}
          />
        </SettingRow>
        <SettingRow label="Default language" htmlFor="language">
          <Select
            id="language"
            name="language"
            defaultValue={s.language}
            options={[
              { value: "en", label: "English" },
              { value: "am", label: "አማርኛ (Amharic)" },
              { value: "om", label: "Afaan Oromoo" },
            ]}
          />
        </SettingRow>
        <SettingRow label="Currency & weight unit" description="Fixed for the platform.">
          <div className="flex flex-wrap gap-2">
            <span className="badge badge-ghost">ETB</span>
            <span className="badge badge-ghost">Quintal (q) = 100 kg</span>
          </div>
        </SettingRow>
      </SettingsSection>
    </div>
  );
}
