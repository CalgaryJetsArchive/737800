
// Calgary Jets Archive - Supabase Connection

const SUPABASE_URL = "https://hguntslczkotyrbfmbgz.supabase.co";

const SUPABASE_KEY = "sb_publishable_S7_BfMnpeXuCuPqIWYTv2Q_rt1gOHTf";

// Create Supabase connection
if (!window.supabase) {
    console.error("Supabase library failed to load.");
} else {
    window.cjaSupabase = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );

    console.log("Calgary Jets Archive connected to Supabase!");
}
