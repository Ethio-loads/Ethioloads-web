import { apiClient } from "@/lib/api-client";
import type {
  AdminCarriersResponse,
  CarrierOption,
  CreateTripInput,
  Trip,
  TripResponse,
  TripsListParams,
  TripsListResponse,
} from "./types";

export async function listTrips(params: TripsListParams = {}): Promise<TripsListResponse> {
  const { data } = await apiClient.get<TripsListResponse>("/trips", { params });
  return data;
}

export async function getTrip(id: string): Promise<Trip> {
  const { data } = await apiClient.get<TripResponse>(`/trips/${id}`);
  return data.data;
}

/** POST /trips returns the same role-scoped trip as GET /trips/:id. */
export async function createTrip(input: CreateTripInput): Promise<Trip> {
  const { data } = await apiClient.post<TripResponse>("/trips", input);
  return data.data;
}

/**
 * Active carriers for the admin's "create for" picker. GET /admin/carriers is
 * admin-only, and the backend only accepts trips for active carriers.
 */
export async function listCarrierOptions(): Promise<CarrierOption[]> {
  const { data } = await apiClient.get<AdminCarriersResponse>("/admin/carriers", {
    params: { status: "active", take: 100 },
  });
  return data.data
    .filter((row) => row.user.active)
    .map((row) => ({ id: row.user.id, name: row.user.name, phone: row.user.phone }));
}
