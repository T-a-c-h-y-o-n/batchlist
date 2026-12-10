#!/usr/bin/env python3
"""Sayfa deposunun kendi ic tutarliligi. Urun verisi gerektirmez.

Bu betik site reposunda (batchlist) calisir; orada product/ klasoru yoktur.
Bu yuzden yalnizca sayfanin kendi icinde dogrulanabilecek seyleri kontrol eder.
Urun sayilari ile sayfa metni arasindaki karsilastirma ana depodaki
`scripts/verify_site.py` isidir ve orada calisir.

Kontroller:
  1. Iki HTML dosyasi iyi bicimli (etiket dengesi)
  2. em-dash / en-dash yok
  3. Sayfadaki yerel her href/src hedefi diskte var
  4. Ucretsiz ornek: 10 satir, BOM, kolon sayisi config ile ayni
  5. JSON-LD ayristirilir, fiyat config ile ayni
  6. config.js gerekli anahtarlari tanimliyor
  7. sitemap.xml icindeki her URL bir dosyaya karsilik geliyor
  8. Odeme butonlari data-checkout ile isaretli, ham CHECKOUT_URL yok

Kullanim:
    python3 scripts/check_page.py
Cikis kodu 0 = hepsi gecti.
"""
import csv
import json
import os
import re
import sys
import urllib.parse
from html.parser import HTMLParser
from xml.etree import ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = ["index.html", "privacy.html"]
VOID = {"br", "img", "meta", "link", "input", "hr", "source", "area", "base", "col", "embed", "param", "track", "wbr"}
results = []


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))


