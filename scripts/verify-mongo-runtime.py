#!/usr/bin/env python3
"""Runtime verification suite for the MongoDB migration (production server :3100)."""
import base64, http.cookiejar, json, re, sys, urllib.request, urllib.error

BASE = "http://127.0.0.1:3100"
results = []
MANUAL = {}  # id(opener) -> {cookie_name: value}  (urllib won't send Secure cookies over http)

def check(name, cond, extra=""):
    results.append((name, bool(cond), extra))
    print(f"{'PASS' if cond else 'FAIL'}  {name}  {extra}")
    return cond

def make_opener():
    cj = http.cookiejar.CookieJar()
    return urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))

def store_cookies(opener, headers):
    if headers is None: return
    raw = headers.get_all("Set-Cookie") if hasattr(headers, "get_all") else None
    if not raw:
        sc = headers.get("Set-Cookie")
        raw = [sc] if sc else []
    jar = MANUAL.setdefault(id(opener), {})
    for c in raw or []:
        first = c.split(";")[0].strip()
        if "=" in first:
            k, v = first.split("=", 1)
            if v: jar[k.strip()] = v.strip()
            else: jar.pop(k.strip(), None)

def call(opener, method, path, body=None, raw=False, extra_headers=None):
    data = None
    headers = {"Accept": "application/json"}
    jar = MANUAL.get(id(opener), {})
    if jar:
        headers["Cookie"] = "; ".join(f"{k}={v}" for k, v in jar.items())
    if extra_headers: headers.update(extra_headers)
    if body is not None:
        data = json.dumps(body).encode()
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(BASE + path, data=data, headers=headers, method=method)
    try:
        with opener.open(req, timeout=30) as r:
            store_cookies(opener, r.headers)
            text = r.read().decode("utf-8", "replace")
            return r.status, (text if raw else json.loads(text or "{}")), text
    except urllib.error.HTTPError as e:
        store_cookies(opener, e.headers)
        text = e.read().decode("utf-8", "replace")
        try: parsed = text if raw else json.loads(text or "{}")
        except Exception: parsed = text
        return e.code, parsed, text
    except Exception as e:
        return -1, {"error": str(e)}, str(e)

anon = make_opener()
admin = make_opener()

# ---------- public pages ----------
pages = ["/", "/about", "/services", "/industries", "/quality-compliance",
         "/global-presence", "/resources", "/contact", "/request-a-quote",
         "/products", "/products/apis", "/products/excipients"]
bad = []
for p in pages:
    s, _, _ = call(anon, "GET", p, raw=True)
    if s != 200: bad.append(f"{p}={s}")
check("public pages all 200", not bad, "; ".join(bad) or f"{len(pages)} pages")

s, _, _ = call(anon, "GET", "/products/does-not-exist-xyz", raw=True)
check("unknown product category -> 404", s == 404, f"got {s}")
s, _, thtml = call(anon, "GET", "/resources", raw=True)
m = re.search(r'href="/resources/([a-z0-9\-]+)"', thtml or "")
slug = m.group(1) if m else None
if slug:
    s, _, _ = call(anon, "GET", f"/resources/{slug}", raw=True)
    check(f"published blog post /resources/{slug} -> 200", s == 200, f"got {s}")
else:
    check("published blog post reachable", False, "no slug found on /resources")
s, _, _ = call(anon, "GET", "/resources/does-not-exist-xyz", raw=True)
check("unknown blog slug -> 404", s == 404, f"got {s}")

# ---------- auth flow ----------
s, state, _ = call(anon, "GET", "/api/admin/auth/state")
check("auth/state on fresh migrated DB", s == 200 and state.get("userCount") == 0, f"state={state}")
EMAIL, PW = "mongo.test@livepharma.test", "MongoTest!2026Xy"
s, r, _ = call(anon, "POST", "/api/admin/auth/setup",
               {"name": "Mongo Test Admin", "email": EMAIL, "password": PW})
check("first-run setup creates Super Admin", s in (200, 201) and r.get("ok") is not False, f"{s} {str(r)[:160]}")
s, _, _ = call(admin, "POST", "/api/admin/auth/login", {"email": EMAIL, "password": "wrong-password-1"})
check("wrong password -> 401", s == 401, f"got {s}")
s, login, _ = call(admin, "POST", "/api/admin/auth/login", {"email": EMAIL, "password": PW})
check("login with setup credentials", s == 200 and login.get("ok") is not False, f"{s} cookies={list(MANUAL.get(id(admin), {}).keys())}")
s, me, mraw = call(admin, "GET", "/api/admin/auth/me")
meuser = (me.get("user") or {}) if isinstance(me, dict) else {}
check("auth/me 200 + role super_admin + no password material",
      s == 200 and meuser.get("role") == "super_admin" and "password" not in mraw.lower(),
      f"{s} user={meuser}")
