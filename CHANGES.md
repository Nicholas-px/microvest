# Microvest Credit Limited — website build notes (v4)

This revision takes the v3 site and applies the motorbike-launch, contact and
numbering changes requested for launch:

- a **photo-led “Under construction” hero** for the motorbike page, using the
  supplied photograph of the Boxer and TVS bikes outside the office;
- the confirmed company **email `info@microvest.co.tz`** and **Instagram
  `@microvest_credit.ltd`** everywhere they belong;
- **decorative numbering removed** and replaced with typographic treatments,
  photo rows, card eyebrows, a gradient timeline and Required/Optional tags;
- **no Font Awesome and no icon webfonts** left in the delivered files.

The site remains plain HTML/CSS/JS with one PHP form handler. Brand colours,
logo, type and copy are unchanged: navy `#253876`, green `#57BA58`, near-black
`#110B03`, navy-to-green gradients, Montserrat headings (Gilroy stand-in) and
Lato body text.

---

## 1. How to run and deploy

```bash
cd template
python -m http.server 8000      # static preview
# open http://localhost:8000/
```

```bash
cd template
php -S localhost:8000           # enables mail.php
```

Upload the **contents of `template/`** to a PHP-capable web root, keeping
`css/`, `js/`, `img/` intact. `mail.php` needs `mail()` configured, or replace
`mail()` with SMTP/PHPMailer.

> Google Fonts (Montserrat, Lato) load from the CDN. No icon webfonts are used.

---

## 2. Pages (24)

| Page | Purpose |
| --- | --- |
| `index.html` | Home page (see §3) |
| `loan.html` | Loan products, full EMI calculator, application steps, eligibility, FAQ |
| `loan-details.html` | Application **Step 01** — loan type, amount, period, purpose |
| `personal-details.html` | **Step 02** — personal, address, employment, next of kin, guarantor |
| `document-upload.html` | **Step 03** — document uploads, declaration, submit |
| `about.html` | About Microvest, mission, values, how lending works |
| `contact.html` | Contact details, office, map image, message form |
| `blog.html` | Blog listing with categories and sidebar |
| `blog-details.html` | Article layout with contents list and CTA |
| `career.html` | Careers intro and working at Microvest |
| `job-post.html` | Job listings and single-role detail (sample roles) |
| `job-application.html` | Job application form (CV, cover letter, consent) |
| `card.html` | Loan product cards and UI components |
| `typography.html` | Brand type scale and colour guide |
| `dashboard.html` | Sample customer portal — overview |
| `accounts.html` | Sample portal — my loans and repayment schedule |
| `transactions.html` | Sample portal — repayment history and channels |
| `settings.html` | Sample portal — profile, notifications, security |
| `login.html` | Customer sign-in (front-end demo, `noindex`) |
| `register.html` | Account registration (front-end demo, `noindex`) |
| `error.html` | 404 page (`noindex`) |
| `privacy.html` | Privacy policy |
| `terms-services.html` | Website and loan terms |
| `motorbike-loan.html` | **Public** “Under construction” page (see §5) |

### Navigation (every page)

```
Home | Loan v | Job Pages v | Pages v | Blog v | [Apply now]
```

- **Loan:** Get loan (`loan.html`) · **Motorbike Loan** — tagged *Coming soon*
  (`motorbike-loan.html`) · Loan Application → Step 01, Step 02, Step 03.
- **Job Pages:** Career, Jobs. `job-application.html` is reached from the job
  page’s Apply buttons.
- **Pages:** Cards, About Us, Typography, Contact Us, Dashboard, Login,
  Register, 404 Error.
- **Blog:** Blog Listing, Blog Details.
- Active page is highlighted on every page.

**Desktop (≥ 992 px):** Loan, Job Pages, Pages and Blog open on hover and close
on pointer leave. Items remain links and can be clicked. Keyboard is supported:
`Tab` opens via `:focus-within`, `Enter` follows the link, `Esc` closes and
returns focus to the toggle; `aria-expanded` is kept in sync.

