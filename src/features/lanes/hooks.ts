"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createLane, listLanes } from "./api";
import type { CreateLaneInput } from "./types";

const LANES_KEY = ["lanes"] as const;

export function useLanes() {
  return useQuery({
    queryKey: LANES_KEY,
    queryFn: () => listLanes({ take: 100 }),
  });
}

export function useCreateLane() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateLaneInput) => createLane(input),
    onSuccess: () => {
      // Refresh the list so the new row appears immediately.
      queryClient.invalidateQueries({ queryKey: LANES_KEY });
    },
  });
}