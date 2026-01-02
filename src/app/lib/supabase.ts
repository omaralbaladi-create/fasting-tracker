// src/app/lib/supabase.ts
import { createClient } from '@supabase/supabase-js'; // Removed 'npm:'


// Replace these with your actual keys from the Supabase Dashboard
const supabaseUrl = 'https://lrbfgohblilklnvkhezf.supabase.co';
const supabaseKey = 'sb_publishable_m7tjLSfsEY6AafJOZ2mZdg_jk9RAiEG';

export const supabase = createClient(supabaseUrl, supabaseKey);