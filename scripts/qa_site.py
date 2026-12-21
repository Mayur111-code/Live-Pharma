"""Public site QA sweep: status codes, console errors, key screenshots."""
import json, re, sys
from playwright.sync_api import sync_playwright

BASE = "http://localhost:3000"
ROUTES = [
    "/", "/about", "/products", "/products/apis", "/products/intermediates",
    "/products/excipients", "/products/finished-formulations",
    "/products/fdf-allopurinol", "/industries", "/services", "/quality-compliance",
    "/global-presence", "/resources", "/contact", "/request-a-quote",
    "/privacy-policy", "/terms-of-use", "/p/qa-two",
]
IGNORE = [re.compile(r"favicon"), re.compile(r"Download the React DevTools")]

results = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    cerr, perr, bad = [], [], []
    page.on("console", lambda m: cerr.append(m.text) if m.type == "error" and not any(r.search(m.text) for r in IGNORE) else None)
    page.on("pageerror", lambda e: perr.append(str(e)))
    page.on("response", lambda r: bad.append(f"{r.status} {r.url}") if r.status >= 400 else None)

    for route in ROUTES:
        cerr.clear(); perr.clear(); bad.clear()
        resp = page.goto(f"{BASE}{route}", wait_until="networkidle")
        page.wait_for_timeout(700)
        # scroll through the page to trigger reveal animations / lazy images
        page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
        page.wait_for_timeout(900)
        page.evaluate("window.scrollTo(0, 0)")
        page.wait_for_timeout(400)
        status = resp.status if resp else 0
        title = page.title()
        h1 = ""
        try: h1 = page.locator("h1").first.inner_text(timeout=2500).strip().replace("\n", " / ")[:60]
        except Exception: pass
        ok = status == 200 and not cerr and not perr and not bad
        results.append({"route": route, "status": status, "title": title[:70], "h1": h1, "cerr": list(cerr), "perr": list(perr), "bad": list(bad)})
        print(("OK  " if ok else "ERR ") + f"{route:32s} {status}  {title[:52]!r}")
        for c in cerr[:3]: print("     console:", c[:240])
        for e in perr[:3]: print("     pageerr:", e[:240])
        for b in bad[:4]: print("     bad    :", b[:240]);

    page.goto(f"{BASE}/", wait_until="networkidle"); page.wait_for_timeout(1200)
    page.screenshot(path="/tmp/qa_home.png")
    page.goto(f"{BASE}/products/apis", wait_until="networkidle"); page.wait_for_timeout(1200)
    page.screenshot(path="/tmp/qa_apis.png")
    browser.close()

failed = [r for r in results if r["status"] != 200 or r["cerr"] or r["perr"] or r["bad"]]
print(f"\n{len(results) - len(failed)}/{len(results)} public routes clean")
json.dump(results, open("/tmp/qa_site.json", "w"), indent=1)
sys.exit(0 if not failed else 1)
