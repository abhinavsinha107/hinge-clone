import { AuthError } from '@supabase/supabase-js';

export interface SupabaseErrorInfo {
  message: string;
  isRetryable: boolean;
  shouldRedirect: boolean;
}

/**
 * Parse Supabase errors and return user-friendly messages
 */
export function parseSupabaseError(error: any): SupabaseErrorInfo {
  console.error('Parsing Supabase error:', error);

  // Default error info
  let errorInfo: SupabaseErrorInfo = {
    message: 'An unexpected error occurred. Please try again.',
    isRetryable: true,
    shouldRedirect: false,
  };

  // Handle AuthError specifically
  if (error instanceof AuthError) {
    switch (error.message) {
      case 'Invalid login credentials':
        errorInfo = {
          message: 'Invalid phone number or verification code.',
          isRetryable: true,
          shouldRedirect: false,
        };
        break;
      case 'Email not confirmed':
        errorInfo = {
          message: 'Please verify your phone number first.',
          isRetryable: false,
          shouldRedirect: true,
        };
        break;
      case 'Too many requests':
        errorInfo = {
          message: 'Too many attempts. Please wait a few minutes before trying again.',
          isRetryable: false,
          shouldRedirect: false,
        };
        break;
      default:
        errorInfo.message = `Authentication error: ${error.message}`;
    }
    return errorInfo;
  }

  // Handle HTTP status codes
  if (error?.status) {
    switch (error.status) {
      case 400:
        errorInfo = {
          message: 'Invalid request. Please check your input and try again.',
          isRetryable: true,
          shouldRedirect: false,
        };
        break;
      case 401:
        errorInfo = {
          message: 'Your session has expired. Please sign in again.',
          isRetryable: false,
          shouldRedirect: true,
        };
        break;
      case 403:
        errorInfo = {
          message: 'Access denied. You don\'t have permission to perform this action.',
          isRetryable: false,
          shouldRedirect: false,
        };
        break;
      case 404:
        errorInfo = {
          message: 'The requested resource was not found.',
          isRetryable: false,
          shouldRedirect: false,
        };
        break;
      case 429:
        errorInfo = {
          message: 'Too many requests. Please wait a moment and try again.',
          isRetryable: false,
          shouldRedirect: false,
        };
        break;
      case 500:
      case 502:
      case 503:
      case 504:
        errorInfo = {
          message: 'Server error. Please try again in a few moments.',
          isRetryable: true,
          shouldRedirect: false,
        };
        break;
    }
    return errorInfo;
  }

  // Handle specific error codes
  if (error?.code) {
    switch (error.code) {
      case 'sms_send_failed':
        errorInfo = {
          message: 'Failed to send SMS. Please check your phone number and try again.',
          isRetryable: true,
          shouldRedirect: false,
        };
        break;
      case 'over_sms_send_rate_limit':
        errorInfo = {
          message: 'Too many SMS attempts. Please wait before requesting another code.',
          isRetryable: false,
          shouldRedirect: false,
        };
        break;
      case 'otp_expired':
        errorInfo = {
          message: 'Your verification code has expired. Please request a new one.',
          isRetryable: true,
          shouldRedirect: false,
        };
        break;
      case 'invalid_otp':
        errorInfo = {
          message: 'Invalid verification code. Please check and try again.',
          isRetryable: true,
          shouldRedirect: false,
        };
        break;
      case 'PGRST116':
        errorInfo = {
          message: 'Database function not found. Please contact support.',
          isRetryable: false,
          shouldRedirect: false,
        };
        break;
    }
    return errorInfo;
  }

  // Handle network errors
  if (error?.name === 'TypeError' && error?.message?.includes('fetch')) {
    errorInfo = {
      message: 'Network connection failed. Please check your internet connection and try again.',
      isRetryable: true,
      shouldRedirect: false,
    };
    return errorInfo;
  }

  if (error?.message?.includes('timeout')) {
    errorInfo = {
      message: 'Connection timeout. Please try again.',
      isRetryable: true,
      shouldRedirect: false,
    };
    return errorInfo;
  }

  // Handle generic error messages
  if (error?.message) {
    // Check for common patterns
    if (error.message.includes('JWT')) {
      errorInfo = {
        message: 'Your session has expired. Please sign in again.',
        isRetryable: false,
        shouldRedirect: true,
      };
    } else if (error.message.includes('permission')) {
      errorInfo = {
        message: 'You don\'t have permission to perform this action.',
        isRetryable: false,
        shouldRedirect: false,
      };
    } else if (error.message.includes('not found')) {
      errorInfo = {
        message: 'The requested item was not found.',
        isRetryable: false,
        shouldRedirect: false,
      };
    } else {
      errorInfo.message = error.message;
    }
  }

  return errorInfo;
}

/**
 * Log error details for debugging
 */
export function logSupabaseError(context: string, error: any) {
  console.group(`🔴 Supabase Error in ${context}`);
  console.error('Error object:', error);
  console.error('Error message:', error?.message);
  console.error('Error code:', error?.code);
  console.error('Error status:', error?.status);
  console.error('Error details:', error?.details);
  console.groupEnd();
}
