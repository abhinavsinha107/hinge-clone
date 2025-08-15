import { Database } from "@/types/database.types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import "react-native-url-polyfill/auto";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

// Validate environment variables
if (!supabaseUrl) {
  throw new Error("Missing EXPO_PUBLIC_SUPABASE_URL environment variable");
}

if (!supabaseAnonKey) {
  throw new Error("Missing EXPO_PUBLIC_SUPABASE_ANON_KEY environment variable");
}

// if (!supabaseUrl.startsWith('https://')) {
//   throw new Error('EXPO_PUBLIC_SUPABASE_URL must be a valid HTTPS URL');
// }

// Recreate the Supabase client in-place (imports receive live binding updates)
export function reinitSupabaseClient() {
  try {
    // Recreate with the same env/config
    supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
      global: {
        fetch: retryingFetch as any,
        headers: {
          "X-Client-Info": "hinge-clone-mobile",
        },
      },
      db: {
        schema: "public",
      },
      realtime: {
        params: {
          eventsPerSecond: 2,
        },
      },
    });
    console.log("[Supabase] Client re-initialized");
  } catch (e: any) {
    console.log("[Supabase] Failed to re-initialize client:", e?.message);
  }
}

// A resilient fetch wrapper to mitigate transient network failures after hot reloads
async function retryingFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const maxAttempts = 3;
  let lastErr: any;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const res = await fetch(input as any, init as any);
      return res;
    } catch (e: any) {
      lastErr = e;
      // Only retry on network-type errors
      if (
        e?.name === "AbortError" ||
        e?.message?.includes("Network request failed")
      ) {
        const delay = Math.min(500 * (attempt + 1), 1500);
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }
      throw e;
    }
  }
  throw lastErr;
}

export let supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  global: {
    fetch: retryingFetch as any,
    headers: {
      "X-Client-Info": "hinge-clone-mobile",
    },
  },
  db: {
    schema: "public",
  },
  realtime: {
    params: {
      eventsPerSecond: 2,
    },
  },
});

// Clear cached Supabase auth/session keys to recover from corrupted or stale state
export async function resetSupabaseAuthCache() {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const supabaseKeys = keys.filter(
      (k) =>
        k.startsWith("sb-") ||
        k.includes("supabase") ||
        k.includes("expo-secure-store"),
    );
    if (supabaseKeys.length) {
      console.log("[Supabase] Clearing auth cache keys:", supabaseKeys);
      await AsyncStorage.multiRemove(supabaseKeys);
    }
  } catch (e) {
    console.log("[Supabase] Failed to clear auth cache:", (e as any)?.message);
  }
}

// Note: Removed automatic auth cache clearing in dev mode to prevent logout on reload
// If you need to clear auth cache manually, call resetSupabaseAuthCache() from the console

// ---------------------
// Auth State Listener
// ---------------------
supabase.auth.onAuthStateChange((event, session) => {
  if (event === "TOKEN_REFRESHED") {
    console.log("[Supabase] Token refreshed");
  }
  if (event === "SIGNED_OUT" || !session) {
    console.log("[Supabase] Session expired or signed out — reinitializing...");
    reinitSupabaseClient();
  }
});
