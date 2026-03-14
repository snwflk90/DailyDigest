# Setup Guide — Arch Daily Digest
**Time to complete:** ~45 minutes
**Accounts needed:** GitHub, Supabase, Vercel (all free)

---

## Step 1 — GitHub

1. Go to https://github.com and sign up (free)
2. Click **"New repository"** → name it `arch-daily-digest` → **Public** → Create
3. On your computer, open a terminal in `D:\ClaudeCode-Projects\SelfishClub-First\`
4. Run these commands one by one:
   ```
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/arch-daily-digest.git
   git push -u origin main
   ```
   (Replace `YOUR_USERNAME` with your GitHub username)

---

## Step 2 — Supabase (Database)

### 2a. Create project
1. Go to https://supabase.com → Sign up (free)
2. Click **"New project"**
3. Name: `arch-daily-digest` | Database password: pick something secure (save it) | Region: pick closest to you
4. Wait ~2 minutes for the project to start

### 2b. Create the tables
1. In your Supabase project, click **"SQL Editor"** in the left sidebar
2. Click **"New query"**
3. Paste the entire block below and click **"Run"**:

```sql
-- Sources table
create table sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  rss_url text not null,
  default_tag text,
  badge_colour text default '#555555',
  active boolean default true,
  created_at timestamptz default now()
);

-- Articles table
create table articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  thumbnail_url text,
  article_url text unique not null,
  source_id uuid references sources(id) on delete cascade,
  tag text,
  published_at timestamptz,
  pulled_at timestamptz default now(),
  created_at timestamptz default now()
);

-- Index for fast date queries
create index articles_pulled_at_idx on articles(pulled_at);
create index articles_source_id_idx on articles(source_id);

-- Allow public read access (site visitors can see articles)
alter table sources enable row level security;
alter table articles enable row level security;
create policy "Public read sources" on sources for select using (true);
create policy "Public read articles" on articles for select using (true);
create policy "Service write sources" on sources for all using (true);
create policy "Service write articles" on articles for all using (true);
```

### 2c. Add your 5 starting sources
1. In Supabase, click **"Table Editor"** → open the `sources` table
2. Click **"Insert row"** and add each source below:

| name | rss_url | default_tag | badge_colour | active |
|---|---|---|---|---|
| ArchDaily | `https://feeds.feedburner.com/archdaily` | Architecture | #2980b9 | true |
| Dezeen | `https://feeds.feedburner.com/dezeen` | Exterior | #c0392b | true |
| Architectural Digest | `https://www.architecturaldigest.com/feed/rss` | Interior | #8e44ad | true |
| Interior Design | `https://www.interiordesign.net/rss/` | Interior | #d35400 | true |
| Treehugger | `https://www.treehugger.com/feeds/all` | Energy | #27ae60 | true |

### 2d. Get your API keys
1. In Supabase, go to **Settings → API**
2. Copy:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **anon / public key** (long string under "Project API keys")
3. Save both — you'll need them in Step 3

---

## Step 3 — Vercel (Hosting)

### 3a. Create account and import repo
1. Go to https://vercel.com → Sign up with your GitHub account
2. Click **"Add New Project"**
3. Find `arch-daily-digest` and click **"Import"**
4. Framework: **Next.js** (auto-detected)
5. Don't click Deploy yet — first add environment variables

### 3b. Add environment variables
1. In the import screen, open **"Environment Variables"**
2. Add these three:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase Project URL from Step 2d |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key from Step 2d |
| `CRON_SECRET` | Make up any long random password, e.g. `my-secret-arch-digest-2026` |

3. Click **"Deploy"**
4. Wait ~2 minutes. Your site is live at `your-project-name.vercel.app` 🎉

### 3c. Add the same CRON_SECRET to your local .env.local
Open `D:\ClaudeCode-Projects\SelfishClub-First\.env.local` and fill in your real values.

---

## Step 4 — Test the RSS Pull

The cron runs automatically Mon–Fri at 7am UTC. To test it right now:

1. Go to your Vercel dashboard → your project → **"Functions"** tab
2. Find `/api/cron/fetch-rss`
3. Or just visit this URL in your browser (replace with your actual domain and secret):
   ```
   https://your-project.vercel.app/api/cron/fetch-rss
   ```
   With the header `Authorization: Bearer your-cron-secret`

   Easiest way to test: use a tool like [Hoppscotch](https://hoppscotch.io) (free, browser-based):
   - URL: `https://your-project.vercel.app/api/cron/fetch-rss`
   - Method: GET
   - Header: `Authorization` = `Bearer your-cron-secret`
   - Hit Send → you should see a JSON response listing each source as "inserted" or "skipped"

4. Go back to your Supabase Articles table — you should see 5 new rows
5. Refresh your live site — articles appear!

---

## Day-to-Day Maintenance

| Task | Where |
|---|---|
| **Remove an article** | Supabase → Table Editor → Articles → delete the row |
| **Change an article's tag** | Supabase → Articles → edit the `tag` field |
| **Pause a source** | Supabase → Sources → set `active` to false |
| **Add a new source** | Supabase → Sources → insert a new row |
| **Check if cron ran** | Vercel dashboard → your project → Cron Jobs tab |

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Site shows "No articles" | Run the cron manually (Step 4) |
| One source missing | Check the RSS URL still works — paste it in browser, it should show XML |
| Articles not showing after cron | Check Vercel function logs for errors |
| Images not loading | Normal if RSS feed doesn't include images — cards still display without them |
