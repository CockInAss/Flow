import { createClient } from '@supabase/supabase-js'

// De publishable key is bedoeld om in de browser te staan. De beveiliging zit in
// Row Level Security op de tabellen. De secret key komt nooit in deze code.
const url = import.meta.env.VITE_SUPABASE_URL ?? 'https://abkdvpdtwfpsbuqwwtfh.supabase.co'
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_B2GRKPd-VKF38tkZ6HTZ6A_n_bCW9mH'

export const supabase = createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true },
})
