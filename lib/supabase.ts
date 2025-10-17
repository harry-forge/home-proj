import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

const supabaseUrl = 'https://sujicyudyhkviamgqeua.supabase.co'; // Paste your URL here
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN1amljeXVkeWhrdmlhbWdxZXVhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA2MDIzMTUsImV4cCI6MjA3NjE3ODMxNX0.ia5ZDrJUwBOi0z8ekrfAGc7pXYSJiDLgu0JY05Q8hCk'; // Paste your Key here

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});

// Tells Supabase to auto-refresh the session when the app comes back to the foreground
AppState.addEventListener('change', (state) => {
    if (state === 'active') {
        supabase.auth.startAutoRefresh();
    } else {
        supabase.auth.stopAutoRefresh();
    }
});