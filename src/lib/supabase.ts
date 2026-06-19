import { createClient } from '@supabase/supabase-js';

// Retrieve environment variables with secure defaults and sanitization
const supabaseUrlRaw = import.meta.env.VITE_SUPABASE_URL || 'https://cdswpwmphhsfcqxyogvk.supabase.co';

// Sanitize the URL to support both root and REST endpoint variants correctly
const supabaseUrl = supabaseUrlRaw.replace(/\/rest\/v1\/?$/, '').trim();

// Retrieve token/key
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

/**
 * Robust initialized Supabase Client.
 * Automatically falls back to a descriptive placeholder in non-configured dev environments
 * to prevent startup crashes.
 */
export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey || 'DEVELOPMENT_PLACEHOLDER_ANON_KEY'
);

/**
 * Executes a baseline health check/connection test.
 * This runs a lightweight request to verify client setup integrity.
 */
export async function testSupabaseConnection(): Promise<{ success: boolean; message: string }> {
  try {
    if (!supabaseAnonKey) {
      return {
        success: false,
        message: 'Unable to connect: VITE_SUPABASE_ANON_KEY environment variable is empty. Please configure it in your .env file.'
      };
    }

    // Try verifying connectivity with a standard public SDK call (getSession is public and does not require auth)
    const { error } = await supabase.auth.getSession();

    if (error) {
      // If the error is about API key/anon invalidity specifically, we still contacted Supabase!
      if (error.message.includes('Invalid API key') || error.status === 400 || error.status === 401) {
        return {
          success: false,
          message: `Connected to Supabase endpoint, but the credentials failed validation: ${error.message}`
        };
      }
      return {
        success: false,
        message: `endpoint contact error: ${error.message}`
      };
    }

    return {
      success: true,
      message: 'Supabase integration connected and verified successfully!'
    };
  } catch (error: any) {
    return {
      success: false,
      message: `Endpoint connection failed: ${error instanceof Error ? error.message : String(error)}`
    };
  }
}
