"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { registerBroker as registerBrokerApi,verifyBrokerOtp as verifyBrokerOtpApi, login as loginApi, me as meApi, changePassword as changePasswordApi } from "./api";
import { homeFor } from "@/config/navigation-portal";
import { clearSession, saveSession } from "./session";
import type { LoginInput } from "./schemas";



export function useLogin() {
  const router = useRouter();
  return useMutation({
    mutationFn: async (input: LoginInput) => {
      const { token } = await loginApi(input);
      // Persist token before /auth/me so the interceptor can attach it.
      localStorage.setItem("ethio_load_token", token);
      const user = await meApi();
      return { token, user };
    },
    onSuccess: (data) => {
      saveSession({ token: data.token, user: data.user });
      // Brokers, shippers and carriers have their own portals; staff get the console.
      router.push(homeFor(data.user.role));
    },
    onError: () => {
      clearSession();
    },
  });
}

export function useRegisterBroker() {
  return useMutation({
    mutationFn: registerBrokerApi,
  });
}

export function useVerifyBrokerOtp() {
  return useMutation({
    mutationFn: verifyBrokerOtpApi,
  });
}

/** Read the current user from /auth/me (authoritative; never trust localStorage role). */
export function useMe() {
  return useQuery({
    queryKey: ["auth", "me"],
    queryFn: meApi,
    retry: false,
    staleTime: 0,
  });
}

export function useChangePassword() {
  const router = useRouter();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: changePasswordApi,
    onSuccess: () => {
      // Force re-login with the new password. Simplest, safest.
      clearSession();
      queryClient.clear();
      router.push("/");
    },
  });
}