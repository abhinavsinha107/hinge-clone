import { supabase } from '@/lib/supabase';

export async function testStorageUpload() {
  console.log('=== Starting Storage Upload Test ===');

  try {
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error('Auth Error:', authError);
      return { success: false, error: 'Not authenticated' };
    }

    const userId = user.id;
    console.log('Testing with user ID:', userId);

    // Create a simple test file
    const testContent = 'This is a test file for storage upload';
    const testBlob = new Blob([testContent], { type: 'text/plain' });
    const timestamp = Date.now();

    // Test different path patterns
    const pathsToTest = [
      {
        name: 'Simple user path',
        path: `${userId}/test_${timestamp}.txt`
      },
      {
        name: 'Profile photos path',
        path: `profile-photos/${userId}/test_${timestamp}.txt`
      },
      {
        name: 'Nested profile path',
        path: `${userId}/profile-photos/test_${timestamp}.txt`
      },
      {
        name: 'Direct filename',
        path: `test_${timestamp}.txt`
      }
    ];

    const results = [];

    for (const testPath of pathsToTest) {
      console.log(`\nTesting: ${testPath.name}`);
      console.log(`Path: ${testPath.path}`);

      try {
        // Try to upload
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('profiles')
          .upload(testPath.path, testBlob, {
            contentType: 'text/plain',
            upsert: true
          });

        if (uploadError) {
          console.error(`❌ Upload failed:`, uploadError.message);
          results.push({
            path: testPath.path,
            success: false,
            error: uploadError.message
          });
        } else {
          console.log(`✅ Upload successful!`);

          // Try to get public URL
          const { data: { publicUrl } } = supabase.storage
            .from('profiles')
            .getPublicUrl(testPath.path);

          console.log(`Public URL: ${publicUrl}`);

          // Try to delete the test file
          const { error: deleteError } = await supabase.storage
            .from('profiles')
            .remove([testPath.path]);

          if (deleteError) {
            console.warn('Could not delete test file:', deleteError.message);
          } else {
            console.log('Test file deleted successfully');
          }

          results.push({
            path: testPath.path,
            success: true,
            publicUrl,
            deleted: !deleteError
          });
        }
      } catch (error) {
        console.error(`❌ Unexpected error:`, error);
        results.push({
          path: testPath.path,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    // Summary
    console.log('\n=== Test Summary ===');
    const successfulPaths = results.filter(r => r.success);
    console.log(`Successful uploads: ${successfulPaths.length}/${results.length}`);

    if (successfulPaths.length > 0) {
      console.log('\nWorking paths:');
      successfulPaths.forEach(r => {
        console.log(`✅ ${r.path}`);
      });
    }

    const failedPaths = results.filter(r => !r.success);
    if (failedPaths.length > 0) {
      console.log('\nFailed paths:');
      failedPaths.forEach(r => {
        console.log(`❌ ${r.path}: ${r.error}`);
      });
    }

    return {
      success: successfulPaths.length > 0,
      results,
      recommendedPath: successfulPaths.length > 0 ? successfulPaths[0].path : null
    };

  } catch (error) {
    console.error('Test failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// Helper function to run the test from console
if (typeof window !== 'undefined') {
  (window as any).testStorageUpload = testStorageUpload;
}
