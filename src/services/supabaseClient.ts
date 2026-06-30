import { createClient, type SupabaseClient } from "@supabase/supabase-js"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as
  | string
  | undefined

const hasSupabaseUrl = Boolean(
  supabaseUrl && !supabaseUrl.includes("your-project.supabase.co")
)
const hasSupabaseAnonKey = Boolean(
  supabaseAnonKey && supabaseAnonKey !== "your-supabase-anon-key"
)

export const isSupabaseConfigured = hasSupabaseUrl && hasSupabaseAnonKey

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string)
  : null