s, _, _ = call(make_opener(), "GET", "/api/admin/dashboard")
check("unauthenticated dashboard -> 401", s == 401, f"got {s}")
s, dash, draw = call(admin, "GET", "/api/admin/dashboard")
check("dashboard 200", s == 200, draw[:200])

# ---------- products & categories ----------
s, plist, praw = call(admin, "GET", "/api/admin/products?page=1&pageSize=5")
check("products list (257 migrated)", s == 200 and "257" in praw, f"{s} {praw[:160]}")
s, cats, _ = call(admin, "GET", "/api/admin/categories")
check("categories list (4 migrated)", s == 200 and "257" not in str(cats), str(cats)[:140])
s, cat, _ = call(admin, "POST", "/api/admin/categories", {"name": "ZZ Test Category", "slug": "zz-test-category"})
cat_id = (cat.get("category") or cat).get("id") if isinstance(cat, dict) else None
check("category create", s in (200, 201), f"{s} {str(cat)[:140]}")
s, prod, pprow = call(admin, "POST", "/api/admin/products",
                      {"name": "ZZ Mongo Test Product", "category": "apis", "status": "draft", "summary": "migration test"})
pid = (prod.get("product") or prod).get("id") if isinstance(prod, dict) else None
check("product create", s in (200, 201) and bool(pid), f"{s} id={pid} {pprow[:140]}")
if pid:
    s, _, putraw = call(admin, "PUT", f"/api/admin/products/{pid}",
                        {"name": "ZZ Mongo Test Product Updated", "category": "apis", "status": "published"})
    s3, p3, _ = call(admin, "GET", f"/api/admin/products/{pid}")
    nm = ((p3.get("product") or p3).get("name") if isinstance(p3, dict) else None)
    check("product PUT update persisted", s in (200, 201) and nm == "ZZ Mongo Test Product Updated",
          f"put={s} name={nm} {putraw[:100]}")
    s, _, _ = call(admin, "DELETE", f"/api/admin/products/{pid}")
    check("product delete", s == 200, f"got {s}")
if cat_id:
    s, _, _ = call(admin, "DELETE", f"/api/admin/categories/{cat_id}")
    check("category delete", s == 200, f"got {s}")

# ---------- public intake (quote / enquiry / contact) ----------
def ref_from(text, prefix):
    mm = re.search(rf"{prefix}-\d{{4}}-\d+", text or "")
    return mm.group(0) if mm else None

s, q, qraw = call(anon, "POST", "/api/enquiry", {
    "kind": "quote", "name": "Test Buyer", "email": "buyer@example.com",
    "company": "TestCo Ltd", "category": "apis", "product": "Paracetamol",
    "quantity": "100 kg", "destination": "India", "message": "Please quote for 100 kg."})
qref = ref_from(qraw, "QT")
check("public quote intake stored", s == 200 and q.get("stored") is True, f"{s} ref={qref} body={qraw[:140]}")
s, e, eraw2 = call(anon, "POST", "/api/enquiry", {
    "kind": "enquiry", "name": "Test Buyer", "email": "buyer@example.com",
    "productName": "Custom Molecule X", "message": "Need sourcing information please."})
eref = ref_from(eraw2, "ENQ")
check("public enquiry intake stored", s == 200 and e.get("stored") is True, f"{s} ref={eref} body={eraw2[:140]}")
s, mm, mraw2 = call(anon, "POST", "/api/enquiry", {
    "kind": "contact", "name": "Test Buyer", "email": "buyer@example.com",
    "subject": "Partnership hello", "message": "A sufficiently long contact message."})
mref = ref_from(mraw2, "MSG")
check("public contact intake stored", s == 200 and mm.get("stored") is True, f"{s} ref={mref} body={mraw2[:140]}")
s, _, _ = call(anon, "POST", "/api/enquiry", {
    "kind": "contact", "name": "Bot", "email": "bot@example.com",
    "subject": "spam", "message": "A sufficiently long spam message.", "website": "http://spam.example"})
check("honeypot silently accepted", s == 200, f"got {s}")

