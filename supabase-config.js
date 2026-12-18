"use strict";

const SUPABASE_URL = "https://bwpbvwrqazanjghjqnuy.supabase.co";

const SUPABASE_ANON_KEY =
  "sb_publishable_eBI0UG6ziKhcIkxk1GC3XA_k2kdfC9w";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

window.supabaseClient = supabaseClient;