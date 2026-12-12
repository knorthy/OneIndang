import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// No placeholder fallback on purpose: a build without real values must fail loudly, not look fine.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY. Copy .env.example to .env and fill them in.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage, // keeps the sign-in across app restarts
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'pkce'
  }
});

// Auth helper functions
export const auth = {
  // Sign up with email and password
  signUp: async (email, password, metadata = {}) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata
      }
    });
    return { data, error };
  },

  // --- ADDED THIS: Fixes "verifyOtp is not a function" ---
  verifyOtp: async (params) => {
    // params = { email, token, type }
    const { data, error } = await supabase.auth.verifyOtp(params);
    return { data, error };
  },

  // --- ADDED THIS: Fixes "resend is not a function" ---
  resend: async (params) => {
    // params = { type: 'signup', email }
    const { data, error } = await supabase.auth.resend(params);
    return { data, error };
  },

  // Sign in with email and password
  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    return { data, error };
  },

  // Sign out
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  // Get current user
  // Read from the stored session (no network call). The database enforces access on every request anyway.
  getCurrentUser: async () => {
    const { data: { session }, error } = await supabase.auth.getSession();
    return { user: session?.user ?? null, error };
  },

  // Raw passthroughs for the password-reset deep link flow
  exchangeCodeForSession: (code) => supabase.auth.exchangeCodeForSession(code),
  setSession: (tokens) => supabase.auth.setSession(tokens),
  getSessionRaw: () => supabase.auth.getSession(),

  // Permanently deletes the signed-in account and its data (database function), then signs out locally.
  deleteAccount: async () => {
    const { error } = await supabase.rpc('delete_my_account');
    if (!error) await supabase.auth.signOut({ scope: 'local' });
    return { error };
  },

  // Get session
  getSession: async () => {
    const { data: { session }, error } = await supabase.auth.getSession();
    return { session, error };
  },

  // Listen to auth state changes
  onAuthStateChange: (callback) => {
    return supabase.auth.onAuthStateChange(callback);
  },

  // Reset password
  resetPassword: async (email, options = {}) => { 
    const { error } = await supabase.auth.resetPasswordForEmail(email, options);
    return { error };
},

  // Save fields on the signed-in user (full_name, phone, ...); returns the updated user
  updateMetadata: async (data) => {
    const { data: result, error } = await supabase.auth.updateUser({ data });
    return { user: result?.user ?? null, error };
  },

  // Update password
  updatePassword: async (password) => {
    const { data, error } = await supabase.auth.updateUser({
      password
    });
    return { data, error };
  }
};
