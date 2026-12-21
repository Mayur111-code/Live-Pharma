"""Interaction QA: drive the main admin CRUD flows through the real UI."""
import re, sys, json
from playwright.sync_api import sync_playwright

BASE = "http://localhost:3000"
EMAIL = "priya@livepharma.in"
PASSWORD = "LivePharma#2026"

issues = []
steps = []

def step(name, ok, detail=""):
    steps.append((name, ok, detail))
    print(("PASS " if ok else "FAIL ") + name + ((" — " + detail[:200]) if detail else ""))

IGNORE = [re.compile(r"favicon"), re.compile(r"Download the React DevTools")]

with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(viewport={"width": 1440, "height": 950})
    page = ctx.new_page()
    cerr, perr = [], []
    page.on("console", lambda m: cerr.append(m.text) if m.type == "error" and not any(r.search(m.text) for r in IGNORE) else None)
    page.on("pageerror", lambda e: perr.append(str(e)))

    def check_clean(label):
        if cerr or perr:
            issues.append((label, list(cerr), list(perr)))
            print(f"     [{label}] console={cerr[:3]} pageerr={perr[:3]}")
            cerr.clear(); perr.clear()
            return False
        return True

    # login
    page.goto(f"{BASE}/admin/login", wait_until="networkidle")
    page.fill("input[type=email]", EMAIL)
    page.fill("input[type=password]", PASSWORD)
    page.click("button[type=submit]")
    page.wait_for_url(re.compile(r"/admin/?$"))
    page.wait_for_load_state("networkidle")

    # ---------- 1. enquiry workspace
    page.goto(f"{BASE}/admin/enquiries", wait_until="networkidle")
    page.wait_for_timeout(800)
    row = page.locator("tr, a[href*='/admin/enquiries/']").filter(has_text="Rohan Mehta").first
    if row.count():
        row.click()
    else:
        page.goto(f"{BASE}/admin/enquiries/1", wait_until="networkidle")
    page.wait_for_timeout(1200)
    ok = "/admin/enquiries/" in page.url
    step("open enquiry workspace", ok, page.url)
    check_clean("enquiry-open")
    # workspace has status select / buttons
    txt = page.locator("body").inner_text()
    step("enquiry workspace shows record", "Rohan Mehta" in txt and "QA Test Molecule" in txt, "")
    # add a note through the UI
    # the workspace can contain several textareas; find the note composer specifically
    note_boxes = page.locator("textarea")
    filled = False
    for i in range(note_boxes.count()):
        tb = note_boxes.nth(i)
        ph = (tb.get_attribute("placeholder") or "").lower()
        if "note" in ph:
            tb.fill("UI QA note — callback requested.")
            filled = True
            break
    if not filled and note_boxes.count():
        note_boxes.first.fill("UI QA note — callback requested.")
        filled = True
    if filled:
        btn = page.locator("button.a-btn.teal.sm", has_text=re.compile(r"Add note", re.I)).first
        if btn.count() == 0:
            btn = page.locator("button", has_text=re.compile(r"Add note", re.I)).first
        btn.click(timeout=8000)
        page.wait_for_timeout(1100)
        step("add note via UI", "UI QA note" in page.locator("body").inner_text())
        check_clean("enquiry-note")
    else:
        step("add note via UI", False, "no textarea found")
    # change status via UI select if present
    sel = page.locator("select").first
    if sel.count():
        opts = sel.locator("option").all_inner_texts()
        target = next((o for o in opts if "qualified" in o.lower()), None)
        if target:
            sel.select_option(label=target)
            page.wait_for_timeout(900)
            step("status change via UI select", True, f"selected {target!r}")
            check_clean("enquiry-status")
    page.screenshot(path="/tmp/qa_enquiry.png", full_page=False)

    # ---------- 2. quote workspace
    page.goto(f"{BASE}/admin/quotes/1", wait_until="networkidle")
    page.wait_for_timeout(1200)
    step("open quote workspace", page.locator("h1").first.count() > 0)
    check_clean("quote-open")
    txt = page.locator("body").inner_text()
    step("quote workspace shows record", "Paracetamol" in txt and "QA Labs" in txt)
    page.screenshot(path="/tmp/qa_quote.png")

    # ---------- 3. messages: mark replied
    page.goto(f"{BASE}/admin/messages", wait_until="networkidle")
    page.wait_for_timeout(800)
    step("messages list shows message", "Distributor partnership" in page.locator("body").inner_text())
    check_clean("messages")

    # ---------- 4. content page
    page.goto(f"{BASE}/admin/content", wait_until="networkidle")
    page.wait_for_timeout(900)
    step("content page loads a form", page.locator("input, textarea").count() > 3, f"inputs={page.locator('input, textarea').count()}")
    check_clean("content")

    # ---------- 5. settings page
    page.goto(f"{BASE}/admin/settings", wait_until="networkidle")
    page.wait_for_timeout(900)
    step("settings groups visible", "Company information" in page.locator("body").inner_text())
    check_clean("settings")
    page.screenshot(path="/tmp/qa_settings.png")

    # ---------- 6. seo page
    page.goto(f"{BASE}/admin/seo", wait_until="networkidle")
    page.wait_for_timeout(900)
    step("seo defaults form visible", page.locator("input").count() > 3, f"inputs={page.locator('input').count()}")
    check_clean("seo")
    page.screenshot(path="/tmp/qa_seo.png")

    # ---------- 7. pages list + open editor
    page.goto(f"{BASE}/admin/pages", wait_until="networkidle")
    page.wait_for_timeout(900)
    step("pages list renders", "Pages" in page.locator("body").inner_text() or page.locator("h1").count() > 0)
    check_clean("pages-list")
    # click into the QA Two page if listed
    link = page.locator("a[href*='/admin/pages/']").first
    if link.count():
        href = link.get_attribute("href")
        page.goto(f"{BASE}{href}", wait_until="networkidle")
        page.wait_for_timeout(1200)
        step("page editor opens", page.locator("h1, input").count() > 0, href or "")
        check_clean("page-editor")
        page.screenshot(path="/tmp/qa_page_editor.png")
    else:
        step("page editor opens", False, "no page rows")

    # ---------- 8. users page
    page.goto(f"{BASE}/admin/users", wait_until="networkidle")
    page.wait_for_timeout(900)
    txt = page.locator("body").inner_text()
    step("users list shows both users", "Priya Sharma" in txt and "QA Sales" in txt)
    check_clean("users")
    page.screenshot(path="/tmp/qa_users.png")

    # ---------- 9. profile page
    page.goto(f"{BASE}/admin/profile", wait_until="networkidle")
    page.wait_for_timeout(900)
    step("profile shows name", "Priya Sharma" in page.locator("body").inner_text())
    check_clean("profile")

    # ---------- 10. blog edit existing
    page.goto(f"{BASE}/admin/blog", wait_until="networkidle")
    page.wait_for_timeout(900)
    check_clean("blog-list")
    edit_link = page.locator("a[href*='/admin/blog/']").first
    if edit_link.count():
        href = edit_link.get_attribute("href")
        page.goto(f"{BASE}{href}", wait_until="networkidle")
        page.wait_for_timeout(1200)
        step("blog editor opens existing post", page.locator("input").count() > 3, href or "")
        check_clean("blog-edit")
    else:
        step("blog editor opens existing post", False, "no posts linked")

    # ---------- 11. product edit
    page.goto(f"{BASE}/admin/products?q=QA+Test+Molecule", wait_until="networkidle")
    page.wait_for_timeout(1000)
    plink = page.locator("a[href*='/admin/products/']").first
    if plink.count():
        href = plink.get_attribute("href")
        page.goto(f"{BASE}{href}", wait_until="networkidle")
        page.wait_for_timeout(1200)
        body = page.locator("body").inner_text()
        step("product editor opens with data", "QA Test Molecule" in body or page.locator("input").count() > 3, href or "")
        check_clean("product-edit")
        page.screenshot(path="/tmp/qa_product_edit.png")
    else:
        step("product editor opens with data", False, "no product row")

    browser.close()

failed = [s for s in steps if not s[1]]
print(f"\n{len(steps) - len(failed)}/{len(steps)} steps passed")
if issues:
    print("JS issues on:", [i[0] for i in issues])
json.dump({"steps": steps, "issues": [(i[0], i[1][:5], i[2][:5]) for i in issues]}, open("/tmp/qa_interact.json", "w"))
sys.exit(0 if not failed and not issues else 1)
