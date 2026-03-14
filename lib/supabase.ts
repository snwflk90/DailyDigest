import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Browser client (for client components)
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Server client (for server components and API routes)
export function createServerClient() {
  return createClient(supabaseUrl, supabaseAnonKey)
}

// Types matching our Supabase schema
export type Source = {
  id: string
  name: string
  rss_url: string
  default_tag: string
  badge_colour: string
  active: boolean
}

export type Article = {
  id: string
  title: string
  description: string | null
  thumbnail_url: string | null
  article_url: string
  source_id: string
  tag: string | null
  published_at: string | null
  pulled_at: string
  // joined from sources table
  sources?: Pick<Source, 'name' | 'badge_colour'>
}

export type ArticleWithSource = Article & {
  sources: Pick<Source, 'name' | 'badge_colour'>
}
