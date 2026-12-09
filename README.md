# Batchlist

**Who launched in YC's Fall 2026 batch?** Batchlist answers that with one file: the
160 AI companies in Y Combinator's Fall 2026 batch, 312 founders with name, role and
personal LinkedIn, and 78 company emails that passed an MX check.

Sold once for **$47 at the launch price** ($97 after 31 December 2026), delivered as
two CSVs and one XLSX. Live at **https://batchlist.ai2eo.com**

This repository is the landing page for that product, the free 10-row sample, and
the scripts that keep the numbers on the page honest.

## The product in one table

| | |
|---|---|
| Companies | 160, one row each, 26 columns |
| Founders, one row each | 312, all 312 with a personal LinkedIn profile |
| Companies with two or more founders | 123 |
| Company LinkedIn pages | 139 |
| Company emails, every one MX-checked | 78 |
| Email types | 10 `founder`, 15 `founders@`, 4 `team@`, 47 `shared`, 2 `unmatched` |
| Pattern guesses only, labelled `assumed` | 82 companies x 3 |
| Hiring at build time | 16 |
| Launched in the 90 days before build | 129 |
| Batch size in YC's own directory | 239 companies |
| Price | $47 launch, then $97 once, no subscription |
| Free sample | 10 real rows, no email required |

Every row carries the YC page URL it was built from and the date it was built.

## What is in this repository

```
sales-page/
  index.html                        the landing page
  privacy.html                      what the data is, lawful basis, removal requests
  styles.css                        one stylesheet, no build step
  script.js                         notify form, checkout links, analytics hook, reveal
  config.js                         runtime config, the EDIT ME fields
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
3. Leave **Root Directory** at its default: this repository root *is* the page. Framework
   preset **Other**, build command empty, output directory empty. Vercel serves the files
   as they are.
4. Deploy. `vercel.json` takes over from there: clean URLs, no trailing slash,
   `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, and a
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

## Fields to fill before launch

All are marked `EDIT ME` in `config.js`.

| Field | If left empty |
|---|---|
| `BATCHLIST_CHECKOUT` | The buy button opens a prefilled order email to `info@ai2eo.com`. No 404, no lost order. |
| `BATCHLIST_CHECKOUT_TEAM` | The team licence button does the same, with its own subject line. |
| `BATCHLIST_FORMSPREE` | The notify form opens the visitor's mail app with a prefilled message to `info@ai2eo.com`. No lead is lost, you just read them by hand. |
| `BATCHLIST_ANALYTICS` | Nothing is loaded. No cookie, no script, no request. |

`BATCHLIST_PRICE` and `BATCHLIST_PRICE_REGULAR` must match the text in `index.html`.
`verify_site.py` fails when they drift.

## Sections on the page, in order

Ticker, sticky nav, hero with a real-rows card, 4 item trust strip, problem, 4 steps,
three sample rows, how the file was built, pricing with a single and a team button,
column table, other packages, who it is for and not for, free 10-row download,
next-batch form, 14 FAQs, dark final CTA, 4 column footer with the privacy link.

## Design system

The page is a copy of the A50 page in `Api_Monetization/AI_Act/web`, on purpose: same
stylesheet, same fonts, same palette, same section order. `styles.css` differs from
that file in exactly three places:

- the header comment,
- `.scan-section` also answers to `.band-accent`,
- two pill variants, `.pill-ok` and `.pill-info`, for the `FOUNDER` and `TEAM@` email
  labels. The colours already exist in the file, so no new colour enters the palette.

Palette: paper `#fff7ed`, surface `#fffbf5`, ink `#1c1917`, accent `#c2410c`, dark
`#111817`. Type: Big Shoulders Display for headings, IBM Plex Sans for body, IBM Plex
Mono for labels and tables, Special Elite for the wordmark.

## Keeping the numbers true

Every figure on the page comes from `../product/stats.json`, which is written by
`../scripts/build_product.py`. If the product is rebuilt, the page has to be re-checked
before it is deployed.

```bash
# rebuild the CSVs, the stats, the XLSX and the sample
python3 ../scripts/fetch_founders.py
python3 ../scripts/build_product.py --in ../product_raw_f26.csv --verified-on 2026-12-08
python3 ../scripts/make_xlsx.py --in ../product/yc-fall-2026-ai-startups.csv \
    --out ../product/yc-fall-2026-ai-startups.xlsx \
    --second ../product/yc-fall-2026-ai-startups-founders.csv
python3 ../scripts/make_sample.py

# 73 content checks: numbers vs stats.json, sample rows vs the CSV, links, JSON-LD,
# dash policy, stylesheet drift, checkout fallback, zip contents, privacy page
python3 ../scripts/verify_site.py

# unit tests for the email classifier and the LinkedIn normaliser
python3 ../scripts/test_build_product.py

# computed styles and layout in a real browser, compared against the A50 page
python3 ../scripts/verify_page.py
```

`verify_site.py` exits non-zero when anything drifts, so it is the CI gate.

## Scope and limits

- The source data is public. What is being sold is the compilation, the founder
  matching, the email validation and the time.
- Batchlist is not affiliated with, endorsed by, or sponsored by Y Combinator.
- An MX check proves the domain accepts mail. It does not prove a specific mailbox is
  read. The 78 delivered addresses are labelled with what they actually are, and
  `email_owner` is filled only when the name matches a listed founder.
- Pattern guesses live in their own column, marked `assumed`, and never enter the
  `email` column.
- The AI filter is a keyword filter over each company's own description text. It is a
  filter, not a judgement: two Fall 2026 companies whose long description mentions AI
  are not in this edition.
- Four companies publish an empty founders list on YC. They have no founder rows and
  nothing was invented to fill the gap.
- The file is a snapshot of 8 December 2026, not a live feed.

## Repository metadata for GitHub

**About** (paste into the description field):

> Landing page for Batchlist: the 160 AI startups in Y Combinator's Fall 2026 batch,
> with 312 founders mapped to name, role and personal LinkedIn, plus 78 MX-checked
> company emails. Static HTML and CSS, no build step, deployed on Vercel.

**Website field:** https://batchlist.ai2eo.com

**Topics:** `ycombinator` `yc` `startup-data` `lead-generation` `dataset`
`landing-page` `static-site` `vercel` `html` `css`

## Licence and contact

The site code is here to be read. The data files are sold under a one-team licence and
are not included in this repository; only ten sample rows are.

Contact: info@ai2eo.com
