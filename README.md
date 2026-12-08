# Batchlist

**Who launched in YC's Fall 2026 batch?** Batchlist answers that with one file: the
160 AI companies in Y Combinator's Fall 2026 batch, each row carrying the founder's
name, role and personal LinkedIn, plus a company email that passed an MX check.

Sold once for **$97**, delivered as CSV and XLSX. Live at
**https://batchlist.ai2eo.com**

This repository is the landing page for that product, the free 10-row sample, and
the scripts that keep the numbers on the page honest.

## The product in one table

| | |
|---|---|
| Companies | 160, one row each, 23 columns |
| Founder name, role and LinkedIn | 156 |
| Company emails, every one MX-checked | 78 |
| Email types | 6 founder, 6 named, 19 `founders@`, 47 shared inbox |
| Pattern guesses only, labelled `assumed` | 82 companies x 3 |
| Hiring at build time | 16 |
| Launched in the 90 days before build | 129 |
| Batch size in YC's own directory | 239 companies |
| Price | $97 once, no subscription |
| Free sample | 10 real rows, no email required |

Every row carries the YC page URL it was built from and the date it was built.

## What is in this repository

```
sales-page/
  index.html                        the landing page
  styles.css                        one stylesheet, no build step
  script.js                         notify form, checkout link patch, scroll reveal
  config.js                         runtime config, the two EDIT ME fields
  robots.txt  sitemap.xml           indexing
  vercel.json                       static deploy, security headers, csv download header
  sample/batchlist-free-10-rows.csv ten real rows, free
  assets/og-batchlist.png           1200x630 social card
```

No framework, no bundler, no `npm install`, nothing to compile. The only external
request the page makes is the Google Fonts stylesheet, loaded without blocking render
and with a local fallback stack behind it. GitHub holds the source, Vercel serves the
folder.

## Deploy on Vercel from GitHub

1. Push this repository to GitHub.
2. In Vercel: **Add New**, **Project**, then import the repository.
3. Set **Root Directory** to `sales-page`. Framework preset **Other**, build command
   empty, output directory empty. Vercel serves the files as they are.
4. Deploy. `sales-page/vercel.json` takes over from there: clean URLs, no trailing
   slash, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, and a
   `Content-Disposition: attachment` header so the free sample downloads instead of
   opening in the browser.
5. Add the domain `batchlist.ai2eo.com` in **Settings**, **Domains**, and point the
   DNS record at Vercel (`cname.vercel-dns.com` for a CNAME on a subdomain).

Preview deployments work without any configuration change.

## Local preview

```bash
cd sales-page
python3 -m http.server 8080
# http://127.0.0.1:8080
```

## Two fields to fill before launch

Both are marked `EDIT ME`.

| Field | Where | If left empty |
|---|---|---|
| `BATCHLIST_CHECKOUT` | `config.js` | The buy button keeps pointing at the `CHECKOUT_URL` placeholder. You can also replace the placeholder in `index.html` instead. |
| `BATCHLIST_FORMSPREE` | `config.js` | The notify form opens the visitor's mail app with a prefilled message to `info@ai2eo.com`. No lead is lost, you just read them by hand. |

## Sections on the page, in order

Ticker, sticky nav, hero with a real-rows card, 4 item trust strip, problem, 4 steps,
three sample rows, how the file was built, pricing, column table, other packages,
who it is for and not for, free 10-row download, next-batch form, 12 FAQs, dark final
CTA, 4 column footer.

## Design system

The page is a copy of the A50 page in `Api_Monetization/AI_Act/web`, on purpose: same
stylesheet, same fonts, same palette, same section order. `styles.css` differs from
that file in exactly three places:

- the header comment,
- `.scan-section` also answers to `.band-accent`,
- two pill variants, `.pill-ok` and `.pill-info`, for the `FOUNDER` and `NAMED` email
  labels. The green already exists in the file (`#16a34a`), so no new colour enters
  the palette.

Palette: paper `#fff7ed`, surface `#fffbf5`, ink `#1c1917`, accent `#c2410c`, dark
`#111817`. Type: Big Shoulders Display for headings, IBM Plex Sans for body, IBM Plex
Mono for labels and tables, Special Elite for the wordmark.

## Keeping the numbers true

Every figure on the page comes from `../product/stats.json`, which is written by
`../scripts/build_product.py`. If the product is rebuilt, the page has to be re-checked
before it is deployed.

```bash
# rebuild the CSV, the stats and the XLSX
python3 ../scripts/build_product.py --in ../product_raw_f26.csv --verified-on 2026-12-08
python3 ../scripts/make_xlsx.py --in ../product/yc-fall-2026-ai-startups.csv \
    --out ../product/yc-fall-2026-ai-startups.xlsx

# 35 content checks: numbers vs stats.json, sample rows vs the CSV, links, JSON-LD,
# dash policy, stylesheet drift, checkout placeholder
python3 ../scripts/verify_site.py

# computed styles and layout in a real browser, compared against the A50 page
python3 ../scripts/verify_page.py
```

`verify_site.py` exits non-zero when anything drifts, so it can be the CI gate.

## Scope and limits

- The source data is public. What is being sold is the compilation, the founder
  matching, the email validation and the time.
- Batchlist is not affiliated with, endorsed by, or sponsored by Y Combinator.
- An MX check proves the domain accepts mail. It does not prove a specific mailbox is
  read. The 78 delivered addresses are labelled with what they actually are.
- Pattern guesses live in their own column, marked `assumed`, and never enter the
  `email` column.
- The AI filter is a keyword filter over each company's own description text. It is a
  filter, not a judgement: two Fall 2026 companies whose long description mentions AI
  are not in this edition.
- The file is a snapshot of 8 December 2026, not a live feed.

## Repository metadata for GitHub

**About** (paste into the description field):

> Landing page for Batchlist: the 160 AI startups in Y Combinator's Fall 2026 batch,
> each mapped to its founder name, role and LinkedIn, with 78 MX-checked company
> emails. Static HTML and CSS, no build step, deployed on Vercel.

**Website field:** https://batchlist.ai2eo.com

**Topics:** `ycombinator` `yc` `startup-data` `lead-generation` `dataset`
`landing-page` `static-site` `vercel` `html` `css`

## Licence and contact

The site code is here to be read. The data file is sold under a one-team licence and
is not included in this repository; only ten sample rows are.

Contact: info@ai2eo.com
