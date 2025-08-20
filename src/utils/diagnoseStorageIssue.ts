import { supabase } from '@/lib/supabase';
import { Alert } from 'react-native';

interface DiagnosticResult {
  test: string;
  success: boolean;
  details: any;
  recommendation?: string;
}

interface StorageDiagnosticReport {
  timestamp: Date;
  userId?: string;
  isAuthenticated: boolean;
  bucketExists: boolean;
  bucketIsPublic: boolean;
  results: DiagnosticResult[];
  recommendations: string[];
  workingPathPattern?: string;
}

/**
 * Comprehensive storage diagnostic tool for debugging upload issues
 */
export class StorageDiagnostics {
  private results: DiagnosticResult[] = [];
  private userId?: string;
  private isAuthenticated = false;

  /**
   * Run all diagnostic tests
   */
  async runFullDiagnostics(): Promise<StorageDiagnosticReport> {
    console.log('🔍 Starting Storage Diagnostics...\n');
    this.results = [];

    // 1. Check authentication
    await this.checkAuthentication();

    // 2. Check bucket configuration
    const bucketInfo = await this.checkBucketConfiguration();

    // 3. Test different upload paths
    let workingPath: string | undefined;
    if (this.isAuthenticated && this.userId) {
      workingPath = await this.testUploadPaths();
    }

    // 4. Test RLS policies
    await this.testRLSPolicies();

    // 5. Generate recommendations
    const recommendations = this.generateRecommendations();

    // Create report
    const report: StorageDiagnosticReport = {
      timestamp: new Date(),
      userId: this.userId,
      isAuthenticated: this.isAuthenticated,
      bucketExists: bucketInfo.exists,
      bucketIsPublic: bucketInfo.isPublic,
      results: this.results,
      recommendations,
      workingPathPattern: workingPath,
    };

    // Log summary
    this.logSummary(report);

    return report;
  }

  /**
   * Check authentication status
   */
  private async checkAuthentication(): Promise<void> {
    console.log('📱 Checking authentication...');

    try {
      const { data: { user }, error } = await supabase.auth.getUser();

      if (error) {
        this.results.push({
          test: 'Authentication Status',
          success: false,
          details: { error: error.message },
          recommendation: 'Ensure user is properly logged in before uploading photos',
        });
        console.log('❌ Not authenticated:', error.message);
        return;
      }

      if (user) {
        this.userId = user.id;
        this.isAuthenticated = true;
        this.results.push({
          test: 'Authentication Status',
          success: true,
          details: { userId: user.id, email: user.email },
        });
        console.log('✅ Authenticated as:', user.id);
      }
    } catch (error) {
      this.results.push({
        test: 'Authentication Status',
        success: false,
        details: { error: error instanceof Error ? error.message : 'Unknown error' },
      });
      console.log('❌ Authentication check failed:', error);
    }
  }

  /**
   * Check bucket configuration
   */
  private async checkBucketConfiguration(): Promise<{ exists: boolean; isPublic: boolean }> {
    console.log('\n📦 Checking bucket configuration...');

    try {
      // Try to list buckets (might fail due to permissions)
      const { data: buckets, error } = await supabase.storage.listBuckets();

      if (error) {
        this.results.push({
          test: 'List Buckets',
          success: false,
          details: { error: error.message },
          recommendation: 'Unable to list buckets - this is normal for security reasons',
        });
      }

      // Check if we can access the profiles bucket
      const { data: files, error: listError } = await supabase.storage
        .from('profiles')
        .list('', { limit: 1 });

      if (!listError) {
        this.results.push({
          test: 'Access Profiles Bucket',
          success: true,
          details: { canList: true },
        });
        console.log('✅ Can access profiles bucket');
        return { exists: true, isPublic: true };
      } else {
        this.results.push({
          test: 'Access Profiles Bucket',
          success: false,
          details: { error: listError.message },
          recommendation: 'Check if "profiles" bucket exists in Supabase dashboard',
        });
        console.log('❌ Cannot access profiles bucket:', listError.message);
        return { exists: false, isPublic: false };
      }
    } catch (error) {
      this.results.push({
        test: 'Bucket Configuration',
        success: false,
        details: { error: error instanceof Error ? error.message : 'Unknown error' },
      });
      return { exists: false, isPublic: false };
    }
  }

  /**
   * Test different upload path patterns
   */
  private async testUploadPaths(): Promise<string | undefined> {
    console.log('\n🚀 Testing upload paths...');

    if (!this.userId) {
      console.log('⚠️ No user ID available for upload tests');
      return undefined;
    }

    const testBlob = new Blob(['test'], { type: 'text/plain' });
    const timestamp = Date.now();

    const pathPatterns = [
      {
        name: 'User ID only',
        path: `${this.userId}/test_${timestamp}.txt`,
      },
      {
        name: 'Profile photos prefix',
        path: `profile-photos/${this.userId}/test_${timestamp}.txt`,
      },
      {
        name: 'Public folder',
        path: `public/${this.userId}/test_${timestamp}.txt`,
      },
      {
        name: 'Direct file',
        path: `test_${timestamp}.txt`,
      },
      {
        name: 'Nested user folder',
        path: `users/${this.userId}/test_${timestamp}.txt`,
      },
    ];

    for (const pattern of pathPatterns) {
      console.log(`\n🧪 Testing: ${pattern.name}`);
      console.log(`   Path: ${pattern.path}`);

      try {
        const { data, error } = await supabase.storage
          .from('profiles')
          .upload(pattern.path, testBlob, {
            contentType: 'text/plain',
            upsert: true,
          });

        if (!error) {
          console.log(`   ✅ SUCCESS! This path pattern works`);

          // Try to delete the test file
          await supabase.storage.from('profiles').remove([pattern.path]);

          this.results.push({
            test: `Upload Test: ${pattern.name}`,
            success: true,
            details: { path: pattern.path, data },
          });

          return pattern.path; // Return the working pattern
        } else {
          console.log(`   ❌ Failed: ${error.message}`);
          this.results.push({
            test: `Upload Test: ${pattern.name}`,
            success: false,
            details: { path: pattern.path, error: error.message },
          });
        }
      } catch (error) {
        console.log(`   ❌ Exception: ${error}`);
        this.results.push({
          test: `Upload Test: ${pattern.name}`,
          success: false,
          details: {
            path: pattern.path,
            error: error instanceof Error ? error.message : 'Unknown error'
          },
        });
      }
    }

    return undefined;
  }