class Balance(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack = []
        self.errors = []

    def handle_starttag(self, tag, attrs):
        if tag not in VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack:
            self.errors.append("fazla kapanis: " + tag)
            return
        if self.stack[-1] == tag:
            self.stack.pop()
        elif tag in self.stack:
            while self.stack and self.stack[-1] != tag:
                self.errors.append("kapanmamis: " + self.stack.pop())
            if self.stack:
                self.stack.pop()
        else:
            self.errors.append("eslesmeyen: " + tag)


def main():
    config = open(os.path.join(ROOT, "config.js"), encoding="utf-8").read()
    price_m = re.search(r"BATCHLIST_PRICE\s*=\s*(\d+)", config)
    price = price_m.group(1) if price_m else ""

    htmldocs = {}
    for name in PAGES:
        path = os.path.join(ROOT, name)
        htmldocs[name] = open(path, encoding="utf-8").read() if os.path.exists(path) else ""

    # 1 ------------------------------------------------------------- HTML
    for name in PAGES:
        p = Balance()
        p.feed(htmldocs[name])
        check(f"HTML dengesi: {name}", htmldocs[name] and not p.stack and not p.errors, f"stack={p.stack} err={p.errors[:3]}")

    # 2 ------------------------------------------------------------- tire
    bad = []
    for name in PAGES + ["styles.css", "script.js", "config.js", "README.md"]:
        path = os.path.join(ROOT, name)
        if not os.path.exists(path):
            continue
        content = open(path, encoding="utf-8", errors="replace").read()
        if "\u2014" in content:
            bad.append(name + " (em-dash)")
        if "\u2013" in content:
            lines = [l for l in content.splitlines() if "\u2013" in l]
            if name.endswith(".css") and len(lines) == 1 and 'content: "\u2013"' in lines[0]:
                continue
            bad.append(name + " (en-dash)")
    check("em-dash / en-dash yok", not bad, f"{bad}")

    # 3 --------------------------------------------------- yerel baglantilar
    missing = []
    links = 0
    for name in PAGES:
        html = htmldocs[name]
        for attr in ("href", "src"):
            for value in re.findall(rf'{attr}="([^"]+)"', html):
                if value.startswith(("#", "mailto:", "tel:", "http://", "https://", "data:", "//")):
                    continue
                target = urllib.parse.urlparse(value).path
                if not target:
                    continue
                links += 1
                # Kok yol linkleri ("/privacy"): Vercel cleanUrls temiz URL
                # servis eder, dosya karsiligi privacy.html'dir.
                cands = [target.lstrip("/") or "index.html"]
                if target.startswith("/") and not os.path.splitext(target)[1]:
                    cands.append(target.lstrip("/") + ".html")
                if not any(os.path.exists(os.path.join(ROOT, c)) for c in cands):
                    missing.append(f"{name} -> {value}")
    check("yerel baglanti hedefleri var", not missing, f"eksik={missing} toplam={links}")

    # 4 ------------------------------------------------------- ucretsiz ornek
    sample_path = os.path.join(ROOT, "sample", "batchlist-free-10-rows.csv")
    raw = open(sample_path, "rb").read()
    rows = list(csv.DictReader(open(sample_path, encoding="utf-8-sig")))
    cols_m = re.search(r"(\d+)\s+columns", htmldocs["index.html"])
    claims = int(cols_m.group(1)) if cols_m else 0
    check("ornek: BOM var", raw.startswith(b"\xef\xbb\xbf"), "utf-8-sig")
    check("ornek: 10 satir", len(rows) == 10, f"satir={len(rows)}")
    check("ornek: kolon sayisi sayfa metniyle ayni", len(rows[0]) == claims, f"csv={len(rows[0])} sayfa={claims}")
    check("ornek: her satir dolu company", all(r["company"].strip() for r in rows), "bos firma yok")

    # 5 ------------------------------------------------------------- JSON-LD
    blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', htmldocs["index.html"], re.S)
    ld_ok = False
    ld_info = "blok yok"
    if blocks:
        try:
            data = json.loads(blocks[0])
            offer = data.get("offers", {})
            ld_ok = offer.get("price") == price and offer.get("priceCurrency") == "USD" and bool(offer.get("priceValidUntil"))
            ld_info = f'fiyat={offer.get("price")} config={price} gecerli={offer.get("priceValidUntil")}'
        except Exception as exc:  # noqa: BLE001
            ld_info = str(exc)
    check("JSON-LD gecerli ve fiyat ayni", ld_ok, ld_info)

    # 6 ------------------------------------------------------------- config
    for key in (
        "BATCHLIST_CONTACT",
        "BATCHLIST_FORMSPREE",
        "BATCHLIST_CHECKOUT",
        "BATCHLIST_CHECKOUT_TEAM",
        "BATCHLIST_PRICE",
        "BATCHLIST_PRICE_REGULAR",
        "BATCHLIST_ANALYTICS",
    ):
        check(f"config: {key}", key in config, "tanimli")

    # 7 ----------------------------------------------------------- sitemap
    sm = ET.parse(os.path.join(ROOT, "sitemap.xml")).getroot()
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locs = [u.find("s:loc", ns).text for u in sm.findall("s:url", ns)]
    dead = []
    for loc in locs:
        rel = urllib.parse.urlparse(loc).path.lstrip("/") or "index.html"
        # Vercel "cleanUrls" ile /privacy gibi uzantisiz yollar da gecerli.
        cands = [rel]
        if not os.path.splitext(rel)[1]:
            cands.append(rel + ".html")
        if not any(os.path.exists(os.path.join(ROOT, c)) for c in cands):
            dead.append(loc)
    check("sitemap: her URL bir dosyaya karsilik geliyor", not dead and len(locs) >= 2, f"olu={dead} adet={len(locs)}")

    # 7b ------------------------------------------------- og:image gercekten var mi
    # Bir kez kırıldı: og-batchlist.png silindi, meta etiketi 404'e bakan bir
    # adres gosteriyordu. Artik dosya ve olculer yerelde dogrulanir.
    og = re.search(r'<meta property="og:image" content="([^"]+)"', htmldocs["index.html"])
    og_file = ""
    if og:
        rel = urllib.parse.urlparse(og.group(1)).path.lstrip("/")
        og_file = os.path.join(ROOT, rel)
    check("og:image dosyasi var", bool(og) and os.path.exists(og_file), og.group(1) if og else "etiket yok")

    if os.path.exists(og_file):
        import struct
        with open(og_file, "rb") as fh:
            head = fh.read(24)
        real_w = real_h = 0
        if head[:8] == b"\x89PNG\r\n\x1a\n":
            real_w, real_h = struct.unpack(">II", head[16:24])
        want_w = re.search(r'og:image:width" content="(\d+)"', htmldocs["index.html"])
        want_h = re.search(r'og:image:height" content="(\d+)"', htmldocs["index.html"])
        check(
            "og:image olculeri etiketle ayni",
            bool(want_w) and bool(want_h) and int(want_w.group(1)) == real_w and int(want_h.group(1)) == real_h,
            f"dosya={real_w}x{real_h} etiket={want_w.group(1) if want_w else '?'}x{want_h.group(1) if want_h else '?'}",
        )
        check(
            "og:image boyutu 1 MB altinda",
            os.path.getsize(og_file) < 1024 * 1024,
            f"{os.path.getsize(og_file) // 1024} KB",
        )

    # 8 ----------------------------------------------------------- checkout
    buttons = re.findall(r'<a[^>]+data-checkout="([a-z]+)"[^>]*>', htmldocs["index.html"])
    check("iki odeme butonu isaretli", sorted(buttons) == ["single", "team"], f"{buttons}")
    check("ham CHECKOUT_URL yok", "CHECKOUT_URL" not in htmldocs["index.html"], "JS yoksa mailto'ya duser")
    check("mailto yedegi var", 'href="mailto:info@ai2eo.com?subject=Batchlist' in htmldocs["index.html"], "404 yok")

    failed = 0
    for name, ok, detail in results:
        if not ok:
            failed += 1
    print()
    for name, ok, detail in results:
        print(f"  [{'PASS' if ok else 'FAIL'}] {name:<48} {detail}")
    print(f"\n  {len(results) - failed}/{len(results)} kontrol gecti")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
