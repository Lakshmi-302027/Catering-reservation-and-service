// config.js
// TODO: Replace with your own Supabase URL and anon key from Supabase project settings.

const SUPABASE_URL = "https://sdpgaxeaujjhdzckbnsc.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_ltajsH6c7j4AC5j-Xs70qg_iUmU3prE";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);


// simple helper to get current user session
async function getCurrentUser() {
  const { data, error } = await supabaseClient.auth.getUser();
  if (error) {
    console.error("Error fetching user:", error);
    return null;
  }
  return data.user;
}
