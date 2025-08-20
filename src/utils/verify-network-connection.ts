import { supabase } from "@/lib/supabase";

/**
 * Verify network connection to Supabase cloud
 * This helps diagnose connection issues and ensures proper configuration
 */
export async function verifyNetworkConnection() {
  console.log("🔍 Starting network connection verification...");
  console.log("=" * 50);

  // Check environment variables
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  console.log("\n📋 Environment Configuration:");
  console.log("  Supabase URL:", supabaseUrl);
  console.log("  Anon Key:", supabaseAnonKey ? "✅ Set" : "❌ Missing");
  console.log("  API URL:", process.env.EXPO_PUBLIC_API_URL);
  console.log("  WebSocket URL:", process.env.EXPO_PUBLIC_WEBSOCKET_URL);

  // Validate cloud configuration
  const isCloudUrl = supabaseUrl?.includes("supabase.co");
  const isLocalUrl =
    supabaseUrl?.includes("localhost") ||
    supabaseUrl?.includes("127.0.0.1") ||
    supabaseUrl?.includes("192.168.");

  console.log("\n🌐 Connection Type:");
  if (isCloudUrl) {
    console.log("  ✅ Using Supabase Cloud");
  } else if (isLocalUrl) {
    console.log("  ⚠️  Using Local Supabase (not recommended for production)");
  } else {
    console.log("  ❓ Unknown configuration");
  }

  // Test basic connectivity
  console.log("\n🧪 Testing Supabase Connection:");

  try {
    // Test 1: Basic health check
    console.log("  1. Testing basic connectivity...");
    const startTime = Date.now();

    const { data: healthData, error: healthError } = await supabase
      .from("_health_check")
      .select("*")
      .limit(1)
      .maybeSingle();

    const responseTime = Date.now() - startTime;

    if (healthError?.code === "PGRST204" || healthError?.code === "42P01") {
      // Table doesn't exist, but connection works
      console.log(`    ✅ Connected successfully (${responseTime}ms)`);
    } else if (healthError) {
      console.log(`    ❌ Health check failed:`, healthError.message);
    } else {
      console.log(`    ✅ Connected successfully (${responseTime}ms)`);
    }

    // Test 2: Auth service
    console.log("  2. Testing auth service...");
    const { data: session, error: sessionError } = await supabase.auth.getSession();

    if (sessionError) {
      console.log(`    ❌ Auth service error:`, sessionError.message);
    } else {
      console.log(`    ✅ Auth service responding`);
      console.log(`    Session status:`, session?.session ? "Active" : "No active session");
    }

    // Test 3: Storage service
    console.log("  3. Testing storage service...");
    try {
      const { data: buckets, error: storageError } = await supabase.storage.listBuckets();

      if (storageError) {
        console.log(`    ❌ Storage service error:`, storageError.message);
      } else {
        console.log(`    ✅ Storage service responding`);
        console.log(`    Available buckets:`, buckets?.length || 0);
      }
    } catch (e) {
      console.log(`    ⚠️  Storage service not accessible:`, (e as Error).message);
    }

    // Test 4: Realtime service
    console.log("  4. Testing realtime service...");
    const channel = supabase.channel("test-connection");

    const connected = await new Promise((resolve) => {
      const timeout = setTimeout(() => {
        channel.unsubscribe();
        resolve(false);
      }, 5000);

      channel.subscribe((status) => {
        if (status === "SUBSCRIBED") {
          clearTimeout(timeout);
          channel.unsubscribe();
          resolve(true);
        }
      });
    });

    if (connected) {
      console.log(`    ✅ Realtime service connected`);
    } else {
      console.log(`    ⚠️  Realtime service timeout (may be normal)`);
    }

  } catch (error) {
    console.error("\n❌ Connection test failed:", error);

    if (error instanceof Error) {
      // Check for common network errors
      if (error.message.includes("fetch")) {
        console.log("\n🔧 Troubleshooting Tips:");
        console.log("  1. Check your internet connection");
        console.log("  2. Verify the Supabase URL is correct");
        console.log("  3. Ensure no firewall is blocking the connection");
        console.log("  4. Try restarting the Expo development server");
      }

      if (error.message.includes("NetworkRequest")) {
        console.log("\n🔧 Network Request Failed:");
        console.log("  This usually means the URL is unreachable.");
        console.log("  Current URL:", supabaseUrl);
      }
    }
  }

  // Additional diagnostics
  console.log("\n📊 Additional Diagnostics:");

  // Check if we're in development mode
  const isDev = process.env.EXPO_PUBLIC_ENV === "development";
  console.log("  Environment:", isDev ? "Development" : "Production");

  // Check debug mode
  const debugMode = process.env.EXPO_PUBLIC_DEBUG_MODE === "true";
  console.log("  Debug Mode:", debugMode ? "Enabled" : "Disabled");

  // Check feature flags
  console.log("\n🚩 Feature Flags:");
  console.log("  Push Notifications:", process.env.EXPO_PUBLIC_ENABLE_PUSH_NOTIFICATIONS);
  console.log("  Subscriptions:", process.env.EXPO_PUBLIC_ENABLE_SUBSCRIPTIONS);
  console.log("  SendBird Chat:", process.env.EXPO_PUBLIC_SENDBIRD_APP_ID ? "Configured" : "Not configured");

  console.log("\n" + "=" * 50);
  console.log("✅ Network verification complete!");

  return {
    isConnected: true,
    isCloudUrl,
    supabaseUrl,
    timestamp: new Date().toISOString(),
  };
}

// Function to test with fetch directly (bypassing Supabase client)
export async function testDirectFetch() {
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;

  if (!supabaseUrl) {
    console.error("❌ No Supabase URL configured");
    return false;
  }

  console.log("\n🔍 Testing direct fetch to Supabase...");
  console.log("  URL:", supabaseUrl);

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      method: "GET",
      headers: {
        "apikey": process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "",
        "Content-Type": "application/json",
      },
    });

    console.log("  Response Status:", response.status);
    console.log("  Response OK:", response.ok);

    if (response.ok || response.status === 404) {
      console.log("  ✅ Direct fetch successful - Supabase is reachable");
      return true;
    } else {
      console.log("  ⚠️  Unexpected response status");
      return false;
    }
  } catch (error) {
    console.error("  ❌ Direct fetch failed:", error);
    return false;
  }
}

// Export a function to run all tests
export async function runAllNetworkTests() {
  console.log("🚀 Running comprehensive network tests...\n");

  // Test direct fetch first
  await testDirectFetch();

  // Then test through Supabase client
  await verifyNetworkConnection();
}
