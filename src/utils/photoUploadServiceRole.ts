import { createClient } from '@supabase/supabase-js';
import { logError, logDatabaseSave } from '@/utils/onboardingLogger';

// WARNING: This file uses the service role key which bypasses all RLS policies
// This should ONLY be used for development/testing and NEVER in production
// The service role key should NEVER be exposed to the client in a production app

// Service role client - ONLY FOR TESTING
// You need to get these values from your Supabase dashboard
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Create a separate client with service role key
const supabaseServiceRole = SUPABASE_SERVICE_ROLE_KEY
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  : null;

interface PhotoUploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

interface PhotoSaveResult {
  savedCount: number;
  totalCount: number;
  errors: string[];
  savedUrls: string[];
}

/**
 * WARNING: This function uses service role key - TESTING ONLY
 * Upload photos using service role to bypass RLS
 */
export async function saveProfilePhotosWithServiceRole(
  photos: string[],
  userId: string
): Promise<PhotoSaveResult> {
  const result: PhotoSaveResult = {
    savedCount: 0,
    totalCount: photos.length,
    errors: [],
    savedUrls: [],
  };

  if (!supabaseServiceRole) {
    console.error('Service role client not configured. Please add SUPABASE_SERVICE_ROLE_KEY to your .env file');
    result.errors.push('Service role not configured for testing');
    return result;
  }

  if (!photos || photos.length === 0) {
    return result;
  }

  console.warn('⚠️ Using SERVICE ROLE for photo upload - TESTING ONLY ⚠️');
  console.log(`Saving ${photos.length} photos for user ${userId}`);

  try {
    // First, ensure the bucket exists
    const { data: buckets } = await supabaseServiceRole.storage.listBuckets();
    const bucketExists = buckets?.some(b => b.id === 'profiles');

    if (!bucketExists) {
      console.log('Creating profiles bucket...');
      const { error: createError } = await supabaseServiceRole.storage.createBucket('profiles', {
        public: true,
        fileSizeLimit: 5242880, // 5MB
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/jpg'],
      });

      if (createError) {
        console.error('Failed to create bucket:', createError);
        result.errors.push(`Failed to create storage bucket: ${createError.message}`);
        return result;
      }
    }

    // Delete existing photos from database
    const { error: deleteError } = await supabaseServiceRole
      .from('profile_photos')
      .delete()
      .eq('profile_id', userId);

    if (deleteError) {
      console.warn('Failed to delete existing photos:', deleteError);
    }

    // Upload each photo
    const uploadedUrls: string[] = [];

    for (let i = 0; i < photos.length; i++) {
      const localPhotoUri = photos[i];

      // Skip if already a remote URL
      if (localPhotoUri.startsWith('http')) {
        uploadedUrls.push(localPhotoUri);
        continue;
      }

      try {
        // Convert local file to blob
        const response = await fetch(localPhotoUri);
        if (!response.ok) {
          throw new Error(`Failed to fetch local file: ${response.status}`);
        }

        const blob = await response.blob();

        // Generate unique filename
        const fileExt = localPhotoUri.split('.').pop()?.toLowerCase() || 'jpg';
        const timestamp = Date.now();
        const fileName = `${userId}_${timestamp}_${i}.${fileExt}`;
        const filePath = `profile-photos/${userId}/${fileName}`;

        console.log(`Uploading photo ${i} to path: ${filePath}`);

        // Upload to Supabase storage using service role
        const { data: uploadData, error: uploadError } = await supabaseServiceRole.storage
          .from('profiles')
          .upload(filePath, blob, {
            contentType: `image/${fileExt}`,
            upsert: true,
          });

        if (uploadError) {
          console.error(`Failed to upload photo ${i}:`, uploadError);
          result.errors.push(`Photo ${i + 1}: ${uploadError.message}`);
          continue;
        }

        // Get public URL
        const { data: { publicUrl } } = supabaseServiceRole.storage
          .from('profiles')
          .getPublicUrl(filePath);

        uploadedUrls.push(publicUrl);
        console.log(`Photo ${i} uploaded successfully:`, publicUrl);
      } catch (error) {
        console.error(`Error processing photo ${i}:`, error);
        result.errors.push(`Photo ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Save photo records to database
    if (uploadedUrls.length > 0) {
      const photoInserts = uploadedUrls.map((url, index) => ({
        profile_id: userId,
        photo_url: url,
        photo_order: index + 1,
        is_active: true,
      }));

      const { data: insertData, error: insertError } = await supabaseServiceRole
        .from('profile_photos')
        .insert(photoInserts);

      if (insertError) {
        console.error('Failed to save photo records:', insertError);
        result.errors.push(`Database error: ${insertError.message}`);
      } else {
        console.log('Photos saved successfully to database');
        result.savedCount = uploadedUrls.length;
        result.savedUrls = uploadedUrls;
        logDatabaseSave('profile_photos', insertData, true);
      }
    }

    console.log(`Photo save complete: ${result.savedCount}/${result.totalCount} saved successfully`);
    return result;
  } catch (error) {
    console.error('Unexpected error in saveProfilePhotosWithServiceRole:', error);
    result.errors.push(error instanceof Error ? error.message : 'Unexpected error occurred');
    return result;
  }
}

/**
 * Check if service role is configured
 */
export function isServiceRoleConfigured(): boolean {
  return !!supabaseServiceRole;
}

/**
 * Get service role configuration status
 */
export function getServiceRoleStatus(): {
  configured: boolean;
  warning: string;
} {
  return {
    configured: !!supabaseServiceRole,
    warning: supabaseServiceRole
      ? '⚠️ Service role is configured - ONLY use for testing!'
      : 'Service role not configured. Add SUPABASE_SERVICE_ROLE_KEY to .env for testing.',
  };
}
