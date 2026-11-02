export type Lane = {
  id: string;
  originCity: string;
  destinationCity: string;
  distanceKm: number | null;
  corridor: string | null;
  active: boolean;
};

export type LanesListResponse = {
  data: Lane[];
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