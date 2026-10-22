type AvatarSize = "sm" | "md" | "lg";

type AvatarProps = {
  name: string;
  size?: AvatarSize;
  className?: string;
};

const sizeClass: Record<AvatarSize, string> = {
  sm: "w-8 text-xs",
  md: "w-10 text-sm",
  lg: "w-14 text-lg",
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function Avatar({ name, size = "md", className = "" }: AvatarProps) {
  return (
    <div className={`avatar avatar-placeholder ${className}`}>
      <div className={`rounded-full bg-primary text-primary-content ${sizeClass[size]}`}>
        <span aria-label={name}>{getInitials(name)}</span>
      </div>
    </div>
  );
}
