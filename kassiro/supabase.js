// Konfigurasi koneksi website ke proyek Supabase KasirKlik.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// URL proyek dari dashboard Supabase.
const SUPABASE_URL = "https://iomuewojectwavcvdalt.supabase.co";

// Tempel nilai Publishable key (awalan sb_publishable_) di antara tanda kutip.
// Jangan gunakan Secret key atau service_role key di website.
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_1bkF09SJO1vGEjAmpcuPRA_K8wn4E6k";

export const supabaseConfigured =
  SUPABASE_PUBLISHABLE_KEY !== "sb_publishable_1bkF09SJO1vGEjAmpcuPRA_K8wn4E6k";

export const supabase = supabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
  : null;


