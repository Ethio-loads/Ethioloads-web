"use client";

import { useQuery } from "@tanstack/react-query";
import { listShippers } from "./api";
import type { ListShippersParams } from "./types";

export function useShippers(params: ListShippersParams = {}) {
  return useQuery({
    queryKey: ["shippers", params],
    queryFn: () => listShippers(params),
  });
}