**Mobile (< 992 px):** hamburger opens the stacked menu; tapping a toggle
expands its submenu (tap again to close); links inside navigate.

---

## 3. The home page

`index.html` follows the same section order as v3:

1. **Hero** — “Loans built around real plans.”, two CTAs, three plain facts
   (loan types / application steps / currency), and a **“Good to know”**
   callout with a thin navy-to-green left bar.
2. **Intro** — what Microvest lends for, with an overlapping photo caption. The
   three points use **short gradient dashes and bold lead-ins**, not numerals.
3. **Did you know** — each point is now a **bold lead-in plus a sentence** with
   a thin gradient left bar. The large `01/02/03` numerals are gone.
4. **Counters** — real configuration values with `[TO CONFIRM]` where needed
   (`03` loan types remains because it is real data, not decoration).
5. **Loan features** — **four alternating photo/text rows** with text eyebrows
   (Trust, Transparency, Excellence, A simple process). No numerals or icons.
6. **Calculator** — working teaser: loan amount, period, monthly instalment.
7. **Loan types** — individual, business and collective cards. Each card now
   has **For individuals / For businesses / For groups**, a **“Best for:”**
   line, **“Typical amount: [TO CONFIRM]”** and its term.
8. **How it works** — a **horizontal gradient timeline** labelled **Apply /
   Review / Get funded** with one-line descriptions.
9. **Repayments** — a **text-only payment strip**: M-Pesa, Tigo Pesa,
   Airtel Money, HaloPesa. No logos or brand marks.
10. **Customer stories** — clearly marked **“SAMPLE TESTIMONIALS”**.
11. **FAQ accordion** — four common questions, including what an individual
    loan can be used for and how decisions are timed (`[TO CONFIRM]`).
12. **Contact / CTA** — phone, address and Apply button.
13. **Footer** — shared footer with the Motorbike link and Instagram.

Copy is for a general Tanzanian credit company serving individuals, businesses
and groups. Currency is TZS; any statistic, rate, hour or date that is not
confirmed is marked `[TO CONFIRM]`.

`css/home.css` is loaded only on `index.html`; other pages use
`css/microvest.css` + `css/upgrade.css`.

---

## 4. Loan calculator

`js/microvest.js` starts with one editable config block:

```js
var MV_LOAN_CONFIG = {
  amount: { min: 100000, max: 5000000, step: 50000, start: 500000 },
  months: { min: 1, max: 12, maxBusiness: 24, start: 6 },
  weeks:  { min: 4, max: 52, start: 24 },
  monthlyRate: 0.035,   // [TO CONFIRM] 3.5% per month, reducing balance
  processingFee: 0,     // [TO CONFIRM]
  insuranceFee: 0,      // [TO CONFIRM]
  currency: "TZS"
};
```

- Amount **TZS 100,000 – 5,000,000**, step **TZS 50,000**.
- Period **1–12 months** or **4–52 weeks**; **Business** extends the month
  slider to **24 months**.
- **3.5% per month, reducing balance**; standard EMI formula.
- Results show instalment, total interest, fees and total payable; fees are
  separate lines and included in the total.
- The same config drives the full calculator (`loan.html`), the home teaser and
  the Step 01 summary.
- A note under every calculator states: *“Indicative figures only. Final rate,
  fees and terms are confirmed in writing before you sign.”*

`MV_MOTORBIKE_CONFIG` (20% deposit, 12–24 months, weekly repayments) remains a
separate placeholder. **It is not displayed on the public motorbike page**, as
requested; the figures stay in the JS config until the offer is confirmed.

---

## 5. Motorbike page (photo-led “Under construction”)

`motorbike-loan.html` is a standalone public page:

