import os, json, sys
from playwright.sync_api import sync_playwright

OUT = "/home/user/_scratch/shots2"
os.makedirs(OUT, exist_ok=True)
BASE = "http://localhost:3000"

def shoot_pages():
    pages = [
        ("home", "/", 1440, 900, [0, 900, 1700, 2500, 3300, 4100, 4900, 5700, 6500, 7300, 8100, 8900, 9700, 10500, 11300, 12100, 12900, 13700, 14500, 15300, 16100]),
        ("about", "/about", 1440, 900, [0, 800, 1600, 2400, 3200, 4000, 4800]),
        ("products", "/products", 1440, 900, [0, 800, 1500]),
        ("apis", "/products/apis", 1440, 900, [0, 800]),
        ("quote", "/request-a-quote", 1440, 900, [0, 700, 1400]),
        ("services", "/services", 1440, 900, [0, 800, 1600, 2400]),
        ("contact", "/contact", 1440, 900, [0, 800]),
        ("resources", "/resources", 1440, 900, [0, 800]),
        ("article", "/resources/sourcing-apis-india", 1440, 900, [0, 800]),
        ("quality", "/quality-compliance", 1440, 900, [0, 800, 1600]),
    ]

    with sync_playwright() as p:
        b = p.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = b.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()
        page.set_default_timeout(40000)
        errs = []
        page.on("pageerror", lambda e: errs.append(f"{page.url}: {str(e)[:200]}"))
        failed = []
        page.on("response", lambda r: failed.append(f"{r.status} {r.url}") if r.status >= 400 else None)

        # skip intro on first load by presetting sessionStorage
        ctx.add_init_script("try{sessionStorage.setItem('lp-intro-seen','1')}catch(e){}")

        for name, path, w, h, ys in pages:
            page.set_viewport_size({"width": w, "height": h})
            page.goto(BASE + path, wait_until="networkidle", timeout=60000)
            page.wait_for_timeout(1300)
            for y in ys:
                page.evaluate("""(y) => { if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true }); window.scrollTo(0, y); }""", y)
                page.wait_for_timeout(650)
                try:
                    page.screenshot(path=f"{OUT}/{name}_{y:05d}.png", timeout=25000)
                except Exception as e:
                    print("fail shot", name, y, str(e)[:80])
            print("done", name, "height:", page.evaluate("document.documentElement.scrollHeight"))
        print("PAGEERRORS:", json.dumps(errs[:20], indent=1))
        print("FAILED RESOURCES:", sorted(set(failed))[:20])
        b.close()

shoot_pages()
