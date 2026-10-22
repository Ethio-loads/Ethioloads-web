"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { login, register } from "./api";
import { saveSession } from "./session";
import type { AuthResponse } from "./types";

function useAuthSuccess() {
  const router = useRouter();
  return (data: AuthResponse) => {
    saveSession(data);
    router.push("/dashboard");
  };
}

export function useLogin() {
  return useMutation({ mutationFn: login, onSuccess: useAuthSuccess() });
}

export function useRegister() {
  return useMutation({ mutationFn: register, onSuccess: useAuthSuccess() });
}