- **Full-width photo hero** using the supplied photograph of the black Boxer and
  blue TVS parked outside the office. The baked-in text/social band at the
  bottom of the original was cropped away (bottom ~22%), then the image was
  exported at two widths:

  | File | Size | Use |
  | --- | --- | --- |
  | `img/photos/motorbike-hero-1920.webp` | 1920 × 843 | desktop / default |
  | `img/photos/motorbike-hero-1920.jpg` | 1920 × 843 | JPEG fallback |
  | `img/photos/motorbike-hero-960.webp` | 960 × 421 | mobile |
  | `img/photos/motorbike-hero-960.jpg` | 960 × 421 | mobile fallback |

  A `<picture>` element selects the small files below 768 px. The large image is
  preloaded with a matching `media` query, has explicit width/height, a
  descriptive alt and `fetchpriority="high"`.
- **Bottom navy scrim** keeps the centred headline legible over the bikes.
- Exact H1 **“Under construction”** and copy: *“Our new bike loan website is
  currently under development. We apologize for the inconvenience. We'll be
  ready soon!”*
- **Instagram social row** using an inline SVG mark, opening
  `https://www.instagram.com/microvest_credit.ltd` in a new tab with
  `rel="noopener noreferrer"`.
- **CSS-only motion:** a very slow background zoom, staggered fade-up text and
  a thin animated navy-to-green “building” progress bar. No JavaScript animation
  library was added. `prefers-reduced-motion: reduce` stops all four animations
  and leaves the text and bar visible.
- **Notify me** form still posts to `mail.php` with `form_type=notify`, plus
  **Back to home** and **View current loans**.
- Keeps the normal header, navigation and footer. The 20% deposit, 12–24 month
  term and weekly repayments are **not visible on the page**.
- Mobile hero uses a ~620 px minimum height and repositions the photo so both
  bikes stay visible while the H1 and copy remain legible.

---

## 6. Application flow

- **Step 01** loan type, amount, period, purpose, with a live instalment/total.
- **Step 02** name, NIDA, date of birth, phone (`+255` default), email, region,
  district, ward/street, employment/business, next of kin and guarantor.
- **Step 03** NIDA/ID, passport photo, residence proof, business licence/income
  proof, guarantor ID and declaration. Document labels now carry **Required** or
  **Optional** tags instead of `01–05` numerals.
- The vertical **application stepper remains numbered Step 01–03**; it is the
  only numbered sequence left in the interface, because it represents real
  application order.
- Validation per step; values persist in `sessionStorage` (`mvApplication`) and
  are restored on return. Back links return to the previous step.
- Step 03 posts to `mail.php`; the handler validates, strips header-injection
  characters and emails a summary. **Files are not attached** — only selected
  file names are listed, and customers bring originals to the appointment.

---

## 7. Customer portal (sample)

`dashboard.html`, `accounts.html`, `transactions.html`, `settings.html` are a
front-end-only preview with sample TZS data labelled “Sample data”. Sidebar
links are text-only. All four are `noindex` and excluded from the sitemap. No
real accounts, sessions or database are connected.

---

## 8. Design pass: numbering, icons and new components

**Decorative numbering removed**

| Removed | Replaced with |
| --- | --- |
| `hp-note-num` on the hero | “Good to know” eyebrow, bold lead-in and gradient left bar |
| `hp-know-num` in “Did you know” | Bold lead-in + sentence on a gradient left bar |
| `hp-feature-num` in loan features | Four alternating photo/text rows with text eyebrows |
| `hp-how-num` in “How it works” | Horizontal gradient timeline: Apply / Review / Get funded |
| `hp-intro-points span` numerals | Short gradient dashes with bold lead-ins |
| `hp-loan-tag` “01 · Personal” etc. | “For individuals / For businesses / For groups” |
| `mv-product-num` on cards and `loan.html` | Card eyebrow, “Best for:” and “Typical amount: [TO CONFIRM]” |
| `mv-upload-num` on document tiles | **Required** / **Optional** tags |
| `mv-step-num` on the loan page | First step / Second step / Third step labels |
| Numbered lists in about / loan / career / blog | Plain bullets with gradient dashes and bold lead-ins |

Digits that remain are real data only: the application stepper (Step 01–03),
calculator values, counters, tables and the `03` loan types counter.

