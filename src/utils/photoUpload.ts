import { supabase } from "@/lib/supabase";
import { logError, logDatabaseSave } from "@/utils/onboardingLogger";

interface PhotoUploadResult {
  success: boolean;
  url?: string;
  error?: string;
  isLocalFile?: boolean;
}

interface PhotoSaveResult {
  savedCount: number;
  totalCount: number;
  errors: string[];
  savedUrls: string[];
}

/**
 * Upload a single photo to Supabase storage
 */
async function uploadPhotoToStorage(
  localPhotoUri: string,
  userId: string,
  index: number,
): Promise<PhotoUploadResult> {
  try {
    // Skip if already a remote URL
    if (localPhotoUri.startsWith("http")) {
      return {
        success: true,
        url: localPhotoUri,
        isLocalFile: false,
      };
    }

    // Convert local file to blob
    const response = await fetch(localPhotoUri);
    if (!response.ok) {
      throw new Error(`Failed to fetch local file: ${response.status}`);
    }

    const blob = await response.blob();

    // Generate unique filename
    const fileExt = localPhotoUri.split(".").pop()?.toLowerCase() || "jpg";
    const timestamp = Date.now();
    const fileName = `${userId}_${timestamp}_${index}.${fileExt}`;

    // Try multiple path patterns to find one that works with RLS
    const pathPatterns = [
      `${userId}/${fileName}`, // Simple user folder
      `profile-photos/${userId}/${fileName}`, // With profile-photos prefix
      `public/${userId}/${fileName}`, // Public folder
      `profiles/${userId}/${fileName}`, // Profiles folder
      fileName, // Direct file in bucket root
    ];

    let filePath = pathPatterns[0]; // Default to first pattern

    console.log(`Uploading photo ${index} to path: ${filePath}`);

    // Check auth status before upload
    const {
      data: { user },
    } = await supabase.auth.getUser();
    console.log("Auth status before upload:", {
      authenticated: !!user,
      userId: user?.id,
      pathUserId: userId,
      match: user?.id === userId,
    });

    // Upload to Supabase storage
    console.log("Attempting storage upload with multiple path patterns...");

    let uploadData = null;
    let uploadError = null;
    let successfulPath = null;

    // Try each path pattern until one works
    for (const pathPattern of pathPatterns) {
      console.log(`Trying path: ${pathPattern}`);

      const { data, error } = await supabase.storage
        .from("profiles")
        .upload(pathPattern, blob, {
          contentType: `image/${fileExt}`,
          upsert: true,
        });

      if (!error) {
        uploadData = data;
        successfulPath = pathPattern;
        filePath = pathPattern;
        console.log(`✅ Upload successful with path: ${pathPattern}`);
        break;
      } else {
        console.log(`❌ Failed with path ${pathPattern}: ${error.message}`);
        uploadError = error;
      }
    }

    if (uploadError) {
      console.error(`Storage upload error for photo ${index}:`, {
        error: uploadError,
        message: uploadError.message,
        statusCode: (uploadError as any).statusCode,
        details: (uploadError as any).details,
        triedPaths: pathPatterns,
      });

      // Check if it's an RLS error
      if (uploadError.message?.includes("row-level security policy")) {
        console.error("RLS Policy Error - All paths failed:", {
          bucket: "profiles",
          triedPaths: pathPatterns,
          userId,
          authUser: user?.id,
        });

        // Try to provide more helpful error message
        const errorMessage = __DEV__
          ? `Storage RLS policy blocking uploads. Tried paths: ${pathPatterns.join(", ")}`
          : "Photo upload is temporarily unavailable. Please try again later.";

        return {
          success: false,
          error: errorMessage,
          isLocalFile: true,
        };
      }

      return {
        success: false,
        error: uploadError.message,
        isLocalFile: true,
      };
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from("profiles").getPublicUrl(filePath);

    console.log(`Photo ${index} uploaded successfully:`, {
      publicUrl,
      uploadData,
      path: filePath,
      successfulPattern: successfulPath,
    });

    // Store successful path pattern for future use
    if (__DEV__ && successfulPath) {
      console.log(
        `💡 TIP: Path pattern "${successfulPath}" works with your current RLS policies`,
      );
    }

    return {
      success: true,
      url: publicUrl,
      isLocalFile: true,
    };
  } catch (error) {
    console.error(`Error processing photo ${index}:`, error);
    logError("photo_processing", error, { index, uri: localPhotoUri });

    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      isLocalFile: true,
    };
  }
}

/**
 * Save photos for a user profile
 * Handles both local file uploads and remote URLs
 */
