
/* ==========================================
   CALGARY JETS ARCHIVE
   SUPABASE CONNECTION
========================================== */

// Replace these with your own Supabase project details.
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_KEY = "YOUR_SUPABASE_PUBLISHABLE_KEY";

// Connect to the online database.
if (!window.supabase) {
    console.error("Supabase library failed to load.");
} else {
    window.cjaSupabase = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );

    console.log("Calgary Jets Archive connected to Supabase.");
}
