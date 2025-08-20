# Onboarding Fixes - January 2025

## Issues Identified and Resolved

### 1. NaN Values in Profile Updates

**Problem**: The application was trying to save `NaN` values for `looking_for_id` and `sexuality_id` because it was using `parseInt()` on string values like "long-term" and "straight".

**Solution**: Created mapping objects to convert string values to their corresponding database IDs:

```typescript
const LOOKING_FOR_MAP: Record<string, number> = {
  "long-term": 1,
  "long-term-open": 2,
  "short-term": 3,
  "short-term-open": 4,
  "figuring-out": 5,
};

const SEXUALITY_MAP: Record<string, number> = {
  straight: 1,
  gay: 2,
  lesbian: 3,
  bisexual: 4,
  // ... etc
};
```

### 2. Photo Upload Foreign Key Constraint Error

**Problem**: Photos were failing to save with error: "insert or update on table profile_photos violates foreign key constraint profile_photos_profile_id_fkey"

**Solution**: 
- Changed from `update` to `upsert` for profile creation to ensure the profile exists before saving related data
- Added photo upload to Supabase storage instead of saving local file paths
- Implemented proper error handling for each photo upload

### 3. Onboarding Progress Not Restoring After App Restart

**Problem**: When the app restarts, users had to start onboarding from the beginning even though progress was saved.

**Potential Causes Identified**:
- Row Level Security (RLS) might be blocking the `get_onboarding_progress` function
- Auth context not properly passed to RPC functions
- Multiple components trying to handle navigation causing conflicts

**Solutions Implemented**:
- Fixed auth layout logic to check `completedSteps` instead of just `currentStep`
- Added automatic navigation to saved step in OnboardingProvider
- Removed duplicate progress checking from welcome screen
- Enhanced logging to track auth status and RPC calls

### 4. Data Validation Improvements

**Problem**: Invalid data types were being saved to the database causing errors.

**Solution**: Added validation for all numeric fields:
```typescript
if (data.lifestyle?.drinking) {
  const drinkingId = parseInt(data.lifestyle.drinking);
  if (!isNaN(drinkingId)) {
    profileUpdates.alcohol_id = drinkingId;
  } else {
    console.warn(`Invalid drinking value: ${data.lifestyle.drinking}`);
  }
}
```

### 5. Comprehensive Logging System

**Implementation**: Created a dedicated onboarding logger to track:
- 🚀 Navigation between steps
- 📝 Data updates and form submissions
- 💾 Save operations (local & database)
- 📥 Load operations
- 🌐 RPC calls and responses
- 🔐 Authentication status
- 🔄 State changes
- ❌ Errors and warnings

**Features**:
- Real-time console logging with color-coded icons
- Export logs to AsyncStorage
- Summary generation
- Debug panel integration

### 6. Debug Tools

**Created**:
1. `OnboardingDebugPanel` - Visual debug interface with:
   - Run diagnostics
   - Check sync status
   - Export/view logs
   - Force restore from database
   - Reset onboarding data

2. `debugOnboarding.ts` - Diagnostic utilities for:
   - Auth status verification
   - Local/database sync checking
   - RPC function testing
   - RLS status checking

3. SQL debug scripts for database-side investigation

## Key Code Changes

### OnboardingProvider (`src/store/onboarding.tsx`)

1. Added ID mapping constants for string-to-number conversions
2. Implemented photo upload to Supabase storage
3. Enhanced error logging and state tracking
4. Changed profile update to upsert to ensure existence
5. Added navigation logic to restore saved progress

### Auth Layout (`src/app/(auth)/_layout.tsx`)

1. Fixed progress detection logic
2. Added debug panel for development
3. Improved onboarding completion detection

### Onboarding Screens

1. Added logging to track user actions
2. Removed duplicate navigation logic from welcome screen

## Testing Recommendations

1. Test app restart at various onboarding stages
2. Verify photo uploads work correctly
3. Check that all form values save with correct data types
4. Monitor logs for any NaN or undefined values
5. Use debug panel to verify local/database sync

## Future Improvements

1. Add retry logic for failed photo uploads
2. Implement offline support with sync when online
3. Add progress animation between steps
4. Create unit tests for ID mappings
5. Add user feedback for save operations