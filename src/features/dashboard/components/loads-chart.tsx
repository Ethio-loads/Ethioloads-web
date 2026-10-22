"use client";

import { useState } from "react";
import { BarChart } from "@/components/data-display/bar-chart";
import { Tabs } from "@/components/layout/tabs";
import { Card } from "@/components/ui/card";
import { sampleLoadsByPeriod, type Period } from "../sample-data";

const periodTabs = [
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
];

export function LoadsChart() {
  const [period, setPeriod] = useState<Period>("week");
  const data = sampleLoadsByPeriod[period];
  const peak = data.reduce((best, d) => (d.value > best.value ? d : best), data[0]);

  return (
    <Card
      variant="neutral"
      title="Loads posted"
      actions={
        <Tabs
          variant="segmented"
          tabs={periodTabs}
          value={period}
          onChange={(value) => setPeriod(value as Period)}
        />
      }
    >
      <BarChart data={data} highlight={peak?.label} label={`Loads posted per ${period}`} />
    </Card>
  );
}