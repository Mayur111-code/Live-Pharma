"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, Clock, Inbox, ReceiptText, MessagesSquare, Library, LayoutTemplate, Newspaper, Images, Users, CalendarClock, FileText, Settings,
} from "lucide-react";
import { useFetch, timeAgo, Badge, Spinner, STATUS_LABEL, STATUS_BADGE } from "@/components/admin/AdminUI";
import { useShell } from "@/components/admin/AdminShell";

type Series = { enquiries: { label: string; value: number }[]; quotes: { label: string; value: number }[]; messages: { label: string; value: number }[]; bucketDays: number };
type Dash = {
  range: { from: string; to: string; label: string };
  counters: {
    products: { total: number; published: number; draft: number; archived: number };
    categories: number;
    enquiries: { total: number; new: number; pending: number; converted: number };
    quotes: { total: number; new: number; sent: number; converted: number };
    messages: { total: number; unread: number; replied: number };
    pages: { total: number; published: number };
    posts: { total: number; published: number; draft: number; scheduled: number };
    media: number;
    users: number;
  };
  series: Series;
  enquiryStatus: { status: string; c: number }[];
  quoteStatus: { status: string; c: number }[];
  categoryDist: { slug: string; display: string; total: number; published: number }[];
  monthly: { ym: string; c: number }[];
  activity: { id: number; user_name: string; action: string; summary: string; created_at: string }[];
  recentEnquiries: { id: number; ref: string; name: string; company: string | null; product_name: string | null; status: string; created_at: string }[];
  upcomingFollowUps: { kind: string; id: number; ref: string; name: string; follow_up_date: string }[];
  canSales: boolean;
};

const RANGES = [
  { id: "today", label: "Today" },
  { id: "7", label: "7 days" },
  { id: "30", label: "30 days" },
  { id: "90", label: "90 days" },
  { id: "custom", label: "Custom" },
];

function monthLabel(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-GB", { month: "short" });
}

