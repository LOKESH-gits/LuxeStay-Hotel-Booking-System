import { createClient } from '@supabase/supabase-js'
import { createDemoClient } from './demo/demoClient'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/**
 * Demo mode runs the whole app against a persistent, browser-based database
 * (see src/lib/demo/demoClient.js). It switches on automatically when the
 * Supabase environment variables are missing, or when VITE_DEMO_MODE=true.
 * Set both Supabase variables (and leave VITE_DEMO_MODE unset) to use the
 * real Supabase backend instead.
 */
export const isDemoMode =
  import.meta.env.VITE_DEMO_MODE === 'true' || !supabaseUrl || !supabaseKey

export const supabase = isDemoMode
  ? createDemoClient()
  : createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
