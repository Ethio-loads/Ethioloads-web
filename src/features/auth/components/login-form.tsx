"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormField } from "@/components/ui/form-field";
import { getErrorMessage } from "@/lib/api-client";
import { useLogin } from "../hooks";
import { loginSchema, type LoginInput } from "../schemas";

export function LoginForm() {
  const loginMutation = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  return (
    <form
      onSubmit={handleSubmit((values) => loginMutation.mutate(values))}
      className="flex flex-col gap-2"
      noValidate
    >
      <div className="mb-6 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Welcome back</h1>
        <p className="mt-2 text-base-content/60">Log in to Ethio Load</p>
      </div>

      <FormField
        id="phone"
        label="Phone"
        type="tel"
        autoComplete="tel"
        placeholder="+251 9XX XXX XXX"
        error={errors.phone?.message}
        {...register("phone")}
      />
      <FormField
        id="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />

      {loginMutation.isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(loginMutation.error)}
        </p>
      )}

      <button
        type="submit"
        className="btn btn-primary btn-lg mt-4 rounded-full"
        disabled={loginMutation.isPending}
      >
        {loginMutation.isPending ? "Logging in…" : "Log in"}
      </button>

      <p className="mt-2 text-center text-sm text-base-content/70">
        No account?{" "}
        <Link href="/register" className="link link-primary">
          Register as Broker
        </Link>
      </p>
    </form>
  );
}
