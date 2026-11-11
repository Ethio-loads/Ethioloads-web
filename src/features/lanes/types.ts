export type Lane = {
  id: string;
  originCity: string;
  destinationCity: string;
  distanceKm: number | null;
  corridor: string | null;
  active: boolean;
  /** Loads and trips that point at this lane (any status) */
  loadCount: number;
  tripCount: number;
};

export type LanesListResponse = {
  data: Lane[];
  total: number;
  take: number;
  skip: number;
};

export type CreateLaneInput = {
  originCity: string;
  destinationCity: string;
  distanceKm: number | undefined;
  corridor: string | null;
  active?: boolean;
};

export type CreateLaneResponse = {
  data: Lane;
};

/** Only the fields being changed; null clears distance / corridor. */
export type UpdateLaneInput = Partial<{
  originCity: string;
  destinationCity: string;
  distanceKm: number | null;
  corridor: string | null;
}>;

export type SetLaneActiveResponse = {
  data: Lane;
  /** Work still on the lane, which carries on after deactivation */
  stillRunning: { openLoads: number; activeTrips: number };
};
