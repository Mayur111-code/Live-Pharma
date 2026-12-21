"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Library, Tags, Inbox, ReceiptText, MessagesSquare, Images, LayoutTemplate, Newspaper, Search as SearchIcon,
  Bell, LogOut, ChevronRight, ChevronDown, Menu, PanelLeftClose, PanelLeft, ExternalLink, Plus, X, Check, Globe, Users, History, Settings, SlidersHorizontal, CircleUser, KeyRound,
} from "lucide-react";
import { ToastProvider, useToast, api, timeAgo, ROLE_LABEL, SpinCss, type ApiResult } from "./AdminUI";

export type AdminUser = { id: number; name: string; email: string; role: string };

type Notif = { id: number; type: string; title: string; body: string | null; link: string | null; created_at: string; is_read: boolean };

const NAV: { group: string; items: { href: string; label: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number }>; roles: string[]; badgeKey?: "enquiries" | "quotes" | "messages" }[] }[] = [
  {
    group: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, roles: ["super_admin", "admin", "content_manager", "sales_manager"] }],
  },
  {
    group: "Catalogue",
    items: [
      { href: "/admin/products", label: "Products", icon: Library, roles: ["super_admin", "admin", "content_manager"] },
      { href: "/admin/categories", label: "Categories", icon: Tags, roles: ["super_admin", "admin", "content_manager"] },
    ],
  },
  {
    group: "Sales & Inbox",
    items: [
      { href: "/admin/enquiries", label: "Product Enquiries", icon: Inbox, roles: ["super_admin", "admin", "sales_manager"], badgeKey: "enquiries" },
      { href: "/admin/quotes", label: "Quote Requests", icon: ReceiptText, roles: ["super_admin", "admin", "sales_manager"], badgeKey: "quotes" },
      { href: "/admin/messages", label: "Contact Messages", icon: MessagesSquare, roles: ["super_admin", "admin", "sales_manager"], badgeKey: "messages" },
    ],
  },
  {
    group: "Website",
    items: [
      { href: "/admin/content", label: "Website Content", icon: LayoutTemplate, roles: ["super_admin", "admin", "content_manager"] },
      { href: "/admin/pages", label: "Pages & Navigation", icon: Globe, roles: ["super_admin", "admin", "content_manager"] },
      { href: "/admin/blog", label: "Blog / News", icon: Newspaper, roles: ["super_admin", "admin", "content_manager"] },
      { href: "/admin/media", label: "Media Library", icon: Images, roles: ["super_admin", "admin", "content_manager"] },
      { href: "/admin/seo", label: "SEO Management", icon: SlidersHorizontal, roles: ["super_admin", "admin", "content_manager"] },
    ],
  },
  {
    group: "System",
    items: [
      { href: "/admin/settings", label: "Global Settings", icon: Settings, roles: ["super_admin", "admin"] },
      { href: "/admin/users", label: "Admin Users", icon: Users, roles: ["super_admin"] },
      { href: "/admin/logs", label: "Activity Logs", icon: History, roles: ["super_admin", "admin"] },
    ],
  },
];

export const ShellCtx = createContext<{ user: AdminUser; refreshBadges: () => void }>({ user: { id: 0, name: "", email: "", role: "" }, refreshBadges: () => {} });
export const useShell = () => useContext(ShellCtx);

type BadgeCounts = { enquiries: number; quotes: number; messages: number };

