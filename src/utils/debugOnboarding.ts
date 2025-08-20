import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';

const STORAGE_KEY = '@loverspot_onboarding';

export interface DebugInfo {
  timestamp: string;
  authStatus: {
    isAuthenticated: boolean;
    userId?: string;
    userRole?: string;
    sessionExists: boolean;
  };
  localStorage: {
    exists: boolean;
    data?: any;
    error?: string;
  };
  database: {
    progressExists: boolean;
    progressData?: any;
    profileExists: boolean;
    profileData?: any;
    error?: string;
  };
  rpcTests: {
    getProgressWorks: boolean;
    getProgressData?: any;
    getProgressError?: string;
    updateProgressWorks: boolean;
    updateProgressError?: string;
  };
  rlsStatus: {
    enabled?: boolean;
    policies?: any[];
  };
}

export class OnboardingDebugger {
  static async runFullDiagnostics(): Promise<DebugInfo> {
    console.log('🔍 Starting onboarding diagnostics...');

    const debugInfo: DebugInfo = {
      timestamp: new Date().toISOString(),
      authStatus: {
        isAuthenticated: false,
        sessionExists: false,
      },
      localStorage: {
        exists: false,
      },
      database: {
        progressExists: false,
        profileExists: false,
      },
      rpcTests: {
        getProgressWorks: false,
        updateProgressWorks: false,
      },
      rlsStatus: {},
    };

    try {
      // 1. Check authentication status
      console.log('📋 Checking authentication...');
      const { data: { session, user }, error: authError } = await supabase.auth.getSession();

      debugInfo.authStatus = {
        isAuthenticated: !!user,
        userId: user?.id,
        userRole: user?.role,
        sessionExists: !!session,
      };

      if (authError) {
        console.error('❌ Auth error:', authError);
      } else {
        console.log('✅ Auth check complete:', debugInfo.authStatus);
      }

      // 2. Check local storage
      console.log('📋 Checking local storage...');
      try {
        const localData = await AsyncStorage.getItem(STORAGE_KEY);
        debugInfo.localStorage = {
          exists: !!localData,
          data: localData ? JSON.parse(localData) : null,
        };
        console.log('✅ Local storage check complete:', debugInfo.localStorage);
      } catch (error) {
        debugInfo.localStorage = {
          exists: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
        console.error('❌ Local storage error:', error);
      }

      if (!user) {
        console.log('⚠️ No authenticated user, skipping database checks');
        return debugInfo;
      }

      // 3. Test get_onboarding_progress RPC
      console.log('📋 Testing get_onboarding_progress RPC...');
      try {
        const { data: progressData, error: progressError } = await supabase.rpc(
          'get_onboarding_progress'
        );

        if (progressError) {
          debugInfo.rpcTests.getProgressWorks = false;
          debugInfo.rpcTests.getProgressError = progressError.message;
          console.error('❌ get_onboarding_progress error:', progressError);
        } else {
          debugInfo.rpcTests.getProgressWorks = true;
          debugInfo.rpcTests.getProgressData = progressData;
          console.log('✅ get_onboarding_progress result:', progressData);
        }
      } catch (error) {
        debugInfo.rpcTests.getProgressWorks = false;
        debugInfo.rpcTests.getProgressError = error instanceof Error ? error.message : 'Unknown error';
        console.error('❌ get_onboarding_progress exception:', error);
      }

      // 4. Check direct database access
      console.log('📋 Checking direct database access...');
      try {
        // Check onboarding_progress table directly (might fail due to RLS)
        const { data: directProgress, error: directError } = await supabase
          .from('onboarding_progress')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (!directError && directProgress) {
          debugInfo.database.progressExists = true;
          debugInfo.database.progressData = directProgress;
          console.log('✅ Direct progress access successful:', directProgress);
        } else if (directError) {
          console.log('⚠️ Direct progress access failed (likely RLS):', directError.message);
          debugInfo.database.error = directError.message;
        }
      } catch (error) {
        console.error('❌ Direct database access error:', error);
        debugInfo.database.error = error instanceof Error ? error.message : 'Unknown error';
      }

      // 5. Check profile data
      console.log('📋 Checking profile data...');
      try {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (!profileError && profile) {
          debugInfo.database.profileExists = true;
          debugInfo.database.profileData = {
            firstName: profile.first_name,
            hasData: !!profile.first_name,
          };
          console.log('✅ Profile check complete:', debugInfo.database.profileData);
        } else if (profileError) {
          console.error('❌ Profile error:', profileError);
        }
      } catch (error) {
        console.error('❌ Profile check error:', error);
      }

      // 6. Test update_onboarding_progress RPC
      console.log('📋 Testing update_onboarding_progress RPC...');
      try {
        const testStep = debugInfo.rpcTests.getProgressData?.[0]?.current_step || 0;
        const testCompletedSteps = debugInfo.rpcTests.getProgressData?.[0]?.completed_steps || [];

        const { error: updateError } = await supabase.rpc('update_onboarding_progress', {
          p_current_step: testStep,
          p_completed_steps: testCompletedSteps,
        });

        if (updateError) {
          debugInfo.rpcTests.updateProgressWorks = false;
          debugInfo.rpcTests.updateProgressError = updateError.message;
          console.error('❌ update_onboarding_progress error:', updateError);
        } else {
          debugInfo.rpcTests.updateProgressWorks = true;
          console.log('✅ update_onboarding_progress successful');
        }
      } catch (error) {
        debugInfo.rpcTests.updateProgressWorks = false;
        debugInfo.rpcTests.updateProgressError = error instanceof Error ? error.message : 'Unknown error';
        console.error('❌ update_onboarding_progress exception:', error);
      }

    } catch (error) {
      console.error('❌ Diagnostic error:', error);
    }

    console.log('📊 Diagnostics complete:', debugInfo);
    return debugInfo;
  }

  static async checkSyncStatus(): Promise<{
    localData: any;
    databaseData: any;
    inSync: boolean;
    issues: string[];
  }> {
    const issues: string[] = [];
    let localData = null;
    let databaseData = null;

    try {
      // Get local data
      const localString = await AsyncStorage.getItem(STORAGE_KEY);
      localData = localString ? JSON.parse(localString) : null;

      // Get database data
      const { data: progressData } = await supabase.rpc('get_onboarding_progress');
      databaseData = progressData?.[0] || null;

      // Check sync
      if (!localData && !databaseData) {
        issues.push('No data in either local storage or database');
      } else if (!localData) {
        issues.push('No local data but database has data');
      } else if (!databaseData) {
        issues.push('No database data but local storage has data');
      } else {
        // Compare data
        if (localData.currentStep !== databaseData.current_step) {
          issues.push(`Step mismatch: local=${localData.currentStep}, db=${databaseData.current_step}`);
        }

        const localSteps = localData.completedSteps || [];
        const dbSteps = databaseData.completed_steps || [];

        if (localSteps.length !== dbSteps.length || !localSteps.every((s: string) => dbSteps.includes(s))) {
          issues.push('Completed steps mismatch between local and database');
        }
      }

      return {
        localData,
        databaseData,
        inSync: issues.length === 0,
        issues,
      };
    } catch (error) {
      console.error('Sync check error:', error);
      return {
        localData,
        databaseData,
        inSync: false,
        issues: [`Error during sync check: ${error instanceof Error ? error.message : 'Unknown error'}`],
      };
    }
  }

  static async resetOnboardingData(): Promise<void> {
    console.log('🗑️ Resetting all onboarding data...');

    try {
      // Clear local storage
      await AsyncStorage.removeItem(STORAGE_KEY);
      console.log('✅ Local storage cleared');

      // Clear database progress
      const { error } = await supabase.rpc('clear_onboarding_progress');
      if (error) {
        console.error('❌ Error clearing database progress:', error);
      } else {
        console.log('✅ Database progress cleared');
      }
    } catch (error) {
      console.error('❌ Reset error:', error);
      throw error;
    }
  }

  static async forceRestoreFromDatabase(): Promise<boolean> {
    console.log('🔄 Force restoring from database...');

    try {
      const { data: progressData, error } = await supabase.rpc('get_onboarding_progress');

      if (error) {
        console.error('❌ Error getting progress:', error);
        return false;
      }

      if (progressData && progressData.length > 0) {
        const progress = progressData[0];
        const localData = {
          currentStep: progress.current_step || 0,
          completedSteps: progress.completed_steps || [],
          data: {}, // This would need to be loaded from profile
        };

        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(localData));
        console.log('✅ Restored from database:', localData);
        return true;
      }

      console.log('⚠️ No data to restore from database');
      return false;
    } catch (error) {
      console.error('❌ Restore error:', error);
      return false;
    }
  }
}

// Export convenience functions
export const debugOnboarding = OnboardingDebugger.runFullDiagnostics;
export const checkOnboardingSync = OnboardingDebugger.checkSyncStatus;
export const resetOnboarding = OnboardingDebugger.resetOnboardingData;
export const forceRestoreOnboarding = OnboardingDebugger.forceRestoreFromDatabase;
