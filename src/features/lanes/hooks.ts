"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createLane, listLanes, setLaneActive, updateLane } from "./api";
import type { CreateLaneInput, UpdateLaneInput } from "./types";

const LANES_KEY = ["lanes"] as const;

export function useLanes() {
  return useQuery({
    queryKey: LANES_KEY,
    queryFn: () => listLanes({ take: 100 }),
  });
}

// Every lane change refreshes the list so the row updates immediately.
function useLaneMutation<TArgs, TResult>(mutationFn: (args: TArgs) => Promise<TResult>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: LANES_KEY }),
  });
}

export function useCreateLane() {
  return useLaneMutation((input: CreateLaneInput) => createLane(input));
}

export function useUpdateLane() {
  return useLaneMutation(({ id, input }: { id: string; input: UpdateLaneInput }) =>
    updateLane(id, input),
  );
}

export function useSetLaneActive() {
  return useLaneMutation(({ id, active }: { id: string; active: boolean }) =>
    setLaneActive(id, active),
  );
}
