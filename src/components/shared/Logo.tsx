import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * LIVE PHARMA mark — a capsule enclosing a pulse line.
 * "Live" (vital sign) + "Pharma" (capsule). Built to work at any size.
 */
export function LogoMark({ className, pulseClass }: { className?: string; pulseClass?: string }) {
  return (
    <svg
      viewBox="0 0 46 26"
      fill="none"
      aria-hidden="true"
      className={cn("h-[22px] w-auto", className)}
    >
      <rect x="1.25" y="2.25" width="43.5" height="21.5" rx="10.75" stroke="currentColor" strokeWidth="2.2" />
      <path
        d="M8 13.4h5.1l2.4-5.6 4.4 10.6 3.2-7.4 1.6 2.4H38"
        stroke="var(--teal-bright)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={pulseClass}
      />
    </svg>
  );
}

export default function Logo({
  className,
  compact = false,
  onClick,
}: {
  className?: string;
  compact?: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="LIVE PHARMA — home"
      className={cn("group inline-flex items-center gap-3 text-current", className)}
    >
      <LogoMark className={cn("transition-transform duration-700 ease-expo group-hover:scale-105", compact ? "h-[19px]" : "h-[23px]")} />
      <span className="flex items-baseline gap-[0.42em] font-sans font-extrabold uppercase leading-none tracking-[0.26em]">
        <span className={compact ? "text-[14px]" : "text-[15.5px]"}>Live</span>
        <span className={cn("font-medium tracking-[0.3em] opacity-80", compact ? "text-[14px]" : "text-[15.5px]")}>Pharma</span>
      </span>
    </Link>
  );
}
