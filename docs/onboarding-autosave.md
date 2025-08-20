# Onboarding Auto-Save Documentation

## Overview

The onboarding auto-save feature ensures users never lose their progress when filling out the multi-step onboarding flow. Progress is saved both locally (for offline access) and to the database (for cross-device sync).

## Problem Solved

Previously, users who quit the app during onboarding would lose all their progress and have to start from the beginning. This was due to:

1. **Storage key mismatch**: The app was saving to `"onboarding-storage"` but reading from `"@loverspot_onboarding"`
2. **No database persistence**: Progress was only saved locally
3. **Welcome screen reset bug**: The welcome screen would reset progress if it couldn't find saved data

## Solution

### 1. Fixed Storage Key

All onboarding data now uses the consistent key: `@loverspot_onboarding`

### 2. Database Persistence

Created a new `onboarding_progress` table that stores:
- Current step number
- Completed steps array
- All onboarding data (firstName, birthday, photos, etc.)
- Timestamps for tracking

### 3. Dual Storage Strategy

- **Local Storage**: For immediate access and offline capability
- **Database**: For persistence across sessions and devices

## Usage

### Method 1: Automatic Saving with HOC

Wrap your onboarding screen with the `withAutoSave` higher-order component:

```tsx
import { withAutoSave } from '@/components/onboarding/withAutoSave';

function BirthdayScreen() {
  const { setBirthday, nextStep } = useOnboardingStore();
  
  // Your component logic...
  
  return (
    // Your UI...
  );
}

// Wrap with auto-save
export default withAutoSave(BirthdayScreen, {
  debounceMs: 1000,        // Save after 1 second of inactivity
  showSavingIndicator: true, // Show "Saving..." indicator
  saveOnUnmount: true      // Save when user leaves screen
});
```

### Method 2: Manual Saving with Hook

Use the `useOnboardingSave` hook for manual control:

```tsx
import { useOnboardingSave } from '@/components/onboarding/withAutoSave';

function PhotosScreen() {
  const { addPhoto } = useOnboardingStore();
  const { save, isSaving, error } = useOnboardingSave();
  
  const handlePhotoUpload = async (photoUri: string) => {
    addPhoto(photoUri);
    
    // Manually trigger save
    await save();
  };
  
  return (
    // Your UI...
  );
}
```

### Method 3: Store Auto-Save (Already Implemented)

The onboarding store automatically saves on every state change with a debounce:

```tsx
function FirstNameScreen() {
  const { setFirstName } = useOnboardingStore();
  
  // This automatically triggers a save
  const handleNameChange = (name: string) => {
    setFirstName(name);
  };
  
  return (
    // Your UI...
  );
}
```

## Database Functions

### `upsert_onboarding_progress`
Saves or updates onboarding progress for the current user.

```sql
SELECT upsert_onboarding_progress(
  p_current_step := 3,
  p_completed_steps := ARRAY['welcome', 'first-name', 'birthday'],
  p_data := '{"firstName": "John", "birthday": "1990-01-01"}'::JSONB
);
```

### `get_onboarding_progress`
Retrieves the current user's onboarding progress.

```sql
SELECT * FROM get_onboarding_progress();
```

### `complete_onboarding`
Marks onboarding as complete and updates the user profile.

```sql
SELECT complete_onboarding();
```

### `clear_onboarding_progress`
Clears onboarding progress (useful for testing).

```sql
SELECT clear_onboarding_progress();
```

## Migration Instructions

1. **Run the database migration**:
   ```bash
   supabase migration up
   ```

2. **Update existing code**:
   - The storage key has been fixed automatically
   - No changes needed to existing onboarding screens
   - Optional: Add `withAutoSave` HOC for visual feedback

3. **Testing**:
   - Start onboarding
   - Fill out a few steps
   - Force quit the app
   - Reopen and verify you're at the same step

## Best Practices

1. **Use the HOC for visual feedback**: Wrap screens with `withAutoSave` when you want to show saving status to users.

2. **Manual saves for critical actions**: Use `useOnboardingSave` for important actions like photo uploads.

3. **Don't over-save**: The default debounce of 1 second is usually sufficient.

4. **Test offline behavior**: Ensure the app works offline with local storage fallback.

## Troubleshooting

### Progress not saving
1. Check if user is authenticated
2. Verify Supabase connection
3. Check browser/device storage limits

### Progress not resuming
1. Ensure consistent storage key usage
2. Check if `resetOnboarding()` is being called unexpectedly
3. Verify database RLS policies

### Sync issues
1. Database saves are asynchronous - local storage is the source of truth
2. On app launch, database data takes precedence if available
3. Check network connectivity for database sync

## Future Improvements

1. **Progress analytics**: Track where users drop off
2. **Partial step saving**: Save progress within a step (e.g., partially filled forms)
3. **Conflict resolution**: Handle cases where local and remote data differ
4. **Compression**: Compress photo data before saving
5. **Versioning**: Handle onboarding flow changes gracefully