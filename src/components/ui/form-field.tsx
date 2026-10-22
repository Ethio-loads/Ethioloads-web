import type { InputHTMLAttributes } from "react";
import { Input } from "./input";

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export function FormField({ label, error, id, ...inputProps }: FormFieldProps) {
  return (
    <fieldset className="fieldset">
      <label className="fieldset-legend" htmlFor={id}>
        {label}
      </label>
      <Input id={id} invalid={!!error} {...inputProps} />
      {error && <p className="label text-error">{error}</p>}
    </fieldset>
  );
}
