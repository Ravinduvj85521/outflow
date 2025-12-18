import { createClient } from '@supabase/supabase-js';

// Using the credentials provided by the user to ensure immediate connectivity
const supabaseUrl = 'https://snqjfqqrqausanbuoyoq.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNucWpmcXFycWF1c2FuYnVveW9xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU1MjY2ODQsImV4cCI6MjA4MTEwMjY4NH0.SgnUMW_prOPqWV2okb4E9i6ORAO_dnuugcLsiAQ1BaA';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Checks if the client is ready to use.
 * Since we have hardcoded the valid credentials provided, this will now return true.
 */
export const isSupabaseConfigured = () => {
  return !!supabaseUrl && !!supabaseAnonKey && supabaseUrl.startsWith('http');
};
