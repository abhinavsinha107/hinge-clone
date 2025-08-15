/**
 * Test Supabase connection and configuration
 * Run this to diagnose connection issues
 */

// Cache connection test results to avoid repeated network calls on hot reloads
let connectionTestCache: { result: boolean; timestamp: number } | null = null;
const CACHE_DURATION = 30000; // 30 seconds

export async function testSupabaseConnection() {
  console.log("🔍 Testing Supabase Connection...");

  // Check cache first to avoid repeated network calls on hot reloads
  if (
    connectionTestCache &&
    Date.now() - connectionTestCache.timestamp < CACHE_DURATION
  ) {
    console.log(
      "📋 Using cached connection test result:",
      connectionTestCache.result ? "✅ Success" : "❌ Failed",
    );
    return connectionTestCache.result;
  }

  // Check environment variables
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  console.log("📋 Environment Variables:");
  console.log(
    "EXPO_PUBLIC_SUPABASE_URL:",
    supabaseUrl ? `${supabaseUrl.substring(0, 30)}...` : "MISSING",
  );
  console.log(
    "EXPO_PUBLIC_SUPABASE_ANON_KEY:",
    supabaseAnonKey ? `${supabaseAnonKey.substring(0, 20)}...` : "MISSING",
  );

  // Log full URL for debugging (remove in production)
  console.log("🔗 Full Supabase URL:", supabaseUrl);

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error("❌ Missing environment variables!");
    connectionTestCache = { result: false, timestamp: Date.now() };
    return false;
  }

  // Test basic URL accessibility with timeout
  try {
    // For local development, just check if the URL is local
    const isLocalUrl =
      supabaseUrl.includes("localhost") ||
      supabaseUrl.includes("127.0.0.1") ||
      supabaseUrl.includes("192.168.");

    if (isLocalUrl) {
      console.log("🏠 Local Supabase detected, skipping connection test");
      connectionTestCache = { result: true, timestamp: Date.now() };
      return true;
    }

    const testUrl = `${supabaseUrl}/rest/v1/`;
    console.log("🌐 Testing URL accessibility:", testUrl);
    console.log("⏱️ Timeout set to 5 seconds...");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      console.log("⏰ Aborting request due to timeout...");
      controller.abort();
    }, 5000); // 5 second timeout for faster feedback

    const response = await fetch(testUrl, {
      method: "GET",
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    console.log("📡 Response status:", response.status);

    if (response.ok || response.status === 401 || response.status === 404) {
      // Even 401/404 means the server is responding
      console.log("✅ Supabase server is responding");
      connectionTestCache = { result: true, timestamp: Date.now() };
      return true;
    } else {
      console.error(
        "❌ Supabase URL returned error:",
        response.status,
        response.statusText,
      );
      connectionTestCache = { result: false, timestamp: Date.now() };
      return false;
    }
  } catch (error: any) {
    if (error.name === "AbortError") {
      console.error("❌ Connection test timed out");
      console.error("💡 Possible causes:");
      console.error(
        "   1. Supabase project may be paused (free tier pauses after 7 days of inactivity)",
      );
      console.error("   2. Network/firewall blocking the connection");
      console.error("   3. Invalid Supabase URL");
      console.error(
        "   → Check your Supabase dashboard: https://app.supabase.com/projects",
      );
    } else {
      console.error(
        "❌ Network error testing Supabase connection:",
        error.message,
      );
      console.error("Error type:", error.name);
      console.error("Error stack:", error.stack);

      if (error.message.includes("Network request failed")) {
        console.error("💡 This typically means:");
        console.error("   1. No internet connection");
        console.error("   2. Supabase project is paused");
        console.error("   3. DNS resolution failed");
        console.error(
          "   → Try visiting your Supabase dashboard to reactivate the project",
        );
      }
    }
    connectionTestCache = { result: false, timestamp: Date.now() };
    return false;
  }
}

// Test specific auth endpoint
export async function testSupabaseAuth() {
  console.log("🔐 Testing Supabase Auth endpoint...");

  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error("❌ Missing environment variables for auth test");
    return false;
  }

  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      method: "GET",
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
    });

    console.log("🔐 Auth endpoint status:", response.status);

    if (response.ok) {
      const settings = await response.json();
      console.log("✅ Auth endpoint accessible");
      console.log("Auth settings:", settings);
      return true;
    } else {
      console.error(
        "❌ Auth endpoint error:",
        response.status,
        response.statusText,
      );
      return false;
    }
  } catch (error) {
    console.error("❌ Network error testing auth endpoint:", error);
    return false;
  }
}
