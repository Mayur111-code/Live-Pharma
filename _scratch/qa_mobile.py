import os, json
from playwright.sync_api import sync_playwright

OUT = "/home/user/_scratch/shots3"
os.makedirs(OUT, exist_ok=True)
BASE = "http://localhost:3000"

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    # ---------- mobile ----------
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
    ctx.add_init_script("try{sessionStorage.setItem('lp-intro-seen','1')}catch(e){}")
    page = ctx.new_page()
    page.set_default_timeout(40000)
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)[:200]))

    page.goto(BASE + "/", wait_until="networkidle", timeout=60000)
    page.wait_for_timeout(1500)
    page.screenshot(path=f"{OUT}/m_home_hero.png")
    total = page.evaluate("document.documentElement.scrollHeight")
    print("mobile home height:", total)
    # check horizontal overflow
    ow = page.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth")
    print("horizontal overflow on home:", ow)

    ys = [700, 1500, 2300, 3100, 3900, 4700, 5500, 6300, 7100, 7900, 8700, 9500, 10300, 11100, 11900, 12700, 13500, 14300]
    for y in ys:
        if y > total: break
        page.evaluate("(y)=>{ if(window.__lenis) window.__lenis.scrollTo(y,{immediate:true,force:true}); window.scrollTo(0,y); }", y)
        page.wait_for_timeout(600)
        page.screenshot(path=f"{OUT}/m_home_{y:05d}.png")

    # menu overlay
    page.evaluate("window.scrollTo(0,0)")
    page.wait_for_timeout(700)
    page.screenshot(path=f"{OUT}/m_home_top.png")
    page.click('button[aria-label="Open menu"]', timeout=15000)
    page.wait_for_timeout(1200)
    page.screenshot(path=f"{OUT}/m_menu.png")
    page.keyboard.press("Escape")
    page.wait_for_timeout(600)

    # mobile products page
    page.goto(BASE + "/products", wait_until="networkidle", timeout=60000)
    page.wait_for_timeout(1200)
    page.screenshot(path=f"{OUT}/m_products_0.png")
    ow2 = page.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth")
    print("horizontal overflow on products:", ow2)
    page.evaluate("window.scrollTo(0, 1500)")
    page.wait_for_timeout(700)
    page.screenshot(path=f"{OUT}/m_products_1.png")

    # mobile quote page
    page.goto(BASE + "/request-a-quote", wait_until="networkidle", timeout=60000)
    page.wait_for_timeout(1200)
    page.screenshot(path=f"{OUT}/m_quote_0.png")
    ow3 = page.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth")
    print("horizontal overflow on quote:", ow3)

    print("MOBILE ERRORS:", errs[:10])
    ctx.close()

    # ---------- desktop: forms + mega menu ----------
    ctx2 = b.new_context(viewport={"width": 1440, "height": 900})
    ctx2.add_init_script("try{sessionStorage.setItem('lp-intro-seen','1')}catch(e){}")
    pg = ctx2.new_page()
    pg.set_default_timeout(40000)
    errs2 = []
    pg.on("pageerror", lambda e: errs2.append(str(e)[:200]))

    # mega menu open
    pg.goto(BASE + "/about", wait_until="networkidle", timeout=60000)
    pg.wait_for_timeout(1200)
    pg.hover('header button[aria-haspopup="true"]')
    pg.wait_for_timeout(900)
    pg.screenshot(path=f"{OUT}/d_megamenu.png")
    pg.mouse.move(720, 500)
    pg.wait_for_timeout(500)

    # quote form: submit empty → validation
    pg.goto(BASE + "/request-a-quote?product=Paracetamol&category=apis", wait_until="networkidle", timeout=60000)
    pg.wait_for_timeout(1200)
    pref = pg.input_value("#q-product")
    print("prefill product:", pref, "| category:", pg.input_value("#q-category"))
    pg.click('button[type="submit"]')
    pg.wait_for_timeout(700)
    pg.screenshot(path=f"{OUT}/d_quote_errors.png")
    alerts = pg.locator('[role="alert"]').count()
    print("validation alerts shown:", alerts)

    # fill and submit
    pg.fill("#q-name", "Asha Deshmukh")
    pg.fill("#q-company", "Meridian Formulations Pvt Ltd")
    pg.fill("#q-email", "asha@meridianform.example")
    pg.fill("#q-quantity", "500 kg trial")
    pg.fill("#q-destination", "Nairobi, Kenya")
    pg.fill("#q-message", "Need IP grade with COA and residual solvent statement.")
    pg.click('button[type="submit"]')
    pg.wait_for_timeout(2500)
    pg.screenshot(path=f"{OUT}/d_quote_success.png")
    print("success text visible:", pg.locator('text=Your requirement is in our hands').count())

    # product search interaction
    pg.goto(BASE + "/products", wait_until="networkidle", timeout=60000)
    pg.wait_for_timeout(1200)
    pg.fill("#product-search", "povidone")
    pg.wait_for_timeout(900)
    pg.screenshot(path=f"{OUT}/d_products_search.png")
    cnt = pg.locator('p[aria-live="polite"]').inner_text()
    print("search result count text:", cnt.replace("\n", " "))

    # category tab click
    pg.click('button[role="tab"]:has-text("Excipients")')
    pg.wait_for_timeout(800)
    pg.screenshot(path=f"{OUT}/d_products_excipients.png")

    # contact form validation + success
    pg.goto(BASE + "/contact", wait_until="networkidle", timeout=60000)
    pg.wait_for_timeout(1000)
    pg.fill("#c-name", "Rahul Sharma")
    pg.fill("#c-email", "rahul@example.com")
    pg.fill("#c-subject", "Partnership enquiry")
    pg.fill("#c-message", "We would like to discuss a supply arrangement for excipients.")
    pg.click('button[type="submit"]')
    pg.wait_for_timeout(2500)
    print("contact success:", pg.locator('text=Message received').count())
    pg.screenshot(path=f"{OUT}/d_contact_success.png")

    print("DESKTOP ERRORS:", errs2[:10])
    ctx2.close()
    b.close()
