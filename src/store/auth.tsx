import { supabase, resetSupabaseAuthCache, reinitSupabaseClient } from "@/lib/supabase";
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
import { testSupabaseConnection, testSupabaseAuth } from "@/utils/test-supabase-connection";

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
      
      try {
        setError(null);
        console.log('Initializing auth session...');
        
        // Optional connectivity hint (non-blocking)
        if (retryCount === 0) {
          try {
            console.log('🔍 Testing Supabase Connection (non-blocking)...');
            testSupabaseConnection().then((ok) => {
              if (!ok) {
                console.log('⚠️ Connection test failed; proceeding to initialize auth and will retry on connectivity changes.');
              }
            }).catch(() => {});
          } catch {}
        }
        
        // If we appear offline, back off briefly but do not block indefinitely
        try {
          const state = await NetInfo.fetch();
          if (!state.isConnected || state.isInternetReachable === false) {
            console.log('🌐 Offline or no internet reachability detected. Retrying shortly...');
            await new Promise((res) => setTimeout(res, 1500));
          }
        } catch {}
        
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (!isMounted) return;
        
        if (sessionError) {
          logSupabaseError('Auth Session Initialization', sessionError);
          
          const errorInfo = parseSupabaseError(sessionError);
          setError(errorInfo.message);
          setShouldRedirectToSignIn(errorInfo.shouldRedirect);
        } else {
          console.log('Auth session initialized successfully:', session ? 'User logged in' : 'No active session');
          setSession(session);
          setShouldRedirectToSignIn(false);
        }
      } catch (networkError: any) {
        if (!isMounted) return;
        
        console.log(`Network error (attempt ${retryCount + 1}):`, networkError.message);
        
        // Retry logic for network errors
        if (retryCount < 3) {
          console.log(`🔄 Retrying connection in ${(retryCount + 1) * 2} seconds...`);
          retryTimeout = setTimeout(() => {
            if (isMounted) {
              initializeAuth(retryCount + 1);
            }
          }, (retryCount + 1) * 2000);
          return;
        }

        // Last resort: clear any stale auth cache and rebuild client, then try once more
        try {
          console.log('🧹 Clearing Supabase auth cache and re-initializing client...');
          await resetSupabaseAuthCache();
          reinitSupabaseClient();
          retryTimeout = setTimeout(() => {
            if (isMounted) {
              initializeAuth(0);
            }
          }, 1000);
        } catch (e) {
          console.log('⚠️ Failed to reset Supabase client:', (e as any)?.message);
        }
        
        logSupabaseError('Auth Network Error', networkError);
        const errorInfo = parseSupabaseError(networkError);
        setError(errorInfo.message);
        setShouldRedirectToSignIn(errorInfo.shouldRedirect || true);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      
      try {
        if (!session) {
          disconnect();
        }
        setSession(session);
        setError(null); // Clear any previous errors on successful auth state change
        setShouldRedirectToSignIn(false);
      } catch (error: any) {
        logSupabaseError('Auth State Change', error);
        
        const errorInfo = parseSupabaseError(error);
        setError(errorInfo.message);
        setShouldRedirectToSignIn(errorInfo.shouldRedirect || true);
      }
    });

    // Re-initialize auth when network becomes reachable again
    netinfoUnsubscribe = NetInfo.addEventListener((state) => {
      if (!isMounted) return;
      if (state.isConnected && state.isInternetReachable !== false) {
        console.log('🌐 Network reachable. Re-initializing auth...');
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
    <AuthContext.Provider value={{ session, isLoading, error, shouldRedirectToSignIn }}>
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
