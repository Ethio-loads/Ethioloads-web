"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listCarriers, setCarrierStatus } from "./api";
import type { CarrierStatus, ListCarriersParams } from "./types";

const CARRIERS_KEY = (params?: ListCarriersParams) =>
  ["carriers", params] as const;

export function useCarriers(params: ListCarriersParams = {}) {
  return useQuery({
    queryKey: CARRIERS_KEY(params),
    queryFn: () => listCarriers(params),
  });
}

export function useSetCarrierStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: CarrierStatus }) =>
      setCarrierStatus(userId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["carriers"] });
    },
  });
}