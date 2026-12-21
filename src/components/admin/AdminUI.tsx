"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { X, Check, AlertTriangle, Loader2, ChevronLeft, ChevronRight } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Toasts                                                             */
/* ------------------------------------------------------------------ */
type Toast = { id: number; msg: string; kind: "ok" | "err" | "info" };
const ToastCtx = createContext<{ toast: (msg: string, kind?: Toast["kind"]) => void }>({ toast: () => {} });
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const seq = useRef(0);
  const toast = useCallback((msg: string, kind: Toast["kind"] = "ok") => {
    const id = ++seq.current;
    setItems((s) => [...s, { id, msg, kind }]);
    setTimeout(() => setItems((s) => s.filter((t) => t.id !== id)), 3800);
  }, []);
  return (
    <ToastCtx.Provider value={{ toast }}>
      {children}
      <div className="a-toast-wrap">
        {items.map((t) => (
          <div key={t.id} className={`a-toast ${t.kind}`}>
            {t.kind === "err" ? <AlertTriangle size={14} /> : <Check size={14} />}
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ------------------------------------------------------------------ */
/*  API helper                                                         */
/* ------------------------------------------------------------------ */
export type ApiResult<T = Record<string, unknown>> = ({ ok: true } & T) | { ok: false; error: string; [k: string]: unknown };

export async function api<T = Record<string, unknown>>(url: string, opts: { method?: string; body?: unknown; form?: FormData; signal?: AbortSignal } = {}): Promise<ApiResult<T>> {
  try {
    const init: RequestInit = { method: opts.method || (opts.body !== undefined || opts.form ? "POST" : "GET"), credentials: "same-origin", signal: opts.signal };
    if (opts.form) {
      init.body = opts.form;
    } else if (opts.body !== undefined) {
      init.headers = { "Content-Type": "application/json" };
      init.body = JSON.stringify(opts.body);
    }
    const res = await fetch(url, init);
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("application/json")) {
      if (res.status === 401) {
        if (typeof window !== "undefined" && !window.location.pathname.startsWith("/admin/login")) window.location.href = "/admin/login";
        return { ok: false, error: "Session expired. Please sign in again." } as ApiResult<T>;
      }
      return { ok: false, error: `Unexpected response (${res.status}).` } as ApiResult<T>;
    }
    const data = await res.json();
    if (!res.ok && data?.ok !== false) return { ok: false, error: data?.error || `Request failed (${res.status}).` } as ApiResult<T>;
    if (res.status === 401 && !window.location.pathname.startsWith("/admin/login")) {
      window.location.href = "/admin/login";
    }
    return data as ApiResult<T>;
  } catch (e) {
    if ((e as Error).name === "AbortError") return { ok: false, error: "aborted" } as ApiResult<T>;
    return { ok: false, error: "Network error — check the connection and try again." } as ApiResult<T>;
  }
}

/* ------------------------------------------------------------------ */
/*  Formatting                                                         */
/* ------------------------------------------------------------------ */
export function fmtDate(iso: string | null | undefined, withTime = true): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}) });
}
export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return "—";
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
  return fmtDate(iso, false);
}
export function bytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export const STATUS_LABEL: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  under_review: "Under review",
  quotation_sent: "Quotation sent",
  negotiation: "Negotiation",
  converted: "Converted",
  closed: "Closed",
  rejected: "Rejected",
};
export const STATUS_BADGE: Record<string, string> = {
  new: "blue",
  contacted: "teal",
  under_review: "amber",
  quotation_sent: "navy",
  negotiation: "amber",
  converted: "green",
  closed: "grey",
  rejected: "red",
};

export const PRODUCT_STATUS_BADGE: Record<string, string> = { published: "green", draft: "grey", archived: "amber" };
export const POST_STATUS_BADGE: Record<string, string> = { published: "green", draft: "grey", scheduled: "blue" };

export const ROLE_LABEL: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  content_manager: "Content Manager",
  sales_manager: "Sales Manager",
};

/* ------------------------------------------------------------------ */
/*  Primitives                                                         */
/* ------------------------------------------------------------------ */
export function Badge({ tone = "grey", children, plain }: { tone?: string; children: React.ReactNode; plain?: boolean }) {
  return <span className={`a-badge ${tone} ${plain ? "plain" : ""}`}>{children}</span>;
}

