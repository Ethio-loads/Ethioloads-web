import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
};

export function Input({ invalid = false, className = "", ...props }: InputProps) {
  return (
    <input
      className={`input w-full ${invalid ? "input-error" : ""} ${className}`}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}