function AreaChart({ series }: { series: Series }) {
  const W = 860, H = 210, PAD_L = 34, PAD_B = 24, PAD_T = 12, PAD_R = 10;
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const n = series.enquiries.length;
  const maxV = Math.max(4, ...series.enquiries.map((d) => d.value), ...series.quotes.map((d) => d.value), ...series.messages.map((d) => d.value));
  const niceMax = Math.ceil(maxV / 4) * 4;
  const x = (i: number) => PAD_L + (i * (W - PAD_L - PAD_R)) / Math.max(1, n - 1);
  const y = (v: number) => PAD_T + (1 - v / niceMax) * (H - PAD_T - PAD_B);

  const path = (key: "enquiries" | "quotes" | "messages") => {
    const pts = series[key];
    if (!pts.length) return "";
    return pts.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  };
  const area = `${path("enquiries")} L${x(n - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z`;

  const ticks = [0, niceMax / 2, niceMax];
  const labelEvery = Math.max(1, Math.ceil(n / 7));

  const onMove = (e: React.MouseEvent) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((px - PAD_L) / (W - PAD_L - PAD_R)) * (n - 1));
    if (i >= 0 && i < n) setHover(i);
  };

  return (
    <div style={{ position: "relative" }}>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block" }} onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label="Enquiries, quote requests and messages over time">
        <defs>
          <linearGradient id="gEnq" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0e7d79" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0e7d79" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD_L} x2={W - PAD_R} y1={y(t)} y2={y(t)} stroke="#e9edf1" strokeWidth="1" />
            <text x={PAD_L - 6} y={y(t) + 3.5} textAnchor="end" fontSize="9.5" fill="#8b97a3" fontWeight="600">{t}</text>
          </g>
        ))}
        {series.enquiries.map((p, i) =>
          i % labelEvery === 0 || i === n - 1 ? (
            <text key={i} x={x(i)} y={H - 6} textAnchor="middle" fontSize="9.5" fill="#8b97a3" fontWeight="600">
              {new Date(p.label + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
            </text>
          ) : null
        )}
        <path d={area} fill="url(#gEnq)" />
        <path d={path("messages")} fill="none" stroke="#2b5fa8" strokeWidth="1.6" strokeDasharray="4 3" strokeLinecap="round" opacity="0.75" />
        <path d={path("quotes")} fill="none" stroke="#9a6412" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
        <path d={path("enquiries")} fill="none" stroke="#0e7d79" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={PAD_T} y2={H - PAD_B} stroke="#b9c4cd" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(series.enquiries[hover].value)} r="4" fill="#0e7d79" stroke="#fff" strokeWidth="2" />
            <circle cx={x(hover)} cy={y(series.quotes[hover].value)} r="3.4" fill="#9a6412" stroke="#fff" strokeWidth="1.6" />
            <circle cx={x(hover)} cy={y(series.messages[hover].value)} r="3.4" fill="#2b5fa8" stroke="#fff" strokeWidth="1.6" />
          </g>
        )}
      </svg>
      {hover !== null && (
        <div className="a-chart-tip" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(Math.max(series.enquiries[hover].value, series.quotes[hover].value, series.messages[hover].value)) / H) * 100}%` }}>
          {new Date(series.enquiries[hover].label + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
          {" · "}Enquiries {series.enquiries[hover].value} · Quotes {series.quotes[hover].value} · Messages {series.messages[hover].value}
        </div>
      )}
    </div>
  );
}

function BarList({ items, color = "var(--a-accent)" }: { items: { label: string; value: number; tone?: string }[]; color?: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="a-barlist">
      {items.map((it) => (
        <div key={it.label} className="row">
          <span className="lbl" title={it.label}>{it.label}</span>
          <div className="track"><div className="fill" style={{ width: `${(it.value / max) * 100}%`, background: it.tone || color }} /></div>
          <span className="val">{it.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useShell();
  const [range, setRange] = useState("30");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [applied, setApplied] = useState("30");

  const url = useMemo(() => {
    if (applied === "custom" && from && to) return `/api/admin/dashboard?range=custom&from=${from}&to=${to}`;
    return `/api/admin/dashboard?range=${applied === "custom" ? "30" : applied}`;
  }, [applied, from, to]);

  const { data, loading, error, reload } = useFetch<Dash>(url);

  const apply = (r: string) => {
    if (r === "custom") {
      setRange("custom");
      if (from && to) setApplied("custom");
    } else {
      setRange(r);
      setApplied(r);
    }
  };

  const c = data?.counters;
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = user.name.split(" ")[0];

  const statusColor: Record<string, string> = { new: "#2b5fa8", contacted: "#0e7d79", under_review: "#9a6412", quotation_sent: "#33475a", negotiation: "#b0741c", converted: "#157f4a", closed: "#8b97a3", rejected: "#b3362e" };

  return (
    <>
      <div className="a-page-head">
        <div>
          <h1 className="a-title">{greet}, {firstName}</h1>
          <div className="a-sub">Live overview of the website, catalogue and sales desk.{data ? ` Showing ${data.range.label}.` : ""}</div>
        </div>
        <div className="a-row">
          <div className="a-row" style={{ gap: 2, background: "#fff", border: "1px solid var(--a-line)", borderRadius: 7, padding: 2 }}>
            {RANGES.map((r) => (
              <button key={r.id} className={`a-btn sm ${range === r.id ? "primary" : "ghost"}`} onClick={() => apply(r.id)}>{r.label}</button>
            ))}
          </div>
          {range === "custom" && (
            <div className="a-row" style={{ gap: 6 }}>
              <input className="a-input sm" type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
              <span className="a-faint">→</span>
              <input className="a-input sm" type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
              <button className="a-btn sm teal" disabled={!from || !to} onClick={() => setApplied("custom")}>Apply</button>
            </div>
          )}
        </div>
      </div>

      {error && <div className="a-card a-card-pad" style={{ borderColor: "#efc8c4", background: "var(--a-err-soft)", marginBottom: 16 }}>
        <b>Could not load the dashboard.</b> <span className="a-mut">{error}</span> <button className="a-btn sm" onClick={() => void reload()}>Retry</button>
      </div>}

      {loading && !data && <div className="a-card"><Spinner label="Loading live figures…" /></div>}

      {data && c && (
        <>
          {/* headline strip */}
          <div className="a-card a-mb16">
            <div className="a-stats">
              <Link href="/admin/products" className="a-stat link">
                <div className="k"><Library size={12} /> Products</div>
                <div className="v">{c.products.total}</div>
                <div className="d"><b>{c.products.published}</b> published · {c.products.draft} draft</div>
              </Link>
              <Link href="/admin/enquiries" className="a-stat link">
                <div className="k"><Inbox size={12} /> Enquiries</div>
                <div className="v">{c.enquiries.total}</div>
                <div className="d"><b className={c.enquiries.new > 0 ? "warn" : ""}>{c.enquiries.new} new</b> · {c.enquiries.pending} in progress</div>
              </Link>
              <Link href="/admin/quotes" className="a-stat link">
                <div className="k"><ReceiptText size={12} /> Quote requests</div>
                <div className="v">{c.quotes.total}</div>
                <div className="d"><b className={c.quotes.new > 0 ? "warn" : ""}>{c.quotes.new} new</b> · {c.quotes.sent} sent · {c.quotes.converted} won</div>
              </Link>
              <Link href="/admin/messages" className="a-stat link">
                <div className="k"><MessagesSquare size={12} /> Messages</div>
                <div className="v">{c.messages.unread}</div>
                <div className="d"><b className={c.messages.unread > 0 ? "warn" : ""}>unread</b> · {c.messages.total} total</div>
              </Link>
              <Link href="/admin/content" className="a-stat link">
                <div className="k"><LayoutTemplate size={12} /> Pages</div>
                <div className="v">{c.pages.published}</div>
                <div className="d">{c.pages.total} total · {c.categories} categories</div>
              </Link>
              <Link href="/admin/blog" className="a-stat link">
                <div className="k"><Newspaper size={12} /> News</div>
                <div className="v">{c.posts.published}</div>
                <div className="d">{c.posts.draft} draft · {c.posts.scheduled} scheduled</div>
              </Link>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)", gap: 16, alignItems: "start" }} className="a-dash-grid">
            {/* chart */}
            <div className="a-card">
              <div className="a-card-head">
                <h3>Enquiries over time</h3>
                <div className="a-legend">
                  <span><i style={{ background: "#0e7d79" }} />Enquiries</span>
                  <span><i style={{ background: "#9a6412" }} />Quote requests</span>
                  <span><i style={{ background: "#2b5fa8" }} />Messages</span>
                  {data.series.bucketDays > 1 && <span className="a-faint">weekly buckets</span>}
                </div>
              </div>
              <div style={{ padding: "14px 12px 8px" }}>
                <AreaChart series={data.series} />
              </div>
            </div>

            {/* monthly + category */}
            <div className="a-col">
              <div className="a-card">
                <div className="a-card-head"><h3>Monthly enquiry volume</h3><span className="hint">last 6 months</span></div>
                <div style={{ padding: "14px 18px 16px" }}>
                  {data.monthly.length === 0 ? (
                    <div className="a-mut" style={{ fontSize: 12 }}>No enquiries recorded yet.</div>
                  ) : (
                    <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 96 }}>
                      {data.monthly.map((m) => {
                        const max = Math.max(1, ...data.monthly.map((x) => x.c));
                        return (
                          <div key={m.ym} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }} title={`${m.ym}: ${m.c}`}>
                            <span style={{ fontSize: 10.5, fontWeight: 700, color: "var(--a-mut)" }} className="a-tnum">{m.c}</span>
                            <div style={{ width: "100%", maxWidth: 30, height: Math.max(4, (m.c / max) * 62), background: "var(--a-navy)", borderRadius: "3px 3px 0 0", opacity: 0.88 }} />
                            <span style={{ fontSize: 10, color: "var(--a-faint)", fontWeight: 650 }}>{monthLabel(m.ym)}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
              <div className="a-card">
                <div className="a-card-head"><h3>Catalogue by category</h3><span className="hint">products per category</span></div>
                <div style={{ padding: "14px 18px 16px" }}>
                  <BarList items={data.categoryDist.map((x) => ({ label: x.display, value: x.published }))} />
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: 16, marginTop: 16, alignItems: "start" }} className="a-dash-grid3">
            {/* status distribution */}
            <div className="a-card">
              <div className="a-card-head"><h3>Enquiry status</h3></div>
              <div style={{ padding: "14px 18px 16px" }}>
                {data.enquiryStatus.length === 0 ? (
                  <div className="a-mut" style={{ fontSize: 12 }}>No enquiries yet — submissions from the public forms appear here.</div>
                ) : (
                  <BarList items={data.enquiryStatus.map((s) => ({ label: STATUS_LABEL[s.status] || s.status, value: s.c, tone: statusColor[s.status] }))} />
                )}
              </div>
            </div>

            {/* recent enquiries */}
            <div className="a-card" style={{ gridColumn: "span 1" }}>
              <div className="a-card-head">
                <h3>Latest enquiries</h3>
                <Link href="/admin/enquiries" className="a-btn ghost sm">View all <ArrowRight size={12} /></Link>
              </div>
              {data.recentEnquiries.length === 0 ? (
                <div className="a-empty" style={{ padding: "26px 16px" }}><div className="ge">Quiet for now</div><div style={{ fontSize: 12 }}>New submissions will land here.</div></div>
              ) : (
                <div className="a-tablewrap">
                  <table className="a-table">
                    <tbody>
                      {data.recentEnquiries.map((e) => (
                        <tr key={e.id} className="clickable" onClick={() => (window.location.href = `/admin/enquiries/${e.id}`)}>
                          <td>
                            <div className="a-row-main">{e.name}{e.company ? <span className="a-faint" style={{ fontWeight: 500 }}> · {e.company}</span> : null}</div>
                            <div className="a-row-sub">{e.ref} · {e.product_name || "General"} · {timeAgo(e.created_at)}</div>
                          </td>
                          <td className="right tight"><Badge tone={STATUS_BADGE[e.status] || "grey"}>{STATUS_LABEL[e.status] || e.status}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* follow-ups + activity */}
            <div className="a-col">
              <div className="a-card">
                <div className="a-card-head"><h3><CalendarClock size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />Upcoming follow-ups</h3></div>
                <div style={{ padding: "8px 16px 12px" }}>
                  {data.upcomingFollowUps.length === 0 ? (
                    <div className="a-mut" style={{ fontSize: 12, padding: "8px 0" }}>No follow-ups scheduled.</div>
                  ) : (
                    data.upcomingFollowUps.map((f) => (
                      <Link key={`${f.kind}-${f.id}`} href={f.kind === "quote" ? `/admin/quotes/${f.id}` : `/admin/enquiries/${f.id}`} className="a-row" style={{ padding: "6px 0", borderBottom: "1px solid var(--a-line-soft)", justifyContent: "space-between" }}>
                        <span style={{ fontSize: 12.5, fontWeight: 600 }}>{f.name} <span className="a-faint" style={{ fontWeight: 500 }}>· {f.ref}</span></span>
                        <span className="a-tnum" style={{ fontSize: 11.5, color: "var(--a-accent-ink)", fontWeight: 700 }}>{f.follow_up_date}</span>
                      </Link>
                    ))
                  )}
                </div>
              </div>
              <div className="a-card">
                <div className="a-card-head"><h3><Clock size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />Recent activity</h3><Link href="/admin/logs" className="a-btn ghost sm">Logs <ArrowRight size={12} /></Link></div>
                <div style={{ padding: "6px 16px 10px", maxHeight: 300, overflowY: "auto" }}>
                  {data.activity.length === 0 ? (
                    <div className="a-mut" style={{ fontSize: 12, padding: "10px 0" }}>Activity will be recorded as the team works.</div>
                  ) : (
                    <div className="a-timeline">
                      {data.activity.map((a) => (
                        <div key={a.id} className="a-tl-item">
                          <div className="txt">
                            <b>{a.user_name}</b> <span className="a-mut">{a.summary}</span>
                            <div className="when">{timeAgo(a.created_at)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* quick links */}
          <div className="a-row a-mt16" style={{ gap: 8 }}>
            <Link href="/admin/products/new" className="a-btn sm"><Library size={13} /> Add product</Link>
            <Link href="/admin/content" className="a-btn sm"><FileText size={13} /> Edit website content</Link>
            <Link href="/admin/media" className="a-btn sm"><Images size={13} /> Media library</Link>
            {user.role !== "sales_manager" && <Link href="/admin/settings" className="a-btn sm"><Settings size={13} /> Settings</Link>}
            {user.role === "super_admin" && <Link href="/admin/users" className="a-btn sm"><Users size={13} /> Admin users</Link>}
            <span className="a-grow" />
            <button className="a-btn sm ghost" onClick={() => void reload(true)}>Refresh figures</button>
          </div>

          <style>{`
            @media (max-width: 1100px) { .a-dash-grid { grid-template-columns: 1fr !important; } .a-dash-grid3 { grid-template-columns: 1fr !important; } }
          `}</style>
        </>
      )}
    </>
  );
}
