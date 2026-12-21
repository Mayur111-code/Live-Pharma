import os, json
from playwright.sync_api import sync_playwright

OUT = "/home/user/_scratch/shots4"
os.makedirs(OUT, exist_ok=True)
BASE = "http://localhost:3000"

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"])

    # --- fresh session: preloader + homepage hero after intro ---
    ctx = b.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page(); page.set_default_timeout(40000)
    errs = []; page.on("pageerror", lambda e: errs.append(str(e)[:160]))
    page.goto(BASE + "/", wait_until="domcontentloaded", timeout=60000)
    page.wait_for_timeout(900)
    page.screenshot(path=f"{OUT}/preloader.png")
    page.wait_for_timeout(3600)
    page.screenshot(path=f"{OUT}/home_hero_desktop.png")
    # scroll to expertise to verify non-overlap after fix
    for y in (2500, 3300, 4100):
        page.evaluate("(y)=>{ if(window.__lenis) window.__lenis.scrollTo(y,{immediate:true,force:true}); window.scrollTo(0,y); }", y)
        page.wait_for_timeout(700)
        page.screenshot(path=f"{OUT}/home_y{y}.png")
    ctx.close()

    # --- remaining pages desktop ---
    ctx = b.new_context(viewport={"width": 1440, "height": 900})
    ctx.add_init_script("try{sessionStorage.setItem('lp-intro-seen','1')}catch(e){}")
    page = ctx.new_page(); page.set_default_timeout(40000)
    page.on("pageerror", lambda e: errs.append(str(e)[:160]))
    jobs = [
        ("industries", "/industries", [0, 800, 1600, 2400]),
        ("quality", "/quality-compliance", [0, 800, 1600, 2400]),
        ("global", "/global-presence", [0, 800, 1600]),
        ("privacy", "/privacy-policy", [0, 700]),
        ("notfound", "/this-page-does-not-exist", [0]),
        ("excipients", "/products/excipients", [0, 800, 1600]),
        ("contact2", "/contact", [0, 800]),
    ]
    for name, path, ys in jobs:
        resp = page.goto(BASE + path, wait_until="networkidle", timeout=60000)
        page.wait_for_timeout(1100)
        print(name, "status", resp.status if resp else "?")
        for y in ys:
            page.evaluate("(y)=>{ if(window.__lenis) window.__lenis.scrollTo(y,{immediate:true,force:true}); window.scrollTo(0,y); }", y)
            page.wait_for_timeout(600)
            page.screenshot(path=f"{OUT}/{name}_{y:04d}.png")
    print("ERRORS:", errs[:8])
    ctx.close()
    b.close()
