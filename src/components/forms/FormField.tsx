"use client";

import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type BaseProps = {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  hint?: string;
  className?: string;
  children: React.ReactNode;
};

export function Field({ id, label, error, required, hint, className, children }: BaseProps) {
  return (
    <div className={cn("group/field", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="eyebrow text-silver">
          {label}
          {required && <span className="ml-1 text-teal-bright">*</span>}
        </label>
        {hint && <span className="text-[11px] text-silver/60">{hint}</span>}
      </div>
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 flex items-center gap-1.5 text-[12px] font-semibold text-[#E2685A]">
          <AlertCircle className="h-3.5 w-3.5" strokeWidth={2} />
          {error}
        </p>
      )}
    </div>
  );
}