**New components**

- **Good to know** callouts with a thin navy-to-green left border on the home
  hero, `loan.html` eligibility section and `about.html` “How we work” section.
- **Short pull-quotes** with a green left rule on `loan.html` and `about.html`.
- **Text-only payment strip** (M-Pesa, Tigo Pesa, Airtel Money, HaloPesa) on the
  home page; the contact page keeps its plain text pills.
- **FAQ accordion** on the home page; `loan.html` keeps its existing FAQ.
- **Clearly marked sample customer stories** on the home page.
- **More real photography**: the supplied motorbike photograph is now the
  motorbike hero.

**Icons**

- No decorative `<i>`/Font Awesome/ElegantIcons glyphs, icon cards, star ratings
  or check-mark bullets remain.
- `css/all.min.css`, `css/elegant-icons.min.css`, `fonts/` (ElegantIcons) and
  `webfonts/` (Font Awesome) were deleted from the delivered files.
- The `nice-select` dropdown caret was redrawn with CSS borders, so removing
  the icon font does not affect the language/select controls.
- Functional controls keep symbols: menu chevrons (CSS borders), hamburger,
  carousel/slider arrows, validation marks, back-to-top and the Instagram SVG.

---

## 9. Email, Instagram and removed social links

**Email — `info@microvest.co.tz`**

- Top bar: `<a class="mv-email" href="mailto:info@microvest.co.tz">` on all 24
  pages (previously `[TO CONFIRM]` on 23 of them).
- Footer contact list on every page: `mailto:info@microvest.co.tz`.
- `contact.html`: Email card links to the mailbox; the inquiry form uses
  `name@email.com` as its email placeholder.
- `privacy.html`, `terms-services.html`: contact paragraph and footer email.
- `index.html` JSON-LD `FinancialService` now includes
  `"email": "info@microvest.co.tz"`.
- `mail.php` config at the top:
  - `$recipient = 'info@microvest.co.tz';`
  - `$fromDomain = 'no-reply@microvest.co.tz';`
  These are the two variables to change if the hosting mailbox differs.
- `you@example.com` placeholders were replaced with `name@email.com` in the
  forms (`personal-details`, `settings`, `login`, `register`, `contact`,
  `job-application`).

**Instagram — `https://www.instagram.com/microvest_credit.ltd`**

- Inline SVG mark (no icon font), `target="_blank"`,
  `rel="noopener noreferrer"` and `aria-label="Microvest on Instagram"`.
- Footer social row on every page.
- Contact page card: “Instagram @microvest_credit.ltd”.
- Motorbike hero social row.
- `index.html` JSON-LD `sameAs`.

**Facebook / X**

- No Facebook or X link, icon, brand colour or `#` placeholder exists anywhere.
- Standard `twitter:card` meta tags remain for link previews; they are metadata,
  not profile links, and contain no profile URL.
- If Facebook or X profiles are created later, add them in these places:
  1. `css` + markup: duplicate the `.mv-social-link` anchor inside the
     `.mv-social` block in the footer (all pages) and in the contact page card
     grid (`contact.html`, beside the Instagram card).
  2. JSON-LD: add the profile URL to the `sameAs` array in `index.html`.
  3. If desired, add a matching anchor to `.mv-bike-hero-social` in
     `motorbike-loan.html`.
  Use the same `target="_blank" rel="noopener noreferrer"` and an
  `aria-label` naming the network.

---

## 10. Localisation and SEO

- Currency `TZS 1,500,000` (en-TZ, no decimals); phone `+255 758 003 633`;
  dates `dd/mm/yyyy`; EAT (UTC+3); NIDA; Tanzania regions/districts; mobile
  money (M-Pesa, Tigo Pesa, Airtel Money, HaloPesa).
- Unique title/description, canonical, Open Graph + Twitter tags, JSON-LD
  `FinancialService`/`LocalBusiness`, favicon and manifest on all public pages.
- `sitemap.xml` includes the 17 public pages (including Motorbike Loan);
  `lastmod` updated to `2026-12-15`.