export default function AdminShell({ user, children }: { user: AdminUser; children: React.ReactNode }) {
  const pathname = usePathname() || "/admin";
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [badges, setBadges] = useState<BadgeCounts>({ enquiries: 0, quotes: 0, messages: 0 });
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [unread, setUnread] = useState(0);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<{ type: string; label: string; sub: string; href: string }[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const c = localStorage.getItem("lp_admin_collapsed");
      if (c === "1") setCollapsed(true);
    } catch { /* noop */ }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((c) => {
      const n = !c;
      try { localStorage.setItem("lp_admin_collapsed", n ? "1" : "0"); } catch { /* noop */ }
      return n;
    });
  };

  const refreshBadges = useCallback(async () => {
    const res = await api<{ badges: BadgeCounts }>("/api/admin/notifications?badges=1&limit=5");
    if (res.ok && res.badges) setBadges(res.badges);
  }, []);

  const refreshNotifs = useCallback(async () => {
    const res = await api<{ notifications: Notif[]; unread: number; badges: BadgeCounts }>("/api/admin/notifications?limit=18");
    if (res.ok) {
      setNotifs(res.notifications || []);
      setUnread(res.unread || 0);
      if (res.badges) setBadges(res.badges);
    }
  }, []);

  useEffect(() => {
    void refreshNotifs();
    const t = setInterval(() => void refreshNotifs(), 45000);
    return () => clearInterval(t);
  }, [refreshNotifs, pathname]);

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  // close popovers on outside click
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  // global search (debounced)
  useEffect(() => {
    if (!q || q.trim().length < 2) {
      setResults([]);
      return;
    }
    const t = setTimeout(async () => {
      const res = await api<{ results: typeof results }>(`/api/admin/search?q=${encodeURIComponent(q.trim())}`);
      if (res.ok) {
        setResults(res.results || []);
        setSearchOpen(true);
      }
    }, 260);
    return () => clearTimeout(t);
  }, [q]);

  // keyboard: Cmd/Ctrl+K focuses search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const el = document.getElementById("a-global-search") as HTMLInputElement | null;
        el?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const logout = async () => {
    const res = await api("/api/admin/auth/logout", { method: "POST", body: {} });
    if (!res.ok && res.error !== "aborted") toast(res.error, "err");
    router.replace("/admin/login");
    router.refresh();
  };

  const markAllRead = async () => {
    await api("/api/admin/notifications", { body: { all: true } });
    void refreshNotifs();
  };
  const markRead = async (n: Notif) => {
    setNotifOpen(false);
    if (!n.is_read) await api("/api/admin/notifications", { body: { id: n.id } });
    void refreshNotifs();
    if (n.link) router.push(n.link);
  };

  const groups = useMemo(() => NAV.map((g) => ({ ...g, items: g.items.filter((it) => it.roles.includes(user.role)) })).filter((g) => g.items.length), [user.role]);
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const crumbs = useMemo(() => {
    const segs = pathname.replace(/^\/admin\/?/, "").split("/").filter(Boolean);
    const map: Record<string, string> = {
      products: "Products", categories: "Categories", enquiries: "Product Enquiries", quotes: "Quote Requests", messages: "Contact Messages",
      content: "Website Content", pages: "Pages & Navigation", blog: "Blog / News", media: "Media Library", seo: "SEO Management",
      settings: "Global Settings", users: "Admin Users", logs: "Activity Logs",
    };
    const out: { label: string; href?: string }[] = [{ label: "Admin", href: "/admin" }];
    if (segs.length === 0) return [{ label: "Dashboard" }];
    out.push({ label: map[segs[0]] || segs[0], href: segs.length > 1 ? `/admin/${segs[0]}` : undefined });
    if (segs.length > 1) out.push({ label: segs[0] === "products" && segs[1] !== "new" ? "Edit product" : segs[1].length > 12 ? `#${segs[1].slice(0, 8)}…` : segs[1] });
    return out;
  }, [pathname]);

  const initials = user.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <ShellCtx.Provider value={{ user, refreshBadges }}>
      <SpinCss />
      <div className="a-shell">
        {mobileOpen && <div className="a-drawer-veil" onClick={() => setMobileOpen(false)} />}
        <aside className={`a-side ${collapsed ? "is-collapsed" : ""} ${mobileOpen ? "is-open" : ""}`}>
          <div className="a-side-brand">
            <svg className="mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect width="32" height="32" rx="7" fill="#0d2532" />
              <path d="M9 21V11h3.1v7.4H19V21H9Z" fill="#fff" />
              <circle cx="21.5" cy="12.2" r="2.6" fill="#0e7d79" />
            </svg>
            <div className="wm">
              <b>LIVE PHARMA</b>
              <span>Admin Console</span>
            </div>
          </div>
          <nav className="a-side-scroll" aria-label="Admin navigation">
            {groups.map((g) => (
              <div key={g.group}>
                <div className="a-side-group">{g.group}</div>
                {g.items.map((it) => {
                  const Icon = it.icon;
                  const badge = it.badgeKey ? badges[it.badgeKey] : 0;
                  return (
                    <Link key={it.href} href={it.href} className={`a-side-item ${isActive(it.href) ? "is-active" : ""}`} title={it.label}>
                      <Icon size={15} strokeWidth={1.9} />
                      <span className="lbl">{it.label}</span>
                      {badge > 0 && <span className={`count ${it.badgeKey === "messages" ? "hot" : ""}`}>{badge}</span>}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
          <div className="a-side-foot">
            <div className="avatar">{initials}</div>
            <div className="who">
              <b>{user.name}</b>
              <span>{ROLE_LABEL[user.role] || user.role}</span>
            </div>
          </div>
        </aside>

        <div className={`a-main ${collapsed ? "is-collapsed" : ""}`}>
          <header className="a-top">
            <button className="a-icobtn a-hamburger" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={17} /></button>
            <button className="a-icobtn a-hide-sm" onClick={toggleCollapsed} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
              {collapsed ? <PanelLeft size={16} /> : <PanelLeftClose size={16} />}
            </button>
            <nav className="a-crumbs" aria-label="Breadcrumb">
              {crumbs.map((c, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <ChevronRight size={12} className="sep" />}
                  {c.href ? <Link href={c.href}>{c.label}</Link> : <span className="cur">{c.label}</span>}
                </React.Fragment>
              ))}
            </nav>
            <div className="a-top-right">
              <div className="a-search" ref={searchRef}>
                <SearchIcon size={14} />
                <input
                  id="a-global-search"
                  placeholder="Search products, enquiries…"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onFocus={() => results.length && setSearchOpen(true)}
                  autoComplete="off"
                  aria-label="Global search"
                />
                <kbd>⌘K</kbd>
                {searchOpen && (
                  <div className="a-pop" style={{ left: 0, right: "auto", width: 360, maxWidth: "80vw" }}>
                    <div className="a-pop-head">Results</div>
                    <div className="a-pop-scroll">
                      {results.length === 0 && <div style={{ padding: "14px 12px", fontSize: 12, color: "var(--a-faint)" }}>No matches for “{q}”.</div>}
                      {results.map((r, i) => (
                        <div key={i} className="a-pop-item" onClick={() => { setSearchOpen(false); setQ(""); router.push(r.href); }}>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 650 }}>{r.label}</div>
                            <div style={{ fontSize: 11, color: "var(--a-faint)" }}>{r.type} · {r.sub}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div ref={notifRef} style={{ position: "relative" }}>
                <button className="a-icobtn" onClick={() => { setNotifOpen((o) => !o); if (!notifOpen) void refreshNotifs(); }} aria-label="Notifications">
                  <Bell size={16} />
                  {unread > 0 && <span className="dot">{unread > 9 ? "9+" : unread}</span>}
                </button>
                {notifOpen && (
                  <div className="a-pop" style={{ width: 330, maxWidth: "88vw" }}>
                    <div className="a-pop-head">
                      <span>Notifications</span>
                      {unread > 0 && <button className="a-btn ghost sm" onClick={markAllRead}><Check size={12} />Mark all read</button>}
                    </div>
                    <div className="a-pop-scroll">
                      {notifs.length === 0 && <div style={{ padding: "18px 12px", fontSize: 12, color: "var(--a-faint)" }}>Nothing yet. New enquiries, quotes and messages will appear here.</div>}
                      {notifs.map((n) => (
                        <div key={n.id} className={`a-pop-item ${n.is_read ? "" : "unread"}`} onClick={() => void markRead(n)}>
                          <div style={{ width: 6, height: 6, borderRadius: 3, background: n.is_read ? "transparent" : "var(--a-accent)", marginTop: 5, flex: "0 0 auto" }} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: n.is_read ? 550 : 700 }}>{n.title}</div>
                            {n.body && <div style={{ fontSize: 11.5, color: "var(--a-mut)", marginTop: 1 }}>{n.body}</div>}
                            <div style={{ fontSize: 10.5, color: "var(--a-faint)", marginTop: 2 }}>{timeAgo(n.created_at)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div ref={profileRef} style={{ position: "relative" }}>
                <button className="a-icobtn" style={{ width: "auto", padding: "0 6px", gap: 6 }} onClick={() => setProfileOpen((o) => !o)} aria-label="Account menu">
                  <span style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--a-navy)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800 }}>{initials}</span>
                  <ChevronDown size={13} />
                </button>
                {profileOpen && (
                  <div className="a-pop" style={{ width: 230 }}>
                    <div style={{ padding: "10px 12px", borderBottom: "1px solid var(--a-line-soft)" }}>
                      <div style={{ fontWeight: 700, fontSize: 12.5 }}>{user.name}</div>
                      <div style={{ fontSize: 11.5, color: "var(--a-faint)" }}>{user.email}</div>
                      <span className="a-badge teal" style={{ marginTop: 5 }}>{ROLE_LABEL[user.role] || user.role}</span>
                    </div>
                    <Link href="/admin/profile" className="a-pop-item" onClick={() => setProfileOpen(false)}><CircleUser size={14} style={{ marginTop: 1, color: "var(--a-faint)" }} /><span>My profile & password</span></Link>
                    <a href="/" target="_blank" rel="noreferrer" className="a-pop-item"><ExternalLink size={14} style={{ marginTop: 1, color: "var(--a-faint)" }} /><span>View public website</span></a>
                    <div className="a-pop-item" onClick={logout} style={{ borderBottom: "none", color: "var(--a-err)" }}><LogOut size={14} style={{ marginTop: 1 }} /><span style={{ fontWeight: 650 }}>Sign out</span></div>
                  </div>
                )}
              </div>
            </div>
          </header>
          <div className="a-page">{children}</div>
        </div>
      </div>
    </ShellCtx.Provider>
  );
}
