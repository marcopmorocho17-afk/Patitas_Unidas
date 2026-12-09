import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://cwfzzjtvjizlzfokykze.supabase.co/rest/v1/';
const supabaseAnonKey = 'sb_publishable_H89FkpXlhEm0hYigFV-yXA_9wfIVPAY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
