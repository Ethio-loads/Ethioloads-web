"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  listBrokers,
  approveBroker,
  suspendBroker,
  reactivateBroker,
} from "./api";
import type { BrokerStatus, ListBrokersParams } from "./types";

const BROKERS_KEY = (params?: ListBrokersParams) =>
  ["brokers", params] as const;

export function useBrokers(params: ListBrokersParams = {}) {
  return useQuery({
    queryKey: BROKERS_KEY(params),
    queryFn: () => listBrokers(params),
  });
}

function invalidateAll(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ["brokers"] });
}

export function useApproveBroker() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => approveBroker(id),
    onSuccess: () => invalidateAll(queryClient),
  });
}

export function useSuspendBroker() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => suspendBroker(id),
    onSuccess: () => invalidateAll(queryClient),
  });
}

export function useReactivateBroker() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reactivateBroker(id),
    onSuccess: () => invalidateAll(queryClient),
  });
}

export type { BrokerStatus };