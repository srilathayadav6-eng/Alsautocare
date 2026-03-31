import { createClient } from '@supabase/supabase-js';

// Replace with actual Supabase project URL and anon key provided by the user manually or via env vars
// Supabase project URL and anon key
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://gzgordpqpvdxrmjoslka.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd6Z29yZHBxcHZkeHJtam9zbGthIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQzNzA1NDIsImV4cCI6MjA4OTk0NjU0Mn0.3dH7FMcWjQBsqKP3EpHXIvTaXKRWYHprM_ygKl_U_C0';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