  /**
   * Test RLS policies
   */
  private async testRLSPolicies(): Promise<void> {
    console.log('\n🔒 Testing RLS policies...');

    // Check if we get specific RLS errors
    const rlsTests = this.results.filter(r =>
      r.details?.error?.includes('row-level security policy')
    );

    if (rlsTests.length > 0) {
      this.results.push({
        test: 'RLS Policy Check',
        success: false,
        details: {
          rlsErrorCount: rlsTests.length,
          message: 'RLS policies are blocking uploads'
        },
        recommendation: 'Update RLS policies in Supabase dashboard using the provided SQL queries',
      });
      console.log('❌ RLS policies are blocking uploads');
    } else if (this.results.some(r => r.test.includes('Upload Test') && r.success)) {
      this.results.push({
        test: 'RLS Policy Check',
        success: true,
        details: { message: 'At least one upload path works with current RLS policies' },
      });
      console.log('✅ Found working upload path with current RLS policies');
    }
  }

  /**
   * Generate recommendations based on test results
   */
  private generateRecommendations(): string[] {
    const recommendations: string[] = [];

    // Authentication issues
    if (!this.isAuthenticated) {
      recommendations.push('1. Ensure user is logged in before attempting uploads');
    }

    // RLS issues
    const hasRLSErrors = this.results.some(r =>
      r.details?.error?.includes('row-level security policy')
    );
    if (hasRLSErrors) {
      recommendations.push('2. Update RLS policies using the SQL queries in checkStoragePolicies.sql');
      recommendations.push('3. Make sure the policies allow authenticated users to upload to their own folders');
    }

    // No working paths
    const hasWorkingPath = this.results.some(r =>
      r.test.includes('Upload Test') && r.success
    );
    if (!hasWorkingPath && this.isAuthenticated) {
      recommendations.push('4. Check if the "profiles" bucket exists and is configured correctly');
      recommendations.push('5. Verify bucket has public access enabled for viewing');
      recommendations.push('6. Consider temporarily disabling RLS to test if that\'s the issue');
    }

    // Success case
    if (hasWorkingPath) {
      const workingTest = this.results.find(r =>
        r.test.includes('Upload Test') && r.success
      );
      if (workingTest) {
        recommendations.push(`✅ Use this path pattern: ${workingTest.details.path}`);
      }
    }

    return recommendations;
  }

  /**
   * Log a summary of the diagnostic results
   */
  private logSummary(report: StorageDiagnosticReport): void {
    console.log('\n========================================');
    console.log('📊 DIAGNOSTIC SUMMARY');
    console.log('========================================');
    console.log(`Timestamp: ${report.timestamp.toISOString()}`);
    console.log(`Authenticated: ${report.isAuthenticated ? '✅ Yes' : '❌ No'}`);
    console.log(`User ID: ${report.userId || 'N/A'}`);
    console.log(`Bucket Exists: ${report.bucketExists ? '✅ Yes' : '❌ No'}`);
    console.log(`Bucket Public: ${report.bucketIsPublic ? '✅ Yes' : '❌ No'}`);

    const successfulTests = report.results.filter(r => r.success).length;
    const totalTests = report.results.length;
    console.log(`Tests Passed: ${successfulTests}/${totalTests}`);

    if (report.workingPathPattern) {
      console.log(`\n✅ WORKING PATH PATTERN: ${report.workingPathPattern}`);
    }

    console.log('\n📋 RECOMMENDATIONS:');
    report.recommendations.forEach(rec => {
      console.log(`   ${rec}`);
    });
    console.log('========================================\n');
  }
}

/**
 * Run diagnostics and show results in an alert
 */
export async function runStorageDiagnostics(): Promise<void> {
  const diagnostics = new StorageDiagnostics();
  const report = await diagnostics.runFullDiagnostics();

  let message = `Authenticated: ${report.isAuthenticated ? 'Yes' : 'No'}\n`;
  message += `Tests Passed: ${report.results.filter(r => r.success).length}/${report.results.length}\n\n`;

  if (report.workingPathPattern) {
    message += `✅ Working Path: ${report.workingPathPattern}\n\n`;
  }

  message += 'Recommendations:\n';
  report.recommendations.forEach((rec, index) => {
    message += `${index + 1}. ${rec}\n`;
  });

  Alert.alert('Storage Diagnostic Results', message, [
    { text: 'OK', style: 'default' },
    {
      text: 'Copy Report',
      onPress: () => {
        // In a real app, you'd copy to clipboard
        console.log('Full report:', JSON.stringify(report, null, 2));
      }
    },
  ]);
}

// Export for use in React Native Debugger console
if (typeof window !== 'undefined') {
  (window as any).runStorageDiagnostics = runStorageDiagnostics;
}
