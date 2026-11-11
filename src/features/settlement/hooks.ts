"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listCharges, listPayouts, recordCharge, recordPayout } from "./api";
import type { RecordPaymentInput } from "./types";

export function usePayouts(params: { status?: "unpaid" | "partial" | "paid"; take?: number } = {}) {
  return useQuery({
    queryKey: ["settlement", "payouts", params],
    queryFn: () => listPayouts({ ...params, take: params.take ?? 100 }),
  });
}

export function useCharges(params: { status?: "unpaid" | "partial" | "paid"; take?: number } = {}) {
  return useQuery({
    queryKey: ["settlement", "charges", params],
    queryFn: () => listCharges({ ...params, take: params.take ?? 100 }),
  });
}

export function useRecordPayout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: RecordPaymentInput }) =>
      recordPayout(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settlement", "payouts"] });
      qc.invalidateQueries({ queryKey: ["settlement", "charges"] });
    },
  });
}

export function useRecordCharge() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: RecordPaymentInput }) =>
      recordCharge(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settlement", "payouts"] });
      qc.invalidateQueries({ queryKey: ["settlement", "charges"] });
    },
  });
}