export function Modal({ title, onClose, children, footer, wide }: { title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="a-modal-veil" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`a-modal ${wide ? "wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="a-modal-head">
          <h3>{title}</h3>
          <button className="a-icobtn" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        <div className="a-modal-body">{children}</div>
        {footer && <div className="a-modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmModal({ title, body, confirmLabel = "Confirm", danger, onConfirm, onClose, busy }: { title: string; body: React.ReactNode; confirmLabel?: string; danger?: boolean; onConfirm: () => void; onClose: () => void; busy?: boolean }) {
  return (
    <Modal title={title} onClose={onClose} footer={
      <>
        <button className="a-btn" onClick={onClose} disabled={busy}>Cancel</button>
        <button className={`a-btn ${danger ? "danger solid" : "primary"} ${busy ? "spin" : ""}`} onClick={onConfirm} disabled={busy}>
          {busy && <Loader2 size={13} className="a-spin" />}{confirmLabel}
        </button>
      </>
    }>
      <div className="a-mut" style={{ fontSize: 13 }}>{body}</div>
    </Modal>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div style={{ padding: "38px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, color: "var(--a-faint)", fontSize: 12.5 }}>
      <Loader2 size={15} style={{ animation: "a-rot 0.9s linear infinite" }} />{label || "Loading…"}
    </div>
  );
}

export function Empty({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="a-empty">
      <div className="ge">{title}</div>
      {sub && <div style={{ fontSize: 12.5 }}>{sub}</div>}
      {action && <div className="a-mt12">{action}</div>}
    </div>
  );
}

export function Field({ label, hint, optional, children, error }: { label: string; hint?: string; optional?: boolean; children: React.ReactNode; error?: string }) {
  return (
    <label className="a-field">
      <span className="a-label">{label}{optional && <span className="opt">optional</span>}</span>
      {children}
      {hint && !error && <span className="a-hint">{hint}</span>}
      {error && <span className="a-err-text">{error}</span>}
    </label>
  );
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" className={`a-switch ${on ? "on" : ""}`} onClick={() => onChange(!on)} role="switch" aria-checked={on} aria-label={label || "Toggle"} />
  );
}

export function Pager({ page, pages, total, onPage }: { page: number; pages: number; total: number; onPage: (p: number) => void }) {
  if (pages <= 1) return total > 0 ? <div style={{ padding: "9px 14px", fontSize: 11.5, color: "var(--a-faint)" }}>{total} total</div> : null;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 14px", fontSize: 12, color: "var(--a-mut)", borderTop: "1px solid var(--a-line-soft)" }}>
      <span className="a-tnum">{total} total · page {page} of {pages}</span>
      <div className="a-row" style={{ gap: 4 }}>
        <button className="a-btn sm" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft size={13} />Prev</button>
        <button className="a-btn sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next<ChevronRight size={13} /></button>
      </div>
    </div>
  );
}

/** Debounced value hook */
export function useDebounced<T>(value: T, ms = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** Fetch-on-mount hook with reload */
export function useFetch<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(!!url);
  const [error, setError] = useState<string | null>(null);
  const urlRef = useRef(url);
  urlRef.current = url;

  const load = useCallback(async (silent = false) => {
    const u = urlRef.current;
    if (!u) return;
    if (!silent) setLoading(true);
    setError(null);
    const res = await api<T>(u);
    if (urlRef.current !== u) return;
    if (res.ok) setData(res as unknown as T);
    else setError(res.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    setData(null);
    setLoading(!!url);
    void load();
  }, [url, load]);

  return { data, loading, error, reload: load, setData };
}

/** Copy text to clipboard with toast */
export function useCopy() {
  const { toast } = useToast();
  return useCallback(async (text: string, label = "Copied to clipboard") => {
    try {
      await navigator.clipboard.writeText(text);
      toast(label);
    } catch {
      toast("Could not copy — select and copy manually.", "err");
    }
  }, [toast]);
}

export const SpinCss = () => <style>{`@keyframes a-rot { to { transform: rotate(360deg); } } .a-spin { animation: a-rot 0.9s linear infinite; }`}</style>;
