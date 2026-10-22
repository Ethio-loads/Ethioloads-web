import type { SelectHTMLAttributes } from "react";

export type SelectOption = {
  value: string;
  label: string;
};

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  options: SelectOption[];
  placeholder?: string;
  invalid?: boolean;
};

export function Select({
  options,
  placeholder,
  invalid = false,
  className = "",
  ...props
}: SelectProps) {
  return (
    <select
      className={`select w-full ${invalid ? "select-error" : ""} ${className}`}
      aria-invalid={invalid || undefined}
      {...props}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
