"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createComms, listComms } from "./api";
import type { CreateCommsInput } from "./types";

const commsKey = (loadId: string) => ["comms", loadId] as const;

export function useLoadComms(loadId: string) {
  return useQuery({
    queryKey: commsKey(loadId),
    queryFn: () => listComms(loadId),
  });
}

export function useCreateComms(loadId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCommsInput) => createComms(loadId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: commsKey(loadId) }),
  });
}
