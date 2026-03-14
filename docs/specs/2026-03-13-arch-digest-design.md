# Architecture Daily Digest — Design Specification
**Date:** 2026-03-13
**Status:** Approved (rev 2 — post-review patches applied)
**Mockup reference:** `mockup-final.html`

---

## 1. Product Overview

An auto-updating architecture article aggregator website with a magazine editorial look, organized as a daily digest. New articles appear automatically each day without manual effort. The user can manage sources and remove unwanted articles through a simple admin table — no coding required.

---

## 2. Visual Design

### Color Palette — B&W Editorial
| Role | Value |
|---|---|
| Page background | `#ffffff` |
| Primary text | `#0a0a0a` |
| Muted text / meta | `#aaa` – `#bbb` |
| Card background | `#ffffff` |
| Card border | `#e8e8e8` |
| Source filter bar background | `#f8f8f8` |
| Day strip / toolbar background | `#ffffff` / `#f8f8f8` |
| Nav background | `#0a0a0a` |
| Active / today chip | `#0a0a0a` (bg) + `#ffffff` (text) |
| Untagged warning | `#e0a040` amber |
| NEW badge | `#e74c3c` red |

### Typography
- **Headings / card titles:** Georgia (serif)
- **UI labels, tags, metadata, filters:** Helvetica Neue / system sans-serif
- **Card title size:** 0.94rem, line-height 1.35
- **Meta size:** 0.68rem

### Source favicon circles (colour-coded, used in badges and filter chips)
| Source | Colour |
|---|---|
| ArchDaily | `#2980b9` blue |
| Dezeen | `#c0392b` red |
| Architectural Digest | `#8e44ad` purple |
| Interior Design | `#d35400` orange |
| Treehugger | `#27ae60` green |

---

## 3. Layout

### Navigation bar (sticky, top)
- Left: site name `ARCH · DAILY DIGEST` (uppercase, bold)
- Right: **Filters** button → opens side panel; red dot indicator when tag filters deviate from "all on"

### Source filter bar (below nav)
- Horizontal scrollable chip row
- Chips: "All Sources" + one per source, each with its favicon circle + name
- Selecting a specific source deselects "All"; deselecting all reverts to "All"

### 7-day date strip (below source bar)
- 7 compact chips: day abbreviation + date number + article count
- **Today chip:** filled `#0a0a0a` background
- **Empty days (Sat/Sun or days with 0 articles):** greyed out, faded, non-clickable, shows "—" count
- Active days show article count (e.g. "5 art.")

### Toolbar (below date strip)
- Left: **Day | Week** view toggle (styled border-radius button group)
- Right: current view label text ("Showing: Friday, March 13")

### Card grid
- **3 columns**, equal weight — no featured/hero article
- **1 article per source per day** — enforced by Make.com scenario (see Section 9)
- Card anatomy:
  - **Thumbnail** (16:10 aspect ratio) with source favicon badge (top-left) and NEW badge (top-right, red, only on articles pulled today)
  - **Tag** (small uppercase, sans-serif)
  - **Headline** (Georgia serif, 0.94rem)
  - **Short description** (1–2 sentences, shown in Day view; hidden in Week view)
  - **Meta line** (source name · time ago)

### Source badge on thumbnail
- Pill shape: coloured circle initial + source name
- Background: `rgba(10,10,10,0.72)` with `backdrop-filter: blur(4px)`
- Positioned top-left of thumbnail

### NEW badge
- Red pill (`#e74c3c`), top-right of thumbnail
- Definition: article's **Pull date = today's date** (Airtable formula: `IF(IS_SAME({Pull Date}, TODAY(), 'day'), TRUE(), FALSE())`)
- Shows only on the current day's articles; disappears automatically the next day

### Thumbnail fallback
- If no `<media:thumbnail>` or OG image is found in the RSS item, Make.com sets the Thumbnail URL to a fixed placeholder image (a neutral grey square hosted on Cloudinary or similar free CDN)
- Pory.io renders the image from the URL; if blank, it shows nothing (card still renders normally)

### Filter side panel (right slide-in)
- Opens on "Filters" button click; backdrop dims the page
- Multi-select tag toggles (pill-style on/off per tag)
- Tags: Architecture, Interior, Exterior, Energy, Construction, ⚠ Untagged
- Footer: "Clear all" + "Apply" buttons
- Panel is sticky at top and bottom (header + footer fixed within panel scroll)

### Day view vs Week view
| | Day view | Week view |
|---|---|---|
| Shows | Selected day's articles only | All 7 days stacked, Mon → today |
| Sat/Sun rows | Not shown | Not shown (skipped entirely) |
| Description | Visible | Hidden (compact) |
| Card image ratio | 16:10 | 16:9 |
| Gap | 1.4rem | 1rem |

---

## 4. Content & Data Model

### Articles table (Airtable)
| Field | Type | Notes |
|---|---|---|
| Title | Single line text | From RSS `<title>` |
| Description | Long text | From RSS `<description>` (truncated to ~250 chars by Make.com) |
| Thumbnail URL | URL | From RSS `<media:thumbnail>` or `<enclosure>` or OG image; blank if none |
| Source | Linked record → Sources table | Set automatically by Make.com |
| Tag | Single select | Auto-set from source's Default Tag; user-editable in Airtable |
| Published Date | Date | From RSS `<pubDate>` |
| Pull Date | Date | Date Make.com created this record (set via Make.com `{{now}}`) |
| Article URL | URL | From RSS `<link>` |
| Is New | Formula | `IF(IS_SAME({Pull Date}, TODAY(), 'day'), TRUE(), FALSE())` |

**Archive rule:** Articles are displayed in the date strip based on **Pull Date**, not Published Date. If an article was published two days ago but pulled today, it appears in today's digest.

