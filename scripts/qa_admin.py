"""Browser QA sweep of the LIVE PHARMA admin console.

Logs in through the real login form, then visits every console page and records
console errors, uncaught page errors, failed network requests and the visible H1.
"""
import json
import re
import sys
from playwright.sync_api import sync_playwright

BASE = "http://localhost:3000"
EMAIL = "priya@livepharma.in"
PASSWORD = "LivePharma#2026"

PAGES = [
    ("/admin", "Dashboard"),
    ("/admin/products", "Products"),
    ("/admin/products/new", None),
    ("/admin/categories", "Categories"),
    ("/admin/enquiries", None),
    ("/admin/quotes", None),
    ("/admin/messages", None),
    ("/admin/content", None),
    ("/admin/pages", None),
    ("/admin/blog", None),
    ("/admin/blog/new", None),
    ("/admin/media", None),
    ("/admin/seo", None),
    ("/admin/settings", None),
    ("/admin/users", None),
    ("/admin/logs", None),
    ("/admin/profile", None),
]

IGNORE = [
    re.compile(r"favicon"),
    re.compile(r"Download the React DevTools"),
]

def ignorable(text: str) -> bool:
    return any(r.search(text) for r in IGNORE)

def main():
    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()

        console_errors = []
        page_errors = []
        bad_responses = []

        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" and not ignorable(m.text) else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)))
        page.on("response", lambda r: bad_responses.append(f"{r.status} {r.request.method} {r.url}") if r.status >= 400 and "/api/" in r.url else None)

        # ---- login through the form
        page.goto(f"{BASE}/admin/login", wait_until="networkidle")
        page.fill("input[type=email]", EMAIL)
        page.fill("input[type=password]", PASSWORD)
        page.click("button[type=submit]")
        page.wait_for_url(re.compile(r"/admin/?$"), timeout=15000)
        page.wait_for_load_state("networkidle")
        print("login ok ->", page.url)

        for path, _ in PAGES:
            console_errors.clear(); page_errors.clear(); bad_responses.clear()
            resp = page.goto(f"{BASE}{path}", wait_until="networkidle")
            page.wait_for_timeout(900)
            status = resp.status if resp else None
            h1 = ""
            try:
                h1 = page.locator("h1").first.inner_text(timeout=3000).strip().replace("\n", " / ")
            except Exception:
                h1 = "(no h1)"
            body_len = len(page.locator("body").inner_text())
            results.append({
                "path": path, "status": status, "h1": h1[:80], "body_len": body_len,
                "console": list(console_errors), "pageerrors": list(page_errors), "bad": list(bad_responses),
            })
            flag = "OK " if not console_errors and not page_errors and not bad_responses and status == 200 else "ERR"
            print(f"{flag} {path:28s} {status}  h1={h1[:50]!r} len={body_len}")
            for c in console_errors[:4]: print("     console:", c[:300])
            for e in page_errors[:4]: print("     pageerr:", e[:300])
            for b in bad_responses[:6]: print("     badreq :", b[:300])

        browser.close()

    bad = [r for r in results if r["console"] or r["pageerrors"] or r["bad"] or r["status"] != 200]
    print(f"\n{len(results) - len(bad)}/{len(results)} pages clean")
    with open("/tmp/qa_admin_result.json", "w") as f:
        json.dump(results, f, indent=1)
    sys.exit(0 if not bad else 1)

if __name__ == "__main__":
    main()
