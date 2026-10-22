import type { InputHTMLAttributes } from "react";

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label?: string;
};

export function Checkbox({ label, className = "", ...props }: CheckboxProps) {
  const box = <input type="checkbox" className={`checkbox ${className}`} {...props} />;

  if (!label) return box;

  return (
    <label className="label cursor-pointer gap-2">
      {box}
      <span>{label}</span>
    </label>
  );
}