### Sources table (Airtable)
| Field | Type | Notes |
|---|---|---|
| Source Name | Single line text | e.g. "ArchDaily" |
| RSS URL | URL | e.g. `https://feeds.feedburner.com/archdaily` |
| Default Tag | Single select | Architecture / Interior / Exterior / Energy / Construction |
| Active | Checkbox | Uncheck to pause; Make.com filters `Active = true` in its query |
| Badge Colour | Single select | Fixed options: `#2980b9` / `#c0392b` / `#8e44ad` / `#d35400` / `#27ae60` — user picks from list |

---

## 5. Tags / Categories

Tags are assigned automatically from the source's Default Tag. The user can override any article's tag by editing the Tag field in Airtable.

| Tag | Default source(s) |
|---|---|
| Architecture | ArchDaily |
| Interior | Architectural Digest, Interior Design |
| Exterior | Dezeen |
| Energy | Treehugger |
| Construction | *(none by default — assigned manually per article)* |

Visitors filter by tag using the side panel (multi-select toggles). "⚠ Untagged" shows articles where the Tag field is blank.

---

## 6. Archive / Time Structure

- Each article is permanently associated with its **Pull Date** (the date Make.com wrote it to Airtable)
- The 7-day strip shows the rolling 7-day window ending today
- Days with 0 articles are greyed out and non-interactive
- Sat/Sun are always greyed (no automated pulls scheduled on weekends)
- Clicking a past day chip shows that day's articles in Day view
- Week view shows Mon–Fri stacked vertically (Sat/Sun rows omitted)

---

## 7. Source Management

- The user maintains the **Sources table** in Airtable
- **Add a source:** paste a new row with Source Name + RSS URL + Default Tag + Active = checked + Badge Colour → Make.com picks it up on next scheduled run
- **Pause a source:** uncheck "Active" — Make.com filters `WHERE Active = true` so it won't pull from that source until re-enabled
- **Remove a source:** delete the row — existing articles remain in the Articles table, future pulls stop

---

## 8. Article Management

- Articles auto-publish to the site when Make.com writes them to Airtable (Pory.io reads Airtable live)
- **Remove an article:** delete its row in Airtable → disappears from site on next Pory.io data refresh (typically < 60 seconds)
- **Change a tag:** edit the Tag field in the Articles table → updates immediately
- **Change a source's default tag:** edit the Default Tag field in the Sources table → applies to future articles only (existing articles are not retroactively changed)

---

## 9. Technical Stack & Automation Logic

| Layer | Tool | Tier |
|---|---|---|
| Content database | **Airtable** | Free |
| RSS automation | **Make.com** | Free (1,000 ops/month) |
| Website frontend | **Pory.io** | Free (Pory subdomain) |
| Hosting | `yoursite.pory.app` | Included |

### Make.com scenario — daily RSS pull
Runs once daily (e.g. 7:00 AM). Steps:

1. **Search records** in Airtable Sources table with filter `Active = true` → returns list of active sources
2. **For each source** (Iterator module):
   a. **Check if source already has an article for today** — Search Articles table for records where `Source = [current source]` AND `Pull Date = today`. If a record exists → **skip this source** (enforces 1 article per source per day cap)
   b. If no article yet → **Fetch RSS feed** (HTTP GET on RSS URL)
   c. **Parse RSS** (XML parser module) → extract first/top item only
   d. **Search Articles table** for existing record with matching `Article URL` → if found, skip (deduplication)
   e. If new → **Create record** in Articles table:
      - Title, Description (truncated to 250 chars), Article URL, Thumbnail URL
      - Source = linked to current source record
      - Tag = source's Default Tag value
      - Pull Date = `{{now}}` formatted as date
3. **Error handling:** if RSS fetch fails (timeout / 4xx / 5xx), Make.com logs the error and continues to the next source without stopping the scenario

### Pory.io frontend → Airtable mapping
| UI component | Pory.io implementation |
|---|---|
| Card grid | **Collection block** connected to Articles table; sorted by Pull Date descending |
| Day view filter | Pory.io date filter on Pull Date field (= selected date) |
| Source filter bar | Pory.io filter chip group on Source field |
| Tag filter panel | Pory.io filter group on Tag field (multi-select) |
| NEW badge | Pory.io conditional badge: show if `Is New = true` |
| 7-day date strip | Pory.io date navigation block (built-in feature) |
| Week view | Pory.io grouped collection: group by Pull Date, show all 7 days |
| Article URL | Pory.io card link → opens original article in new tab |

> **Note:** Pory.io's filter and navigation capabilities cover all required UI behaviors. No custom code is needed. The tag filter panel side-slide animation shown in the mockup may render as a standard filter bar in Pory.io — the functional behavior (multi-select tag filtering) is preserved even if the exact animation differs.

---

## 10. Out of Scope (v1)

- Full-text search across articles
- User accounts or saved articles
- Email newsletter / weekly digest
- Comments or social features
- Mobile app
- Custom domain *(can be added later via Pory.io domain settings)*

---

## 11. Success Criteria

- [ ] New articles appear daily without any manual action by the user
- [ ] Each day's articles are separately browsable via the 7-day strip
- [ ] Site appearance matches `mockup-final.html` (B&W editorial, 3-column grid, source badges, NEW badge)
- [ ] Unwanted articles can be removed by deleting a row in Airtable
- [ ] New source can be added by adding one row to the Sources table — no rebuilding or code changes needed
- [ ] Articles are tagged automatically by source default; tags are editable per-article in Airtable
- [ ] Visitors can filter by tag (multi-select) and by source
- [ ] No coding is required to maintain or expand the site after initial setup
