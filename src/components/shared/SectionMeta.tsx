import { cn } from "@/lib/utils";

export function SectionMeta({
  index,
  label,
  tone = "dark",
  className,
}: {
  index: string;
  label: string;
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-4", className)}>
      <span
        className={cn(
          "tnum text-[11px] font-bold tracking-label",
          tone === "dark" ? "text-teal-bright" : "text-teal-deep"
        )}
      >
        {index}
      </span>
      <span className={cn("h-px w-10", tone === "dark" ? "bg-ivory/30" : "bg-ink/25")} aria-hidden="true" />
      <span className={cn("eyebrow", tone === "dark" ? "text-ivory/70" : "text-ink/70")}>{label}</span>
    </div>
  );
}

export function MetaRule({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <div
      className={cn("h-px w-full", tone === "dark" ? "bg-ivory/[0.14]" : "bg-ink/[0.14]", className)}
      aria-hidden="true"
    />
  );
}
