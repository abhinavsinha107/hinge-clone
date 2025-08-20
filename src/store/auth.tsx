import {
  supabase,
  resetSupabaseAuthCache,
  reinitSupabaseClient,
} from "@/lib/supabase";
import { useConnection } from "@sendbird/uikit-react-native";
import NetInfo from "@react-native-community/netinfo";
import { Session } from "@supabase/supabase-js";
import {
  PropsWithChildren,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { parseSupabaseError, logSupabaseError } from "@/utils/supabase-errors";
import {
  testSupabaseConnection,
  testSupabaseAuth,
} from "@/utils/test-supabase-connection";
import AsyncStorage from "@react-native-async-storage/async-storage";

type AuthContextType = {
  session: Session | null;
  isLoading: boolean;
  error: string | null;
  shouldRedirectToSignIn: boolean;
};

const AuthContext = createContext<AuthContextType>({
  session: null,
  isLoading: true,
  error: null,
  shouldRedirectToSignIn: false,
});

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shouldRedirectToSignIn, setShouldRedirectToSignIn] = useState(false);
  const { disconnect } = useConnection();

  useEffect(() => {
    let isMounted = true;
    let retryTimeout: NodeJS.Timeout;
    let netinfoUnsubscribe: (() => void) | undefined;

    const initializeAuth = async (retryCount = 0) => {
      if (!isMounted) return;

      // Check for test user bypass in development
      if (__DEV__) {
        try {
          const testBypass = await AsyncStorage.getItem("@test_user_bypass");
          const testUserId = await AsyncStorage.getItem("@test_user_id");
          const testUserPhone = await AsyncStorage.getItem("@test_user_phone");

          if (testBypass === "true") {
            console.log("Test user bypass detected");

            // Create a mock session for development
            const mockSession: Session = {
              access_token: "test-token",
              token_type: "bearer",
              expires_in: 3600,
              expires_at: Math.floor(Date.now() / 1000) + 3600,
              refresh_token: "test-refresh-token",
              user: {
                id: testUserId || "7d3324ab-8752-4ae7-8a60-a7614583fd6f",
                aud: "authenticated",
                role: "authenticated",
                email: "",
                phone: testUserPhone || "+18761234567",
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                app_metadata: {},
                user_metadata: {},
              },
            };

            setSession(mockSession);
            setIsLoading(false);
            setError(null);
            setShouldRedirectToSignIn(false);

            console.log("Test user session created");
            return;
          }
        } catch (error) {
          console.error("Error checking test user bypass:", error);
        }
      }

      try {
        setError(null);
        console.log("Initializing auth session...");

        // Optional connectivity hint (non-blocking)
        // TEMPORARY: Set to true to bypass connection test if having issues
        const BYPASS_CONNECTION_TEST = true;

        if (retryCount === 0 && !BYPASS_CONNECTION_TEST) {
          try {
            console.log("🔍 Testing Supabase Connection (non-blocking)...");
            testSupabaseConnection()
              .then((ok) => {
                if (!ok) {
                  console.log(
                    "⚠️ Connection test failed; proceeding to initialize auth and will retry on connectivity changes.",
                  );
                }
              })
              .catch(() => {});
          } catch {}
        } else if (BYPASS_CONNECTION_TEST) {
          console.log(
            "⚠️ Connection test bypassed - proceeding directly to auth initialization",
          );
        }

        // If we appear offline, back off briefly but do not block indefinitely
        try {
          const state = await NetInfo.fetch();
          if (!state.isConnected || state.isInternetReachable === false) {
            console.log(
              "🌐 Offline or no internet reachability detected. Retrying shortly...",
            );
            await new Promise((res) => setTimeout(res, 1500));
          }
        } catch {}

        // Check if we're in local development mode
        const isLocalDev =
          process.env.EXPO_PUBLIC_SUPABASE_URL?.includes("localhost") ||
          process.env.EXPO_PUBLIC_SUPABASE_URL?.includes("127.0.0.1") ||
          process.env.EXPO_PUBLIC_SUPABASE_URL?.includes("192.168.");

        let session = null;
        let sessionError = null;

        try {
          const result = await supabase.auth.getSession();
          session = result.data?.session;
          sessionError = result.error;
        } catch (error) {
          // Handle network errors in local development
          const errorMessage = (error as any)?.message;
          if (isLocalDev && errorMessage?.includes("Network request failed")) {
            console.log(
              "[Auth] Local dev mode - skipping auth initialization due to network issue",
            );
            setSession(null);
            setIsLoading(false);
            setInitialized(true);
            return;
          }
          sessionError = error;
        }

        if (!isMounted) return;

        if (sessionError) {
          // Don't log errors for local dev network issues
          if (
            !isLocalDev ||
            !sessionError.message?.includes("Network request failed")
          ) {
            logSupabaseError("Auth Session Initialization", sessionError);
          }

          const errorInfo = parseSupabaseError(sessionError);
          setError(errorInfo.message);
          setShouldRedirectToSignIn(errorInfo.shouldRedirect);
        } else {
          console.log(
            "Auth session initialized successfully:",
            session ? "User logged in" : "No active session",
          );
          setSession(session);
          setShouldRedirectToSignIn(false);
        }
      } catch (networkError) {
        if (!isMounted) return;

        const error = networkError as any;
        console.log(
          `Network error (attempt ${retryCount + 1}):`,
          error.message,
        );

        // Retry logic for network errors
        if (retryCount < 3) {
          console.log(
            `🔄 Retrying connection in ${(retryCount + 1) * 2} seconds...`,
          );
          retryTimeout = setTimeout(
            () => {
              if (isMounted) {
                initializeAuth(retryCount + 1);
              }
            },
            (retryCount + 1) * 2000,
          );
          return;
        }

        // Last resort: clear any stale auth cache and rebuild client, then try once more
        try {
          console.log(
            "🧹 Clearing Supabase auth cache and re-initializing client...",
          );
          await resetSupabaseAuthCache();
          reinitSupabaseClient();
          retryTimeout = setTimeout(() => {
            if (isMounted) {
              initializeAuth(0);
            }
          }, 1000);
        } catch (e) {
          console.log(
            "⚠️ Failed to reset Supabase client:",
            (e as any)?.message,
          );
        }

        logSupabaseError("Auth Network Error", networkError);
        const errorInfo = parseSupabaseError(error);
        setError(errorInfo.message);
        setShouldRedirectToSignIn(errorInfo.shouldRedirect || true);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;

      try {
        if (!session) {
          disconnect();
        }
        setSession(session);
        setError(null); // Clear any previous errors on successful auth state change
        setShouldRedirectToSignIn(false);
      } catch (error) {
        logSupabaseError("Auth State Change", error);

        const errorInfo = parseSupabaseError(error as any);
        setError(errorInfo.message);
        setShouldRedirectToSignIn(errorInfo.shouldRedirect || true);
      }
    });

    // Re-initialize auth when network becomes reachable again
    netinfoUnsubscribe = NetInfo.addEventListener((state) => {
      if (!isMounted) return;
      if (state.isConnected && state.isInternetReachable !== false) {
        console.log("🌐 Network reachable. Re-initializing auth...");
        initializeAuth(0);
      }
    });

    return () => {
      isMounted = false;
      if (retryTimeout) {
        clearTimeout(retryTimeout);
      }
      subscription?.unsubscribe();
      netinfoUnsubscribe?.();
    };
  }, [disconnect]);

  return (
    <AuthContext.Provider
      value={{ session, isLoading, error, shouldRedirectToSignIn }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};
