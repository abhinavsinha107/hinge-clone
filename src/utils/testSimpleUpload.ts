import { supabase } from '@/lib/supabase';
import * as Crypto from 'expo-crypto';

export async function testSimpleUpload() {
  console.log('=== Testing Simple Upload Path ===');

  try {
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error('Not authenticated:', authError);
      return { success: false, error: 'Not authenticated' };
    }

    const userId = user.id;
    console.log('Testing with user ID:', userId);

    // Create a simple test blob
    const testContent = 'Test photo upload';
    const testBlob = new Blob([testContent], { type: 'text/plain' });
    const randomId = Crypto.randomUUID();

    // Test the exact path pattern used in profile
    const testPath = `${userId}/photos/${randomId}.txt`;
    console.log('Testing path:', testPath);

    // Try to upload
    const { data, error } = await supabase.storage
      .from('profiles')
      .upload(testPath, testBlob, {
        contentType: 'text/plain',
        upsert: true
      });

    if (error) {
      console.error('❌ Upload failed:', error.message);
      console.error('Error details:', error);
      return {
        success: false,
        error: error.message,
        path: testPath
      };
    }

    console.log('✅ Upload successful!');
    console.log('Upload data:', data);

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('profiles')
      .getPublicUrl(testPath);

    console.log('Public URL:', publicUrl);

    // Try to delete the test file
    const { error: deleteError } = await supabase.storage
      .from('profiles')
      .remove([testPath]);

    if (deleteError) {
      console.warn('Could not delete test file:', deleteError.message);
    } else {
      console.log('Test file deleted successfully');
    }

    return {
      success: true,
      path: testPath,
      publicUrl,
      message: `Path pattern "${userId}/photos/{filename}" works!`
    };

  } catch (error) {
    console.error('Test failed with exception:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// Export for console testing
if (typeof window !== 'undefined') {
  (window as any).testSimpleUpload = testSimpleUpload;
}
