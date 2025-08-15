# Internationalization (i18n) Implementation

This application supports multiple languages with full RTL (Right-to-Left) support for Arabic.

## Supported Languages

- **English** (en) - Default language
- **French** (fr) - Français
- **Arabic** (ar) - العربية (with RTL support)

## Architecture

### Core Files

- `i18n.ts` - Main configuration and initialization
- `locales/en.json` - English translations
- `locales/fr.json` - French translations
- `locales/ar.json` - Arabic translations

### Key Components

- `hooks/useI18n.ts` - Custom hook for using translations
- `components/rtl-view.tsx` - RTL-aware view components
- `app/(app)/settings/language.tsx` - Language selection screen

## Usage

### Basic Translation

```tsx
import { useI18n } from '@/hooks/useI18n';

function MyComponent() {
  const { t } = useI18n();
  
  return (
    <Text>{t('common.welcome')}</Text>
  );
}
```

### Translation with Variables

```tsx
const { t } = useI18n();

// In translation file: "welcome": "Welcome, {{name}}!"
<Text>{t('user.welcome', { name: 'John' })}</Text>
```

### Plural Forms

```tsx
// In translation file: "items": "{{count}} item", "items_plural": "{{count}} items"
<Text>{t('shop.items', { count: itemCount })}</Text>
```

### Date and Number Formatting

```tsx
const { formatDate, formatNumber } = useI18n();

// Format date based on current locale
const formattedDate = formatDate(new Date(), 'long');

// Format number based on current locale
const formattedPrice = formatNumber(1234.56, { style: 'currency', currency: 'USD' });
```

## RTL Support

### Using RTL-Aware Components

```tsx
import { RTLView, RTLRow } from '@/components/rtl-view';

// Automatically reverses flex direction in RTL languages
<RTLRow className="justify-between">
  <Text>Start</Text>
  <Text>End</Text>
</RTLRow>
```

### Manual RTL Handling

```tsx
const { isRTL, textAlign, flexDirection } = useI18n();

<View style={{ 
  flexDirection: isRTL ? 'row-reverse' : 'row',
  textAlign: textAlign 
}}>
  {/* Content */}
</View>
```

## Language Switching

### Programmatic Language Change

```tsx
const { changeLanguage } = useI18n();

// Change to French
await changeLanguage('fr');

// Change to Arabic (will trigger app restart for RTL)
await changeLanguage('ar');
```

### Get Available Languages

```tsx
const { getLanguages, currentLanguage } = useI18n();

const languages = getLanguages();
// Returns: [{ label: 'English', value: 'en', rtl: false }, ...]
```

## Adding New Translations

### 1. Add Translation Keys

Add new keys to all language files:

```json
// locales/en.json
{
  "newFeature": {
    "title": "New Feature",
    "description": "This is a new feature"
  }
}

// locales/fr.json
{
  "newFeature": {
    "title": "Nouvelle Fonctionnalité",
    "description": "Ceci est une nouvelle fonctionnalité"
  }
}

// locales/ar.json
{
  "newFeature": {
    "title": "ميزة جديدة",
    "description": "هذه ميزة جديدة"
  }
}
```

### 2. Use in Component

```tsx
const { t } = useI18n();

<Text>{t('newFeature.title')}</Text>
<Text>{t('newFeature.description')}</Text>
```

## Adding a New Language

### 1. Create Translation File

Create a new file in `locales/` directory:

```json
// locales/es.json
{
  "common": {
    "continue": "Continuar",
    // ... all other translations
  }
}
```

### 2. Update Configuration

Update `i18n.ts`:

```typescript
// Import the new translation
import es from './locales/es.json';

// Add to LANGUAGES constant
export const LANGUAGES = {
  en: { label: 'English', value: 'en', rtl: false },
  fr: { label: 'Français', value: 'fr', rtl: false },
  ar: { label: 'العربية', value: 'ar', rtl: true },
  es: { label: 'Español', value: 'es', rtl: false }, // New language
} as const;

// Add to resources
resources: {
  en: { translation: en },
  fr: { translation: fr },
  ar: { translation: ar },
  es: { translation: es }, // New language
}
```

## Best Practices

### 1. Key Naming Convention

Use nested objects for organization:

```json
{
  "screen": {
    "section": {
      "element": "Text content"
    }
  }
}
```

Example:
- `auth.signIn.title`
- `profile.fields.firstName`
- `errors.network`

### 2. Avoid Hardcoded Text

❌ **Don't:**
```tsx
<Text>Welcome to our app!</Text>
```

✅ **Do:**
```tsx
<Text>{t('common.welcome')}</Text>
```

### 3. Handle Missing Translations

Always provide fallback text:

```tsx
<Text>{t('some.key', 'Fallback text')}</Text>
```

### 4. Context-Aware Translations

Use specific keys for different contexts:

```json
{
  "delete": {
    "button": "Delete",
    "confirmTitle": "Delete Item?",
    "confirmMessage": "This action cannot be undone."
  }
}
```

### 5. RTL Considerations

- Use `RTLView` components instead of regular `View` when direction matters
- Test all layouts in Arabic to ensure proper RTL rendering
- Use logical properties (start/end) instead of physical (left/right)

## Testing

### 1. Test All Languages

```bash
# Change device language in simulator/emulator
# iOS: Settings > General > Language & Region
# Android: Settings > System > Languages
```

### 2. Test RTL Layout

```bash
# Force RTL in development
# iOS: Edit Scheme > Run > Arguments > Add: -AppleLanguages "(ar)"
# Android: Developer Options > Force RTL layout direction
```

### 3. Check for Missing Translations

Enable debug mode in `i18n.ts`:

```typescript
debug: true, // Will log missing translation keys
```

## Common Issues

### 1. RTL Layout Not Applied

**Solution:** The app needs to restart for RTL changes. This is handled automatically when switching to/from Arabic.

### 2. Translation Not Updating

**Solution:** Ensure you're using the hook correctly and that the key exists in all language files.

### 3. Date/Number Format Issues

**Solution:** Use the provided `formatDate` and `formatNumber` functions instead of native JavaScript methods.

## Performance Considerations

1. **Lazy Loading:** Translations are loaded on app start. Large translation files may impact initial load time.

2. **Memoization:** The `useI18n` hook is optimized and memoizes formatters.

3. **Storage:** Language preference is stored in AsyncStorage for persistence.

## Accessibility

The i18n system works seamlessly with screen readers:

- Text direction is automatically announced
- Language changes are properly communicated
- All translated text maintains accessibility labels

## Resources

- [i18next Documentation](https://www.i18next.com/)
- [React i18next](https://react.i18next.com/)
- [Expo Localization](https://docs.expo.dev/versions/latest/sdk/localization/)
- [RTL Support in React Native](https://reactnative.dev/blog/2016/08/19/right-to-left-support-for-react-native-apps)