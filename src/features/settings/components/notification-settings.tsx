import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { sampleNotifications as s } from "../sample-data";
import { SettingRow, SettingsSection } from "./settings-section";

export function NotificationSettings() {
  return (
    <div className="flex flex-col gap-5">
      <SettingsSection title="SMS gateway" description="Sends OTP codes and status updates.">
        <SettingRow label="Provider" htmlFor="smsProvider">
          <Select
            id="smsProvider"
            name="smsProvider"
            defaultValue={s.smsProvider}
            options={[
              { value: "afromessage", label: "AfroMessage" },
              { value: "geezsms", label: "GeezSMS" },
            ]}
          />
        </SettingRow>
        <SettingRow label="Sender ID" description="Up to 11 characters, as registered with the provider." htmlFor="senderId">
          <Input id="senderId" name="senderId" maxLength={11} defaultValue={s.senderId} className="font-mono" />
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="SMS events" description="Which status changes send an SMS to the parties involved.">
        {Object.entries(s.events).map(([event, config]) => (
          <SettingRow key={event} label={config.label} htmlFor={`event-${event}`}>
            <Toggle id={`event-${event}`} name={`events.${event}`} defaultChecked={config.sms} />
          </SettingRow>
        ))}
      </SettingsSection>

      <SettingsSection title="Staff digest">
        <SettingRow label="Daily operations digest" description="Summary of new loads, exceptions and pending approvals." htmlFor="dailyDigest">
          <Toggle id="dailyDigest" name="dailyDigest" defaultChecked={s.dailyDigest} />
        </SettingRow>
        <SettingRow label="Send digest to" htmlFor="adminDigestEmail">
          <Input id="adminDigestEmail" name="adminDigestEmail" type="email" defaultValue={s.adminDigestEmail} />
        </SettingRow>
      </SettingsSection>
    </div>
  );
}
