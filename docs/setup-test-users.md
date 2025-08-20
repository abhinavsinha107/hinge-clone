# Setting Up Test Users for Development

## Overview

This guide explains how to set up test users for development in the LoverSpot Hinge clone app, avoiding the need to send real SMS messages during development.

## Problem

When developing locally, you need a way to test the authentication flow without:
- Sending real SMS messages (costs money)
- Using your real phone number repeatedly
- Getting blocked by SMS rate limits

## Solutions

### Option 1: Configure Supabase Test OTPs (Recommended)

Supabase allows you to configure test phone numbers that accept predefined OTPs.

1. **In Supabase Dashboard:**
   - Go to Authentication → Providers → Phone
   - Add test phone numbers with their OTPs
   - Example: `+18761234567` → `111111`

2. **Using SQL (Alternative):**
   ```sql
   -- This needs to be run in Supabase SQL editor
   -- Note: The exact implementation depends on your Supabase version
   INSERT INTO auth.test_otp_tokens (phone, token)
   VALUES ('+18761234567', '111111')
   ON CONFLICT (phone) DO UPDATE SET token = '111111';
   ```

### Option 2: Use Supabase Auth Hooks

Create a database function to intercept OTP verification for test numbers:

```sql
-- Create a function to handle test OTPs
CREATE OR REPLACE FUNCTION auth.handle_test_otp()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if it's a test phone number
  IF NEW.phone = '+18761234567' AND NEW.token = '111111' THEN
    -- Mark as verified
    NEW.verified = true;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Option 3: Local Development Setup

For local development, you can modify the auth flow:

1. **Environment Variables:**
   ```env
   # .env.local
   EXPO_PUBLIC_TEST_PHONE=+18761234567
   EXPO_PUBLIC_TEST_OTP=111111
   EXPO_PUBLIC_BYPASS_OTP=true
   ```

2. **Modified Auth Flow:**
   ```typescript
   // In your auth logic
   if (process.env.EXPO_PUBLIC_BYPASS_OTP === 'true' && 
       phone === process.env.EXPO_PUBLIC_TEST_PHONE) {
     // Create a mock session
     // Note: This only works for local development
   }
   ```

### Option 4: Use Supabase Dashboard

During development, you can:

1. Send OTP normally through the app
2. Check Supabase Dashboard → Authentication → Logs
3. Find the OTP in the logs
4. Enter it in the app

## Current Implementation

The app currently implements a partial bypass for the test phone number `+18761234567`:

1. **Phone Screen**: Accepts the test number but still calls Supabase
2. **OTP Screen**: Accepts `111111` as the OTP for the test number

## Recommended Setup

1. **Configure Supabase** to accept test OTPs:
   - This is the cleanest solution
   - Works across all environments
   - No code changes needed

2. **Use the test credentials:**
   - Phone: `+18761234567`
   - OTP: `111111`

## Troubleshooting

### "Your code is either invalid or expired" Error

This means Supabase doesn't recognize the test OTP. Solutions:

1. **Check if OTP session exists:**
   ```sql
   -- In Supabase SQL editor
   SELECT * FROM auth.flow_state 
   WHERE auth_code_issued_at > NOW() - INTERVAL '10 minutes';
   ```

2. **Verify test configuration:**
   - Ensure test phone numbers are properly configured
   - Check Supabase authentication settings

3. **Use real OTP flow:**
   - Send actual OTP
   - Check Supabase logs for the code

### Session Issues

If you're getting session-related errors:

```typescript
// Clear existing session
await supabase.auth.signOut();

// Start fresh
await supabase.auth.signInWithOtp({ phone: '+18761234567' });
```

## Best Practices

1. **Don't hardcode test credentials** in production code
2. **Use environment variables** for test phone numbers
3. **Document test accounts** for your team
4. **Rotate test numbers** periodically to avoid issues
5. **Set up proper test OTPs** in Supabase for CI/CD

## Alternative: Email Authentication for Development

Consider using email authentication for development:

```typescript
// Easier for development
await supabase.auth.signInWithOtp({
  email: 'test@example.com',
  options: {
    emailRedirectTo: 'http://localhost:3000/auth/callback',
  },
});
```

## Security Notes

- Never bypass authentication in production
- Test credentials should only work in development environments
- Regularly audit your authentication configuration
- Use different test numbers for different environments

## Quick Start

1. Add this to your Supabase dashboard or run the SQL migration
2. Use phone: `+18761234567`
3. Use OTP: `111111`
4. If it doesn't work, check Supabase logs for the actual OTP

## Related Files

- `/src/app/(auth)/phone.tsx` - Phone input screen
- `/src/app/(auth)/otp.tsx` - OTP verification screen
- `/src/api/auth/index.tsx` - Authentication API hooks