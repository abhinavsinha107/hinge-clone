import { supabase } from '@/lib/supabase';

interface StorageTestResult {
  test: string;
  success: boolean;
  error?: string;
  details?: any;
}

interface StorageDebugReport {
  timestamp: Date;
  userId?: string;
  isAuthenticated: boolean;
  bucketInfo: any;
  testResults: StorageTestResult[];
  recommendations: string[];
}

/**
 * Utility to debug storage bucket permissions and policies
 */
export class StorageDebugger {
  private results: StorageTestResult[] = [];

  /**
   * Run comprehensive storage diagnostics
   */
  async runDiagnostics(): Promise<StorageDebugReport> {
    this.results = [];

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    const userId = user?.id;
    const isAuthenticated = !!user;

    // Get bucket info
    const bucketInfo = await this.getBucketInfo();

    // Run tests
    if (isAuthenticated && userId) {
      await this.testListFiles(userId);
      await this.testUploadPaths(userId);
      await this.testDeletePermissions(userId);
      await this.testPublicAccess(userId);
    } else {
      this.results.push({
        test: 'Authentication Check',
        success: false,
        error: 'User not authenticated',
        details: authError
      });
    }

    // Generate recommendations
    const recommendations = this.generateRecommendations();

    return {
      timestamp: new Date(),
      userId,
      isAuthenticated,
      bucketInfo,
      testResults: this.results,
      recommendations
    };
  }

  /**
   * Get bucket information
   */
  private async getBucketInfo(): Promise<any> {
    try {
      // Try to list buckets (this might fail due to permissions)
      const { data, error } = await supabase.storage.listBuckets();

      if (error) {
        return { error: error.message, available: false };
      }

      const profilesBucket = data?.find(b => b.name === 'profiles');
      return profilesBucket || { error: 'Profiles bucket not found', available: false };
    } catch (error) {
      return { error: 'Failed to get bucket info', details: error };
    }
  }

  /**
   * Test listing files in different paths
   */
  private async testListFiles(userId: string): Promise<void> {
    const pathsToTest = [
      '',
      userId,
      `profile-photos/${userId}`,
      `${userId}/profile-photos`,
      'profile-photos'
    ];

    for (const path of pathsToTest) {
      try {
        const { data, error } = await supabase.storage
          .from('profiles')
          .list(path, { limit: 1 });

        this.results.push({
          test: `List files in path: "${path}"`,
          success: !error,
          error: error?.message,
          details: { filesFound: data?.length || 0 }
        });
      } catch (error) {
        this.results.push({
          test: `List files in path: "${path}"`,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }
  }

  /**
   * Test upload to different paths
   */
  private async testUploadPaths(userId: string): Promise<void> {
    const testFile = new Blob(['test'], { type: 'text/plain' });
    const timestamp = Date.now
