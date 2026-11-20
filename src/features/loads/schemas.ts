import { z } from "zod";

// loads.weight_quintal is DECIMAL(8,2): at most 6 digits before the point.
const weight = z
  .string()
  .trim()
  .regex(/^\d{1,6}(\.\d{1,2})?$/, "Enter a weight in quintals, e.g. 120 or 85.5")
  .refine((v) => Number(v) > 0, "Weight must be more than 0");

export const newLoadSchema = z.object({
  // Filled from the picker for admins, from the session for shippers.
  shipperId: z.string().min(1, "Choose a shipper"),
  laneId: z.string().min(1, "Choose a lane"),
  cargoDescription: z.string().trim().min(1, "Describe the cargo").max(500),
  cargoType: z.string().trim().max(120),
  weightQuintal: weight,
});

export type NewLoadFormValues = z.infer<typeof newLoadSchema>;
