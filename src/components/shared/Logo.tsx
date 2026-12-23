import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Small decorative pulse mark retained in the preloader and marquee. */
export function LogoMark({ className, pulseClass }: { className?: string; pulseClass?: string }) {
  return (
    <svg viewBox="0 0 46 26" fill="none" aria-hidden="true" className={cn("h-[22px] w-auto", className)}>
      <rect x="1.25" y="2.25" width="43.5" height="21.5" rx="10.75" stroke="currentColor" strokeWidth="2.2" />
      <path d="M8 13.4h5.1l2.4-5.6 4.4 10.6 3.2-7.4 1.6 2.4H38" stroke="var(--teal-bright)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={pulseClass} />
    </svg>
  );
}

/** Official LIVE PHARMA logo supplied for the site header and mobile navigation. */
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
      className={cn("inline-flex shrink-0 items-center", className)}
    >
      <Image
        src="/images/live-pharma-official.png"
        alt="LIVE PHARMA — Quality. Reliability. Innovation. Delivered Worldwide."
        width={900}
        height={381}
        priority
        className={cn(
          "h-auto max-h-[60px] w-[clamp(118px,14vw,150px)] object-contain",
          compact && "max-h-[52px] w-[clamp(112px,13vw,140px)]"
        )}
      />
    </Link>
  );
}
