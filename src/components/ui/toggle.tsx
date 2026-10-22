import type { InputHTMLAttributes } from "react";

type ToggleProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label?: string;
};

export function Toggle({ label, className = "", ...props }: ToggleProps) {
  const toggle = (
    <input
      type="checkbox"
      role="switch"
      className={`toggle toggle-primary ${className}`}
      aria-label={label ? undefined : props["aria-label"]}
      {...props}
    />
  );

  if (!label) return toggle;

  return (
    <label className="label cursor-pointer gap-2">
      {toggle}
      <span>{label}</span>
    </label>
  );
}
