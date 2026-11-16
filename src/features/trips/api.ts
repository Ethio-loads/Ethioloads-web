import { apiClient } from "@/lib/api-client";
import type {
  AdminCarriersResponse,
  AllocateLoadInput,
  CarrierOption,
  CreateTripInput,
  PullOffLoadInput,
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

export async function allocateLoad({ tripId, loadId }: AllocateLoadInput): Promise<Trip> {
  const { data } = await apiClient.post<TripResponse>(`/trips/${tripId}/allocate`, { loadId });
  return data.data;
}

export async function pullOffLoad({ tripId, loadId, note }: PullOffLoadInput): Promise<Trip> {
  const { data } = await apiClient.post<TripResponse>(`/trips/${tripId}/pull-off`, {
    loadId,
    ...(note ? { note } : {}),
  });
  return data.data;
}

/** A6: creates the carrier payout, freezes the trip, moves its loads to dispatched. */
export async function dispatchTrip(tripId: string): Promise<Trip> {
  const { data } = await apiClient.post<TripResponse>(`/trips/${tripId}/dispatch`);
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
