import { Toggle } from "@/components/ui/toggle";
import { sampleMarketplace as s } from "../sample-data";
import { SettingRow, SettingsSection, UnitInput } from "./settings-section";

export function MarketplaceSettings() {
  return (
    <SettingsSection
      title="Loads & quotes"
      description="Rules for open competition: every broker on a load's lane can quote; the shipper accepts one."
    >
      <SettingRow
        label="Quote window"
        description="How long a posted load stays open for broker quotes."
        htmlFor="quoteWindowHours"
      >
        <UnitInput id="quoteWindowHours" name="quoteWindowHours" unit="hours" min={1} defaultValue={s.quoteWindowHours} />
      </SettingRow>
      <SettingRow label="Quote validity" description="A quote expires if the shipper doesn't act on it." htmlFor="quoteValidityHours">
        <UnitInput id="quoteValidityHours" name="quoteValidityHours" unit="hours" min={1} defaultValue={s.quoteValidityHours} />
      </SettingRow>
      <SettingRow label="Max quotes per load" htmlFor="maxQuotesPerLoad">
        <UnitInput id="maxQuotesPerLoad" name="maxQuotesPerLoad" unit="quotes" min={1} defaultValue={s.maxQuotesPerLoad} />
      </SettingRow>
      <SettingRow label="Minimum load weight" htmlFor="minLoadWeightQ">
        <UnitInput id="minLoadWeightQ" name="minLoadWeightQ" unit="q" min={1} defaultValue={s.minLoadWeightQ} />
      </SettingRow>
      <SettingRow
        label="Auto-cancel unquoted loads"
        description="Cancel a load nobody quoted on after this many days."
        htmlFor="autoCancelUnquotedDays"
      >
        <UnitInput id="autoCancelUnquotedDays" name="autoCancelUnquotedDays" unit="days" min={1} defaultValue={s.autoCancelUnquotedDays} />
      </SettingRow>
      <SettingRow label="Require cargo photos" description="Shippers must add at least one photo when posting." htmlFor="requireLoadPhotos">
        <Toggle id="requireLoadPhotos" name="requireLoadPhotos" defaultChecked={s.requireLoadPhotos} />
      </SettingRow>
      <SettingRow label="Allow counter-offers" description="Shippers can counter a broker's quote once." htmlFor="allowCounterOffers">
        <Toggle id="allowCounterOffers" name="allowCounterOffers" defaultChecked={s.allowCounterOffers} />
      </SettingRow>
    </SettingsSection>
  );
}