export async function saveProfilePhotos(
  photos: string[],
  userId: string,
): Promise<PhotoSaveResult> {
  const result: PhotoSaveResult = {
    savedCount: 0,
    totalCount: photos.length,
    errors: [],
    savedUrls: [],
  };

  if (!photos || photos.length === 0) {
    return result;
  }

  console.log(`Saving ${photos.length} photos for user ${userId}`);

  // Verify auth before starting
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    console.error("Auth verification failed:", authError);
    result.errors.push("Not authenticated");
    return result;
  }

  console.log("Starting photo save with auth:", {
    userId: user.id,
    requestedUserId: userId,
    match: user.id === userId,
  });

  try {
    // First, delete existing photos
    const { error: deleteError } = await supabase
      .from("profile_photos")
      .delete()
      .eq("profile_id", userId);

    if (deleteError) {
      console.warn("Failed to delete existing photos:", deleteError);
      // Continue anyway - we'll try to insert new photos
    }

    // Try to upload each photo
    const uploadPromises = photos.map((photo, index) =>
      uploadPhotoToStorage(photo, userId, index),
    );

    const uploadResults = await Promise.all(uploadPromises);

    // Collect successful uploads
    const successfulUploads = uploadResults
      .map((result, index) => ({
        result,
        index,
      }))
      .filter(({ result }) => result.success && result.url);

    // If no successful uploads, try fallback approach
    if (successfulUploads.length === 0) {
      console.warn("No photos uploaded successfully. Attempting fallback...");

      // For development/testing: save local URIs directly
      // This won't work in production but helps during development
      if (__DEV__) {
        const fallbackInserts = photos.map((photo, index) => ({
          profile_id: userId,
          photo_url: photo,
          photo_order: index + 1,
          is_active: true,
        }));

        const { error: fallbackError } = await supabase
          .from("profile_photos")
          .insert(fallbackInserts);

        if (!fallbackError) {
          console.log("Fallback: Saved local photo URIs directly (dev only)");
          result.savedCount = photos.length;
          result.savedUrls = photos;
          return result;
        }
      }

      result.errors.push("Failed to upload any photos");
      return result;
    }

    // Insert successfully uploaded photos into database
    const photoInserts = successfulUploads.map(({ result, index }) => ({
      profile_id: userId,
      photo_url: result.url!,
      photo_order: index + 1,
      is_active: true,
    }));

    const { data: insertData, error: insertError } = await supabase
      .from("profile_photos")
      .insert(photoInserts);

    if (insertError) {
      console.error("Failed to save photo records:", insertError);
      logError("photo_save", insertError, {
        photoCount: photoInserts.length,
        userId,
      });
      result.errors.push(`Database error: ${insertError.message}`);

      // Even though DB insert failed, we uploaded the files
      // Return the URLs so the app can still display them
      result.savedUrls = successfulUploads.map(({ result }) => result.url!);
    } else {
      console.log("Photos saved successfully:", insertData);
      result.savedCount = successfulUploads.length;
      result.savedUrls = successfulUploads.map(({ result }) => result.url!);

      logDatabaseSave("profile_photos", insertData, true);
    }

    // Log any upload errors
    uploadResults.forEach((uploadResult, index) => {
      if (!uploadResult.success && uploadResult.error) {
        result.errors.push(`Photo ${index + 1}: ${uploadResult.error}`);
      }
    });

    console.log(
      `Photo save complete: ${result.savedCount}/${result.totalCount} saved successfully`,
    );

    return result;
  } catch (error) {
    console.error("Unexpected error in saveProfilePhotos:", error);
    logError("photo_save_unexpected", error, {
      userId,
      photoCount: photos.length,
    });

    result.errors.push(
      error instanceof Error ? error.message : "Unexpected error occurred",
    );

    return result;
  }
}

/**
 * Delete all photos for a user
 */
export async function deleteAllProfilePhotos(userId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("profile_photos")
      .delete()
      .eq("profile_id", userId);

    if (error) {
      console.error("Failed to delete profile photos:", error);
      return false;
    }

    console.log("Successfully deleted all profile photos");
    return true;
  } catch (error) {
    console.error("Error deleting profile photos:", error);
    return false;
  }
}

/**
 * Get photo URLs for a user
 */
export async function getProfilePhotos(userId: string): Promise<string[]> {
  try {
    const { data, error } = await supabase
      .from("profile_photos")
      .select("photo_url, photo_order")
      .eq("profile_id", userId)
      .eq("is_active", true)
      .order("photo_order");

    if (error) {
      console.error("Failed to fetch profile photos:", error);
      return [];
    }

    return data?.map((photo) => photo.photo_url) || [];
  } catch (error) {
    console.error("Error fetching profile photos:", error);
    return [];
  }
}
