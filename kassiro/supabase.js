// Konfigurasi koneksi website ke proyek Supabase KasirKlik.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// URL proyek dari dashboard Supabase.
const SUPABASE_URL = "https://iomuewojectwavcvdalt.supabase.co";

// Tempel nilai Publishable key (awalan sb_publishable_) di antara tanda kutip.
// Jangan gunakan Secret key atau service_role key di website.
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBvZ2tiYWRxZm13dmhpZHZhbWZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyOTc1MjEsImV4cCI6MjExMjg3MzUyMX0.OhjHJii2xAICfk1W2R9BjLN2VRNqH1A407dteY4hhhc";

export const supabaseConfigured =
  SUPABASE_PUBLISHABLE_KEY !== "PASTE_PUBLISHABLE_KEY_HERE";

export const supabase = supabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
  : null;


