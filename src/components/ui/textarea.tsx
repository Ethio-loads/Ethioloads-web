import type { TextareaHTMLAttributes } from "react";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean;
};

export function Textarea({ invalid = false, className = "", ...props }: TextareaProps) {
  return (
    <textarea
      className={`textarea w-full ${invalid ? "textarea-error" : ""} ${className}`}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}