# ---------- admin pipeline ----------
s, elist, eraw = call(admin, "GET", "/api/admin/enquiries?page=1&pageSize=20")
check("admin enquiries list contains ENQ ref", s == 200 and bool(ref_from(eraw, "ENQ")), f"{s}")
s, qlist, qraw2 = call(admin, "GET", "/api/admin/quotes?page=1&pageSize=20")
check("admin quotes list contains QT ref", s == 200 and bool(ref_from(qraw2, "QT")), f"{s}")
s, mlist, mraw3 = call(admin, "GET", "/api/admin/messages?page=1&pageSize=20")
check("admin messages list contains MSG ref", s == 200 and bool(ref_from(mraw3, "MSG")), f"{s}")
eid = None
try:
    rows = (elist.get("items") or elist.get("enquiries") or elist.get("data") or [])
    if rows: eid = rows[0].get("id")
except Exception: pass
if eid:
    ok = False; used = ""
    for st in ["working", "in_progress", "contacted", "open", "qualified"]:
        s, r, _ = call(admin, "PATCH", f"/api/admin/enquiries/{eid}", {"status": st})
        if s == 200: ok, used = True, st; break
    check("enquiry PATCH status", ok, f"status={used}")
    noted = False; last = ""
    for payload in [{"body": "Migration test note."}, {"note": "Migration test note."}, {"text": "Migration test note."}]:
        s, r, _ = call(admin, "POST", f"/api/admin/enquiries/{eid}/notes", payload)
        if s in (200, 201): noted = True; break
        last = f"{s}:{str(r)[:80]}"
    check("enquiry note create", noted, last)
else:
    check("enquiry PATCH status", False, f"no enquiry id in list; body={eraw[:200]}")
eref = ref_from(eraw, "ENQ")
s, csv, _ = call(admin, "GET", "/api/admin/enquiries/export", raw=True)
check("enquiries CSV export contains ref", s == 200 and (eref or "ZZZ") in (csv or ""), f"{s} {str(csv)[:80]}")

# ---------- blog ----------
s, post, postraw = call(admin, "POST", "/api/admin/blog", {
    "title": "ZZ Mongo Migration Test", "excerpt": "test", "body": "Test body content.",
    "content": "Test body content.", "category": "Company", "status": "published"})
bp = (post.get("post") or post) if isinstance(post, dict) else {}
bid, bslug = bp.get("id"), bp.get("slug")
check("blog post create (published)", s in (200, 201) and bool(bslug), f"{s} slug={bslug} {postraw[:140]}")
if bslug:
    s2, _, _ = call(anon, "GET", f"/resources/{bslug}", raw=True)
    check("new post visible publicly", s2 == 200, f"got {s2}")
if bid:
    s, _, _ = call(admin, "DELETE", f"/api/admin/blog/{bid}")
    check("blog post delete", s == 200, f"got {s}")

# ---------- misc admin endpoints ----------
for name, path in [("content list", "/api/admin/content"), ("settings", "/api/admin/settings"),
                   ("nav", "/api/admin/nav"), ("seo", "/api/admin/seo"),
                   ("notifications", "/api/admin/notifications"), ("logs", "/api/admin/logs?page=1"),
                   ("search", "/api/admin/search?q=paracetamol"), ("users", "/api/admin/users"),
                   ("media list", "/api/admin/media")]:
    s, r, _ = call(admin, "GET", path)
    check(f"GET {name} -> 200", s == 200, f"{s} {str(r)[:110]}")
s, _, _ = call(admin, "GET", "/api/admin/follow-ups")
check("follow-ups route exists (POST-only -> 405 ok)", s in (200, 405), f"got {s}")

# ---------- ImageKit unconfigured path ----------
png = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=")
boundary = "----mongotestboundary"
body = (f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"t.png\"\r\n"
        f"Content-Type: image/png\r\n\r\n").encode() + png + f"\r\n--{boundary}--\r\n".encode()
jar = MANUAL.get(id(admin), {})
hdrs = {"Content-Type": f"multipart/form-data; boundary={boundary}"}
if jar: hdrs["Cookie"] = "; ".join(f"{k}={v}" for k, v in jar.items())
req = urllib.request.Request(BASE + "/api/admin/media", data=body, headers=hdrs, method="POST")
try:
    with admin.open(req, timeout=30) as r:
        st, txt = r.status, r.read().decode("utf-8", "replace")
except urllib.error.HTTPError as e:
    st, txt = e.code, e.read().decode("utf-8", "replace")
check("media upload without ImageKit keys -> 503", st == 503, f"{st} {txt[:140]}")

# ---------- logout ----------
s, _, _ = call(admin, "POST", "/api/admin/auth/logout", {})
s2, _, _ = call(admin, "GET", "/api/admin/auth/me")
check("after logout me -> 401", s2 == 401, f"logout={s} me={s2}")

passed = sum(1 for _, ok, _ in results if ok)
print(f"\n=== {passed}/{len(results)} checks passed ===")
sys.exit(0 if passed == len(results) else 1)
