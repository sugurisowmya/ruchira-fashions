/* =========================================================
   Ruchira Fashions — Safe Browser Supabase Configuration
   Plain HTML / CSS / JavaScript (no package.json / Vite / React)

   SECURITY RULES:
   - Use ONLY your Supabase Project URL and Publishable Key (sb_publishable_...
     or legacy public anon key) in frontend code.
   - NEVER put a Secret Key (sb_secret_...) or service_role key in this file.
   - Enable Row Level Security (RLS) on public.products and add a SELECT-only
     policy BEFORE changing `enabled` to `true`.
   ========================================================= */

(function () {
  const SUPABASE_CONFIG = {
    enabled: true, // Set to true AFTER approving schema, enabling RLS & pasting keys below
    url: "https://yuprbomnbioifxketndl.supabase.co",        // e.g. "https://YOUR_PROJECT_REF.supabase.co"
    publishableKey: "sb_publishable_YcRrsKlyBr4pBZJVUZii8g_4JLJCWfi", // Public Publishable Key ONLY (sb_publishable_...)
    table: "products"
  };

  window.RUCHIRA_SUPABASE_CONFIG = SUPABASE_CONFIG;
  window.ruchiraSupabase = null;

  function looksLikeSecretKey(key) {
    if (typeof key !== "string") return false;
    const trimmed = key.trim();
    if (/^sb_secret_/i.test(trimmed)) return true;
    // Detect JWT payload carrying role: "service_role"
    const parts = trimmed.split(".");
    if (parts.length === 3) {
      try {
        const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
        if (payload && payload.role === "service_role") return true;
      } catch {
        /* ignore non-JWT keys */
      }
    }
    return false;
  }

  if (!SUPABASE_CONFIG.enabled) {
    return;
  }

  const url = (SUPABASE_CONFIG.url || "").trim();
  const key = (SUPABASE_CONFIG.publishableKey || "").trim();

  if (!url || !key) {
    console.warn(
      "Ruchira Fashions: Supabase is enabled, but Project URL or Publishable Key is empty. Falling back to local catalog."
    );
    return;
  }

  if (looksLikeSecretKey(key)) {
    console.error(
      "Ruchira Fashions SECURITY BLOCK: A Secret / service_role key must NEVER be used in browser code. Client was not initialized."
    );
    return;
  }

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    console.warn(
      "Ruchira Fashions: Supabase JS CDN client is not loaded. Falling back to local catalog."
    );
    return;
  }

  window.ruchiraSupabase = window.supabase.createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });
})();
