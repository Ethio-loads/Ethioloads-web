import { Card } from "@/components/ui/card";
import { sampleCheckpoints } from "../sample-data";

export function CheckpointStatus() {
  return (
    <Card title="Corridor checkpoints" subtitle="Border posts, dry ports & weighbridges">
      <ul className="flex flex-col gap-2">
        {sampleCheckpoints.map((point) => (
          <li
            key={point.id}
            className="flex items-center justify-between gap-3 rounded-box bg-base-200 px-4 py-3 text-sm"
          >
            <span className="flex items-center gap-2">
              <span
                className={`status ${point.state === "clear" ? "status-success" : "status-warning"}`}
                aria-label={point.state === "clear" ? "Clear" : "Slow"}
              />
              {point.name}
            </span>
            <span
              className={`text-xs ${point.state === "clear" ? "text-base-content/60" : "font-medium text-warning"}`}
            >
              {point.detail}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
