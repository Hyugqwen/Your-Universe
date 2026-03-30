import { createClient } from '@supabase/supabase-js'

const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const envKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const isInvalid = !envUrl || envUrl === 'your_supabase_project_url';

const supabaseUrl = isInvalid ? 'https://placeholder.supabase.co' : envUrl;
const supabaseAnonKey = isInvalid ? 'placeholder' : envKey || '';

if (isInvalid) {
  console.warn('Supabase credentials are missing or set to placeholders. Please update your .env.local file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
