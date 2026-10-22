"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { FormField } from "@/components/ui/form-field";
import { getErrorMessage } from "@/lib/api-client";
import { useRegister } from "../hooks";
import { registerSchema, type RegisterInput } from "../schemas";

export function RegisterForm() {
  const registerMutation = useRegister();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  return (
    <form
      onSubmit={handleSubmit((values) => registerMutation.mutate(values))}
      className="flex flex-col gap-2"
      noValidate
    >
      <div className="mb-5 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Create your account</h1>
        <p className="mt-2 text-base-content/60">Join Ethio Load as a broker</p>
      </div>

      <FormField
        id="name"
        label="Full name"
        autoComplete="name"
        placeholder="e.g. Abebe Kebede"
        error={errors.name?.message}
        {...register("name")}
      />
      <FormField
        id="phone"
        label="Phone"
        type="tel"
        autoComplete="tel"
        placeholder="0911223344"
        error={errors.phone?.message}
        {...register("phone")}
      />
      <div className="grid gap-x-4 sm:grid-cols-2">
        <FormField
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          error={errors.password?.message}
          {...register("password")}
        />
        <FormField
          id="confirmPassword"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
      </div>

      <p className="mt-2 flex items-start gap-2 rounded-field bg-base-200 p-3 text-xs text-base-content/70">
        <ShieldCheck className="mt-px size-4 shrink-0 text-primary" aria-hidden />
        An admin reviews every new broker. You can quote on loads once your account is approved.
      </p>

      {registerMutation.isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(registerMutation.error)}
        </p>
      )}

      <button
        type="submit"
        className="btn btn-primary btn-lg mt-3 rounded-full"
        disabled={registerMutation.isPending}
      >
        {registerMutation.isPending ? "Creating account…" : "Create account"}
      </button>

      <p className="mt-2 text-center text-sm text-base-content/70">
        Already have an account?{" "}
        <Link href="/" className="link link-primary">
          Log in
        </Link>
      </p>
    </form>
  );
}
