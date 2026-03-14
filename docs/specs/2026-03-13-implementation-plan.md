# Architecture Daily Digest — Implementation Plan
**Date:** 2026-03-13
**Time estimate:** ~3–4 hours total (spread across a few sessions if needed)
**Tools used:** Airtable · Make.com · Pory.io — all free tiers, no coding

---

## Overview

| Phase | What you're building | Time |
|---|---|---|
| Phase 1 | Airtable base (database) | ~30 min |
| Phase 2 | Make.com automation (RSS → Airtable) | ~60 min |
| Phase 3 | Pory.io website (frontend) | ~60–90 min |
| Phase 4 | Test & go live | ~30 min |

---

## Phase 1 — Airtable (Your Database)

### Step 1.1 — Create a free Airtable account
1. Go to https://airtable.com
2. Sign up with your email (free plan is sufficient)
3. Click **"Create a base"** → choose **"Start from scratch"**
4. Name it: `Architecture Digest`

---

### Step 1.2 — Build the Sources table

This table is your control panel for which websites get pulled.

1. You'll see a default table called "Table 1" — rename it to `Sources`:
   - Click the table name tab → type `Sources` → Enter

2. Delete all default columns except the first one (Name). Then set up these fields:

| Field name | Field type | How to add |
|---|---|---|
| Source Name | Single line text | *(rename the default "Name" field)* |
| RSS URL | URL | Add field → URL |
| Default Tag | Single select | Add field → Single select → add options: Architecture, Interior, Exterior, Energy, Construction |
| Active | Checkbox | Add field → Checkbox |
| Badge Colour | Single select | Add field → Single select → add options: #2980b9, #c0392b, #8e44ad, #d35400, #27ae60 |

3. Add these 5 starting rows:

| Source Name | RSS URL | Default Tag | Active | Badge Colour |
|---|---|---|---|---|
| ArchDaily | `https://feeds.feedburner.com/archdaily` | Architecture | ✅ | #2980b9 |
| Dezeen | `https://feeds.feedburner.com/dezeen` | Exterior | ✅ | #c0392b |
| Architectural Digest | `https://www.architecturaldigest.com/feed/rss` | Interior | ✅ | #8e44ad |
| Interior Design | `https://www.interiordesign.net/rss/` | Interior | ✅ | #d35400 |
| Treehugger | `https://www.treehugger.com/feeds/all` | Energy | ✅ | #27ae60 |

> **Tip:** RSS URLs sometimes change. If one doesn't work in Make.com later, Google "[source name] RSS feed" to find the current URL.

---

### Step 1.3 — Build the Articles table

1. Click **"+"** next to "Sources" tab to add a new table → name it `Articles`

2. Delete all default columns except "Name". Rename "Name" to `Title`. Then add:

| Field name | Field type | Notes |
|---|---|---|
| Title | Single line text | *(already exists — renamed from "Name")* |
| Description | Long text | Add field → Long text |
| Thumbnail URL | URL | Add field → URL |
| Article URL | URL | Add field → URL |
| Source | Link to another record | Add field → Link to another record → link to **Sources** table |
| Tag | Single select | Add field → Single select → same options as Default Tag above |
| Published Date | Date | Add field → Date (include time: off) |
| Pull Date | Date | Add field → Date (include time: off) |
| Is New | Formula | Add field → Formula → paste: `IF(IS_SAME({Pull Date}, TODAY(), 'day'), TRUE(), FALSE())` |

3. Leave the table empty for now — Make.com will fill it.

---

### Step 1.4 — Get your Airtable API key and Base ID

Make.com needs these to write to your Airtable.