- `robots.txt` disallows the portal, auth, 404 and `mail.php` only.
- The placeholder domain `https://www.microvest.co.tz/` is used in canonicals,
  sitemap and JSON-LD — replace it with the live domain if different.
- Top bar on every page is now `phone · info@microvest.co.tz · EAT (UTC+3)`.
  Working hours remain `[TO CONFIRM]` in the footer.

---

## 11. Files added / changed in this revision

| File | Change |
| --- | --- |
| `index.html` | Numbering replaced with gradient bars, bold lead-ins, four photo rows, worded timeline, card eyebrows, “Best for”, “Typical amount”, payment strip and FAQ; Instagram + JSON-LD |
| `motorbike-loan.html` | Photo hero, exact copy, Instagram row, CSS animations, reduced-motion fallback, preloads, notify form, normal shell |
| `loan.html` | Worded application steps, product card eyebrows/best-for/typical amount, Good to know callout, pull-quote |
| `about.html` | Pull-quote and Good to know callout |
| `card.html` | Product numbers replaced with eyebrows, Best for and Typical amount |
| `document-upload.html` | Upload numbers replaced with Required/Optional tags |
| `contact.html` | Email card/mailto, Instagram card, `name@email.com` placeholder |
| `privacy.html`, `terms-services.html` | Confirmed email in prose and footer |
| `job-application.html`, `personal-details.html`, `settings.html`, `login.html`, `register.html` | Email placeholders changed to `name@email.com` |
| all 24 HTML pages | Top-bar email link, footer mailto, footer Instagram row, top-bar hours simplified |
| `css/home.css` | New feature rows, timeline, gradient bars, payment strip, FAQ, product detail, dark-mode and responsive rules; numbering CSS deleted |
| `css/upgrade.css` | Motorbike hero and notify styles; `mv-product-num` replaced with eyebrow/best-for styles |
| `css/microvest.css` | Social links, callouts, pull-quotes, Required/Optional tags, CSS select caret, gradient bullets; numbering CSS deleted |
| `mail.php` | Recipient and envelope sender set to `info@microvest.co.tz` / `no-reply@microvest.co.tz` |
| `sitemap.xml` | `lastmod` updated to `2026-12-15` |
| `img/photos/motorbike-hero-1920.webp/.jpg` | **New** desktop hero |
| `img/photos/motorbike-hero-960.webp/.jpg` | **New** mobile hero |
| `CHANGES.md` | This document |
| Removed | `css/all.min.css`, `css/elegant-icons.min.css`, `fonts/`, `webfonts/` |

The site is maintained as generated HTML from the Python templates in the build
project, but the delivered files are the final static pages.

---

## 12. Photography

All photos are real photography, encoded to WebP with a JPEG fallback, sized,
lazy-loaded (except the heroes) and given descriptive alt text. They live in
`img/photos/`.

| File | Used for | Subject | Source / credit |
| --- | --- | --- | --- |
| `motorbike-hero-*.jpg/.webp` | Motorbike hero | Boxer and TVS motorbikes outside the office | Supplied by Microvest |
| `market-vendor.jpg/.webp` | Home hero; inner pages | Trader serving a customer at a Tanzanian market stall | Wikimedia Commons, “Local entrepreneurs” — **Eibrahim77**, CC BY-SA 4.0 |
| `egg-seller.jpg/.webp` | About / team slot; feature photo | Hatchery worker holding a tray of eggs and chicks | Wikimedia Commons, “Hatching a (business) plan” — **Ed Hawkesworth / DFID**, CC BY 2.0 |
| `savings-group.jpg/.webp` | Home community section; about | Savings and credit group meeting, Kongwa District, Dodoma | Wikimedia Commons, “Savings and Credit Group … Kongwa District, Dodoma Region, Tanzania” — **Code Innovation**, CC BY-SA 4.0 |
| `produce-market.jpg/.webp` | Home loan types; feature rows; blog | Fruit and vegetables displayed at a Tanzanian market | Wikimedia Commons — **Adamshaha2030**, CC0 |
| `rice-trader.jpg/.webp` | Loan eligibility; home | Trader pouring rice into a sack at a market | Wikimedia Commons — **Rasheedhrasheed**, CC BY-SA 4.0 |
| `fabric-shop.jpg/.webp` | Blog listing/article; feature rows | Colourful printed fabrics for sale in a shop | Wikimedia Commons — **Andrés Moreno**, CC BY-SA 2.0 |
| `kariakoo.jpg/.webp` | Contact/map panel; blog | Kariakoo market, Dar es Salaam | Wikimedia Commons, “Kariakoo market dar es salaam” — **Moongateclimber**, public domain |

