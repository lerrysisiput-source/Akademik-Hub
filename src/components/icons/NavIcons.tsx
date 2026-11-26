import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function GridIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="3" width="6" height="6" rx="1.5" />
      <rect x="11" y="3" width="6" height="6" rx="1.5" />
      <rect x="3" y="11" width="6" height="6" rx="1.5" />
      <rect x="11" y="11" width="6" height="6" rx="1.5" />
    </svg>
  );
}

export function BookIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      aria-hidden="true"
      {...props}
    >
      <path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H16v13H5.5A1.5 1.5 0 0 0 4 17.5v-13Z" />
      <path d="M4 15.5A1.5 1.5 0 0 1 5.5 14H16" />
    </svg>
  );
}

export function FileTextIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      aria-hidden="true"
      {...props}
    >
      <path d="M5.5 3h6L15 6.5V17H5.5A1.5 1.5 0 0 1 4 15.5v-11A1.5 1.5 0 0 1 5.5 3Z" />
      <path d="M11.5 3v3.5H15" />
      <path d="M7.5 10h5M7.5 13h3.5" />
    </svg>
  );
}

export function CheckSquareIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="3" width="14" height="14" rx="2.5" />
      <path d="m7 10.2 2 2 4-4.2" />
    </svg>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      aria-hidden="true"
      {...props}
    >
      <circle cx="8" cy="7" r="2.75" />
      <path d="M3.5 16c.5-2.6 2.2-4 4.5-4s4 1.4 4.5 4" />
      <circle cx="14.2" cy="7.8" r="2" />
      <path d="M14.5 12c1.5.3 2.7 1.4 3 3.5" />
    </svg>
  );
}

export function ShieldCheckIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      aria-hidden="true"
      {...props}
    >
      <path d="M10 2.5 16 5v4.8c0 3.7-2.6 6.6-6 7.7-3.4-1.1-6-4-6-7.7V5l6-2.5Z" />
      <path d="m7.3 10.2 1.9 1.9 3.6-3.8" />
    </svg>
  );
}

export function AwardIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      aria-hidden="true"
      {...props}
    >
      <circle cx="10" cy="8" r="4.5" />
      <path d="M7.5 12v5l2.5-1.5L12.5 17v-5" />
    </svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      aria-hidden="true"
      {...props}
    >
      <circle cx="10" cy="7" r="3.25" />
      <path d="M4.5 16.5c.8-3 2.9-4.5 5.5-4.5s4.7 1.5 5.5 4.5" />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      aria-hidden="true"
      {...props}
    >
      <circle cx="9" cy="9" r="5.5" />
      <path d="m13.2 13.2 3.8 3.8" />
    </svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      aria-hidden="true"
      {...props}
    >
      <path d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      aria-hidden="true"
      {...props}
    >
      <path d="M5 5l10 10M15 5 5 15" />
    </svg>
  );
}
