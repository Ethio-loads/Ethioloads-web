import { apiClient } from "@/lib/api-client";
import type {
  ChargesListResponse,
  PayoutRow,
  PayoutsListResponse,
  RecordPaymentInput,
} from "./types";

export async function listPayouts(params: {
  status?: "unpaid" | "partial" | "paid";
  take?: number;
  skip?: number;
} = {}): Promise<PayoutsListResponse> {
  const { data } = await apiClient.get<PayoutsListResponse>("/settlement/payouts", { params });
  return data;
}

export async function listCharges(params: {
  status?: "unpaid" | "partial" | "paid";
  take?: number;
  skip?: number;
} = {}): Promise<ChargesListResponse> {
  const { data } = await apiClient.get<ChargesListResponse>("/settlement/charges", { params });
  return data;
}

export async function recordPayout(id: string, input: RecordPaymentInput): Promise<PayoutRow> {
  const { data } = await apiClient.patch<{ data: PayoutRow }>(
    `/settlement/payouts/${id}`,
    input,
  );
  return data.data;
}

export async function recordCharge(
  id: string,
  input: RecordPaymentInput,
): Promise<ChargesListResponse["data"][number]> {
  const { data } = await apiClient.patch<{ data: ChargesListResponse["data"][number] }>(
    `/settlement/charges/${id}`,
    input,
  );
  return data.data;
}