Credit lines were taken from the Commons file pages at download time. Before
publication, open each file page once and confirm the author and licence string;
CC BY and CC BY-SA require visible attribution.

The supplied motorbike photo is used only as supplied by the client. No TVS or
Boxer logo was added or redrawn; the marks visible in the photograph are part
of the original image.

Brand assets only remain decorative: logo/favicons, `img/og/microvest-og.jpg`
(social card) and `img/flags*.png` for the phone-country selector.

---

## 13. `[TO CONFIRM]` checklist

Search for `[TO CONFIRM]` in the delivered files. Current count: **128**
(page mentions, not unique facts).

| Area | Pages |
| --- | --- |
| Rates, fees, limits, approval claims | `index.html` (18), `loan.html` (13), `card.html` (6), `loan-details.html` (3) |
| Working hours, licence/regulator | Footer on every page; `motorbike-loan.html` (2) |
| Company registration / coverage | `about.html` (4), `contact.html` (4), `privacy.html` (7), `terms-services.html` (6) |
| Vacancies, salary, deadlines | `career.html` (8), `job-post.html` (12), `job-application.html` (2) |
| Sample portal rates/fees | `dashboard.html` (4), `accounts.html` (4), `transactions.html` (4), `settings.html` (5) |
| Upload requirements | `document-upload.html` (8) |
| Online account access | `login.html` (3), `register.html` (3) |
| Gilroy font files | `typography.html` (4) |
| Misc. legal/sample text | `blog.html` (2), `blog-details.html` (2), `error.html` (2), `personal-details.html` (2) |

Known facts used throughout: **+255 758 003 633**,
**info@microvest.co.tz**, **@microvest_credit.ltd**, and **Plot No. 3511, Block
46, Mapambano Rd, Nzasa St, P.O. Box 34542, Dar es Salaam, Tanzania**.

Do **not** claim Bank of Tanzania regulation or quote a licence number until it
is confirmed in writing.

---

## 14. Checks performed

- **Links:** 24 pages, 1,137 internal references, **0 missing**, **0 broken
  anchors**; every `srcset` candidate and local asset exists.
- **SEO:** unique titles and descriptions, one `H1` per page, canonical,
  Open Graph and Twitter tags present; **0 issues**.
- **Email/Instagram consistency:** every page has a `mailto:info@microvest.co.tz`
  link, the Instagram profile URL with `rel="noopener noreferrer"`, and no
  `you@example.com` placeholder.
- **Banned content:** no “Banca” text, no Facebook/X profile link, no Font
  Awesome or ElegantIcons references.
- **Browser:** home, motorbike, loan, cards, document upload, contact and about
  pages rendered with **0 console errors**. Home had **0 failed requests**.
  Light and dark mode spot-checked; motorbike and home checked at 1440 px and at
  a 390 px iframe viewport (hero, text, payment strip and cards remain legible).
- **Motorbike page:** hero photo loads from the correct responsive file, both
  bikes are visible, copy is centred and legible, notify form posts to
  `mail.php`, and no deposit/term/weekly figures appear.
- **Not testable here:** `mail.php` cannot be exercised because PHP is not
  installed in the build environment — test it on the hosting account before
  launch. Gilroy font files were not supplied, so Montserrat remains the
  heading stand-in.