**API Key:**
1. Click your profile icon (top-right) → **Account**
2. Go to **Developer Hub** → **Personal access tokens**
3. Click **"Create new token"**
4. Name it: `Make Integration`
5. Scopes: add `data.records:read` and `data.records:write`
6. Access: select your `Architecture Digest` base
7. Copy the token — save it somewhere (you'll only see it once)

**Base ID:**
1. Go to https://airtable.com/api
2. Click on your `Architecture Digest` base
3. In the URL, your Base ID is the part starting with `app...` — copy it

---

## Phase 2 — Make.com (The Automation)

### Step 2.1 — Create a free Make.com account
1. Go to https://make.com
2. Sign up (free plan: 1,000 operations/month — enough for daily pulls from 5 sources)

---

### Step 2.2 — Create a new scenario

1. Click **"Create a new scenario"**
2. You'll see a blank canvas with a "+" circle

---

### Step 2.3 — Module 1: Schedule trigger

1. Click the "+" → search for **"Schedule"** → select **"Schedule"** (the clock icon)
2. Set it to run: **Every day at 7:00 AM**
3. Click OK

---

### Step 2.4 — Module 2: Read active sources from Airtable

1. Click **"+"** after the Schedule → search **"Airtable"** → select **"Search Records"**
2. Connect your Airtable account:
   - Click "Add" next to Connection
   - Name: `Architecture Digest`
   - Paste your API key from Step 1.4
3. Set:
   - **Base ID:** paste your Base ID from Step 1.4
   - **Table:** `Sources`
   - **Filter by formula:** `{Active} = 1`
   - **Max records:** 100
4. Click OK

---

### Step 2.5 — Module 3: Iterator (loop through each source)

1. Click **"+"** → search **"Flow Control"** → select **"Iterator"**
2. **Array:** click in the field → select the output from Module 2 (the list of source records)
3. Click OK

The Iterator makes everything after it repeat once per source row.

---

### Step 2.6 — Module 4: Check if source already has an article today

1. Click **"+"** → **Airtable** → **"Search Records"**
2. Same connection + Base ID
3. Set:
   - **Table:** `Articles`
   - **Filter by formula:** `AND({Pull Date} = TODAY(), {Source} = "[source name]")`
   - To insert the source name dynamically: click in the formula field, type up to the quote, then click the Iterator output field for `Source Name`
   - The formula should look like: `AND({Pull Date} = TODAY(), FIND("` + `[Source Name from iterator]` + `", {Source}))`
   - **Max records:** 1
4. Click OK

---

### Step 2.7 — Module 5: Router (branch — skip if article exists)

1. Click **"+"** → **"Flow Control"** → **"Router"**
2. This creates two branches (paths):
   - **Path 1:** article already exists today → do nothing (add a "Filter" module that only passes if Module 4 returned 0 records: set condition `Number of results = 0`)
   - **Path 2:** no article yet → continue to fetch RSS

---

### Step 2.8 — Module 6: Fetch the RSS feed (on Path 2 / no-article branch)

1. Click **"+"** on the "continue" path → **"HTTP"** → **"Make a request"**
2. Set:
   - **URL:** click and select the `RSS URL` field from the Iterator output
   - **Method:** GET
3. Click OK

---

### Step 2.9 — Module 7: Parse the RSS XML

1. Click **"+"** → **"XML"** → **"Parse XML"**
2. **XML content:** select the body from the HTTP module (Module 6)
3. Click OK — Make.com will parse the XML structure

---

### Step 2.10 — Module 8: Write the first article to Airtable

1. Click **"+"** → **"Airtable"** → **"Create a Record"**
2. Same connection + Base ID
3. Table: `Articles`
4. Map these fields:
   - **Title:** `channel > item[1] > title` from the XML parser
   - **Description:** `channel > item[1] > description` (Make.com has a text truncate function — wrap it: `substring(description, 1, 250)`)
   - **Article URL:** `channel > item[1] > link`
   - **Thumbnail URL:** `channel > item[1] > media:thumbnail > @url` (or `enclosure > @url` as fallback)
   - **Source:** select the `Record ID` from the Iterator (links to the Sources record)
   - **Tag:** select `Default Tag` from the Iterator output
   - **Published Date:** `channel > item[1] > pubDate` (Make.com will parse the date format)
   - **Pull Date:** `{{now}}` formatted as `YYYY-MM-DD`
5. Click OK

---

### Step 2.11 — Add error handling

1. Right-click on the HTTP module (Module 6) → **"Add error handler"** → **"Ignore"**
2. This means if a feed is temporarily down, the scenario skips that source and continues with the others — it won't fail the whole run

---

### Step 2.12 — Test the scenario

1. Click **"Run once"** (bottom of screen)
2. Watch each module light up green as it runs
3. If any module turns red, click it to see the error message
4. After a successful run, open your Airtable Articles table — you should see 5 new rows (one per source)

---

### Step 2.13 — Activate the schedule

1. Toggle **"Scheduling"** to ON (bottom-left of scenario)
2. The scenario will now run automatically every day at 7:00 AM

---

## Phase 3 — Pory.io (Your Website)

### Step 3.1 — Create a free Pory.io account
1. Go to https://pory.io
2. Sign up → connect your Airtable account when prompted
3. Click **"New project"** → **"Connect Airtable"** → select your `Architecture Digest` base

---

### Step 3.2 — Set up the main collection (article cards)

1. In your Pory project, add a **"Collection"** block
2. Data source: `Articles` table
3. Sort by: **Pull Date — Newest first**
4. Layout: **Grid** → set to **3 columns**
5. Map fields to card elements:
   - **Image** → Thumbnail URL
   - **Title** → Title
   - **Text** → Description
   - **Badge/tag** → Tag
   - **Footer text** → Source (linked field, show Source Name) + Pull Date
   - **Link** → Article URL (open in new tab)

---

### Step 3.3 — Add the source filter bar

1. Above the collection block, add a **"Filter"** block
2. Field: `Source`
3. Type: **Chip group** (multi-select)
4. This creates clickable source chips that filter the card grid

---

### Step 3.4 — Add the tag filter

1. Add another **"Filter"** block
2. Field: `Tag`
3. Type: **Multi-select checkboxes** (or chip group)
4. Label: "Filter by topic"

---

### Step 3.5 — Add date navigation

1. Add a **"Date filter"** or **"Tabs by date"** block
2. Field: `Pull Date`
3. Type: **Day tabs** — Pory.io will generate a tab/chip for each date that has records
4. This becomes your 7-day strip — empty dates are automatically hidden or greyed by Pory.io

---

### Step 3.6 — Add the NEW badge

1. In the Collection block card settings, find **"Conditional badge"** or **"Label"**
2. Condition: `Is New = true`
3. Text: `NEW`
4. Colour: red (`#e74c3c`)

---

### Step 3.7 — Add the source badge on thumbnail

1. In card settings, look for **"Image overlay"** or **"Badge on image"**
2. Field: Source Name (from linked Source record)
3. Position: top-left

> **Note:** Pory.io may not support the blurred pill badge exactly as shown in the mockup. Use whatever overlay option is available — the key info (source name on thumbnail) is what matters.

---

### Step 3.8 — Style the site

1. In Pory.io's **Theme** settings:
   - **Background:** `#ffffff`
   - **Text:** `#0a0a0a`
   - **Primary accent:** `#0a0a0a`
   - **Font (headings):** Georgia or similar serif (check Pory.io's font options)
   - **Font (body):** System sans-serif

2. In the **Navigation** settings:
   - Site name: `ARCH · DAILY DIGEST`
   - Background: `#0a0a0a`
   - Text colour: `#ffffff`

---

### Step 3.9 — Publish

1. Click **"Publish"** in Pory.io
2. Your site is live at: `[yourname].pory.app`
3. Share this URL — it's your live website

---

## Phase 4 — Test & Go Live

### Checklist
- [ ] Open the live Pory.io URL in your browser
- [ ] Confirm today's articles appear (5 cards, one per source)
- [ ] Click each source chip — cards filter correctly
- [ ] Toggle tag filters — cards filter correctly
- [ ] Click a past date chip — shows that day's articles
- [ ] Click an article card — opens original article in new tab
- [ ] In Airtable, delete one article row — confirm it disappears from the site within 60 seconds
- [ ] In Airtable, change an article's Tag — confirm it updates on the site
- [ ] In Airtable, add a new row to Sources (any test RSS URL) → run Make.com scenario manually → confirm a new card appears

---

## Ongoing Maintenance (What You Do After Launch)

| Task | Where | How often |
|---|---|---|
| Remove unwanted articles | Airtable Articles table → delete row | As needed |
| Change an article's tag | Airtable Articles table → edit Tag field | As needed |
| Add a new source | Airtable Sources table → add row with RSS URL | When you find a new site |
| Pause a source | Airtable Sources table → uncheck Active | As needed |
| Check if automation ran | Make.com → scenario history | If articles seem missing |

---

## Troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| No articles today | Make.com scenario didn't run | Open Make.com → click "Run once" manually |
| One source missing | RSS URL changed or feed is down | Google "[source] RSS feed URL" and update in Airtable |
| Article has no image | RSS feed doesn't include image tags | Acceptable — card renders without thumbnail |
| Pory.io not updating | Airtable sync delay | Wait 1–2 minutes; Pory.io refreshes automatically |
| Make.com hits 1,000 op limit | 5 sources × ~6 modules = 30 ops/day × 31 days = 930 ops/month | You're just under the free limit; adding a 6th source may require Make.com's Starter plan ($9/mo) |
