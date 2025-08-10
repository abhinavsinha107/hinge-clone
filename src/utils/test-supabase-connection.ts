/**
 * Test Supabase connection and configuration
 * Run this to diagnose connection issues
 */

// Cache connection test results to avoid repeated network calls on hot reloads
let connectionTestCache: { result: boolean; timestamp: number } | null = null;
const CACHE_DURATION = 30000; // 30 seconds

export async function testSupabaseConnection() {
  console.log('🔍 Testing Supabase Connection...');
  
  // Check cache first to avoid repeated network calls on hot reloads
  if (connectionTestCache && (Date.now() - connectionTestCache.timestamp) < CACHE_DURATION) {
    console.log('📋 Using cached connection test result:', connectionTestCache.result ? '✅ Success' : '❌ Failed');
    return connectionTestCache.result;
  }
  
  // Check environment variables
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  
  console.log('📋 Environment Variables:');
  console.log('EXPO_PUBLIC_SUPABASE_URL:', supabaseUrl ? `${supabaseUrl.substring(0, 30)}...` : 'MISSING');
  console.log('EXPO_PUBLIC_SUPABASE_ANON_KEY:', supabaseAnonKey ? `${supabaseAnonKey.substring(0, 20)}...` : 'MISSING');
  
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('❌ Missing environment variables!');
    connectionTestCache = { result: false, timestamp: Date.now() };
    return false;
  }
  
  // Test basic URL accessibility with timeout
  try {
    console.log('🌐 Testing URL accessibility...');
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
    
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      method: 'GET',
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    console.log('📡 Response status:', response.status);
    
    if (response.ok) {
      console.log('✅ Supabase URL is accessible');
      connectionTestCache = { result: true, timestamp: Date.now() };
      return true;
    } else {
      console.error('❌ Supabase URL returned error:', response.status, response.statusText);
      connectionTestCache = { result: false, timestamp: Date.now() };
      return false;
    }
  } catch (error: any) {
    if (error.name === 'AbortError') {
      console.error('❌ Connection test timed out');
    } else {
      console.error('❌ Network error testing Supabase connection:', error.message);
    }
    connectionTestCache = { result: false, timestamp: Date.now() };
    return false;
  }
}

// Test specific auth endpoint
export async function testSupabaseAuth() {
  console.log('🔐 Testing Supabase Auth endpoint...');
  
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('❌ Missing environment variables for auth test');
    return false;
  }
  
  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      method: 'GET',
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
      },
    });
    
    console.log('🔐 Auth endpoint status:', response.status);
    
    if (response.ok) {
      const settings = await response.json();
      console.log('✅ Auth endpoint accessible');
      console.log('Auth settings:', settings);
      return true;
    } else {
      console.error('❌ Auth endpoint error:', response.status, response.statusText);
      return false;
    }
  } catch (error) {
    console.error('❌ Network error testing auth endpoint:', error);
    return false;
  }
}
