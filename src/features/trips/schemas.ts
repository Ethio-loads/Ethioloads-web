import { z } from "zod";

/**
 * Today's date (YYYY-MM-DD) in Ethiopia (UTC+3, no daylight saving). Matches
 * the backend rule that a trip may not depart before today in Addis Ababa.
 */
export function addisToday(now = new Date()): string {
  return new Date(now.getTime() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** Add whole days to a YYYY-MM-DD date. */
export function addDays(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/** API dates arrive as ISO timestamps; trips compare by calendar day. */
export const dayOf = (iso: string) => iso.slice(0, 10);

// trips.capacity_quintal is DECIMAL(8,2): at most 6 digits before the point.
const capacity = z
  .string()
  .trim()
  .regex(/^\d{1,6}(\.\d{1,2})?$/, "Enter the capacity in quintals, e.g. 300 or 250.5")
  .refine((v) => Number(v) > 0, "Capacity must be more than 0");

// trips.rate_per_quintal is DECIMAL(10,2): at most 8 digits before the point.
const rate = z
  .string()
  .trim()
  .regex(/^\d{1,8}(\.\d{1,2})?$/, "Enter the rate in ETB per quintal, e.g. 400")
  .refine((v) => Number(v) > 0, "Rate must be more than 0");

export const newTripSchema = z.object({
  // Picked by admins; filled from the session for a carrier (and not sent).
  carrierId: z.string().min(1, "Choose a carrier"),
  laneId: z.string().min(1, "Choose a lane"),
  truckPlate: z.string().trim().min(1, "Enter the truck plate").max(40),
  truckType: z.string().trim().max(120),
  capacityQuintal: capacity,
  departureDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the departure date")
    .refine((d) => d >= addisToday(), "Departure date cannot be in the past"),
  ratePerQuintal: rate,
});

export type NewTripFormValues = z.infer<typeof newTripSchema>;
