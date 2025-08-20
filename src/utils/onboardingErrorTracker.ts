import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';

interface OnboardingError {
  id: string;
  timestamp: Date;
  step: string;
  field?: string;
  errorType: 'validation' | 'network' | 'storage' | 'database' | 'unknown';
  message: string;
  details?: any;
  userId?: string;
  resolved: boolean;
}

interface ErrorSummary {
  totalErrors: number;
  errorsByType: Record<string, number>;
  errorsByStep: Record<string, number>;
  errorsByField: Record<string, number>;
  mostRecentErrors: OnboardingError[];
}

const ERROR_STORAGE_KEY = '@onboarding_errors';
const MAX_STORED_ERRORS = 50;

class OnboardingErrorTracker {
  private errors: OnboardingError[] = [];
  private isInitialized = false;

  async initialize() {
    if (this.isInitialized) return;

    try {
      const storedErrors = await AsyncStorage.getItem(ERROR_STORAGE_KEY);
      if (storedErrors) {
        this.errors = JSON.parse(storedErrors).map((e: any) => ({
          ...e,
          timestamp: new Date(e.timestamp),
        }));
      }
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize error tracker:', error);
    }
  }

  async trackError(
    step: string,
    error: Error | any,
    field?: string,
    additionalDetails?: any
  ): Promise<void> {
    await this.initialize();

    const errorType = this.categorizeError(error);
    const errorEntry: OnboardingError = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      step,
      field,
      errorType,
      message: error?.message || String(error),
      details: {
        ...additionalDetails,
        stack: error?.stack,
        code: error?.code,
        statusCode: error?.statusCode,
      },
      userId: await this.getCurrentUserId(),
      resolved: false,
    };

    this.errors.unshift(errorEntry);

    // Keep only the most recent errors
    if (this.errors.length > MAX_STORED_ERRORS) {
      this.errors = this.errors.slice(0, MAX_STORED_ERRORS);
    }

    await this.persistErrors();

    // Log to console in development
    if (__DEV__) {
      console.group(`🚨 Onboarding Error: ${step}${field ? ` - ${field}` : ''}`);
      console.error('Message:', errorEntry.message);
      console.log('Type:', errorEntry.errorType);
      console.log('Details:', errorEntry.details);
      console.groupEnd();
    }

    // Report critical errors to backend in production
    if (!__DEV__ && this.isCriticalError(errorType)) {
      this.reportToBackend(errorEntry);
    }
  }

  private categorizeError(error: any): OnboardingError['errorType'] {
    const message = error?.message || '';
    const code = error?.code || '';

    // Network errors
    if (
      message.includes('network') ||
      message.includes('fetch') ||
      code === 'NETWORK_ERROR' ||
      error?.statusCode >= 500
    ) {
      return 'network';
    }

    // Storage errors
    if (
      message.includes('storage') ||
      message.includes('upload') ||
      message.includes('bucket') ||
      code === 'STORAGE_ERROR'
    ) {
      return 'storage';
    }

    // Database errors
    if (
      message.includes('database') ||
      message.includes('supabase') ||
      message.includes('row-level security') ||
      message.includes('constraint') ||
      code?.startsWith('PGRST') ||
      code?.startsWith('23')
    ) {
      return 'database';
    }

    // Validation errors
    if (
      message.includes('validation') ||
      message.includes('invalid') ||
      message.includes('required') ||
      code === 'VALIDATION_ERROR'
    ) {
      return 'validation';
    }

    return 'unknown';
  }

  private isCriticalError(errorType: OnboardingError['errorType']): boolean {
    return ['database', 'storage'].includes(errorType);
  }

  async markErrorResolved(errorId: string): Promise<void> {
    const errorIndex = this.errors.findIndex(e => e.id === errorId);
    if (errorIndex !== -1) {
      this.errors[errorIndex].resolved = true;
      await this.persistErrors();
    }
  }

  async clearErrors(): Promise<void> {
    this.errors = [];
    await AsyncStorage.removeItem(ERROR_STORAGE_KEY);
  }

  async clearErrorsForStep(step: string): Promise<void> {
    this.errors = this.errors.filter(e => e.step !== step);
    await this.persistErrors();
  }

  getErrors(options?: {
    step?: string;
    field?: string;
    errorType?: OnboardingError['errorType'];
    unresolved?: boolean;
  }): OnboardingError[] {
    let filtered = [...this.errors];

    if (options?.step) {
      filtered = filtered.filter(e => e.step === options.step);
    }

    if (options?.field) {
      filtered = filtered.filter(e => e.field === options.field);
    }

    if (options?.errorType) {
      filtered = filtered.filter(e => e.errorType === options.errorType);
    }

    if (options?.unresolved) {
      filtered = filtered.filter(e => !e.resolved);
    }

    return filtered;
  }

  getErrorSummary(): ErrorSummary {
    const unresolved = this.errors.filter(e => !e.resolved);

    const errorsByType = unresolved.reduce((acc, error) => {
      acc[error.errorType] = (acc[error.errorType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const errorsByStep = unresolved.reduce((acc, error) => {
      acc[error.step] = (acc[error.step] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const errorsByField = unresolved
      .filter(e => e.field)
      .reduce((acc, error) => {
        acc[error.field!] = (acc[error.field!] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

    return {
      totalErrors: unresolved.length,
      errorsByType,
      errorsByStep,
      errorsByField,
      mostRecentErrors: unresolved.slice(0, 5),
    };
  }

  async exportErrorLog(): Promise<string> {
    const summary = this.getErrorSummary();
    const errors = this.getErrors({ unresolved: true });

    const log = {
      exportDate: new Date().toISOString(),
      summary,
      errors: errors.map(e => ({
        ...e,
        timestamp: e.timestamp.toISOString(),
      })),
    };

    return JSON.stringify(log, null, 2);
  }

  private async persistErrors(): Promise<void> {
    try {
      await AsyncStorage.setItem(
        ERROR_STORAGE_KEY,
        JSON.stringify(this.errors)
      );
    } catch (error) {
      console.error('Failed to persist errors:', error);
    }
  }

  private async getCurrentUserId(): Promise<string | undefined> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      return user?.id;
    } catch {
      return undefined;
    }
  }

  private async reportToBackend(error: OnboardingError): Promise<void> {
    try {
      // In production, you would send this to your error tracking service
      // For now, we'll just log it to a special table in Supabase
      await supabase.from('onboarding_errors').insert({
        user_id: error.userId,
        step: error.step,
        field: error.field,
        error_type: error.errorType,
        message: error.message,
        details: error.details,
        created_at: error.timestamp.toISOString(),
      });
    } catch (reportError) {
      console.error('Failed to report error to backend:', reportError);
    }
  }
}

// Singleton instance
export const onboardingErrorTracker = new OnboardingErrorTracker();

// Helper functions for common error tracking
export const trackValidationError = (
  step: string,
  field: string,
  message: string,
  details?: any
) => {
  const error = new Error(message);
  (error as any).code = 'VALIDATION_ERROR';
  return onboardingErrorTracker.trackError(step, error, field, details);
};

export const trackNetworkError = (
  step: string,
  field: string,
  error: any,
  details?: any
) => {
  return onboardingErrorTracker.trackError(step, error, field, {
    ...details,
    url: error?.config?.url,
    method: error?.config?.method,
  });
};

export const trackStorageError = (
  step: string,
  field: string,
  error: any,
  details?: any
) => {
  return onboardingErrorTracker.trackError(step, error, field, {
    ...details,
    bucket: details?.bucket,
    path: details?.path,
  });
};

export const trackDatabaseError = (
  step: string,
  field: string,
  error: any,
  details?: any
) => {
  return onboardingErrorTracker.trackError(step, error, field, {
    ...details,
    table: details?.table,
    operation: details?.operation,
  });
};

// Debug helper for development
export const getOnboardingErrorReport = async () => {
  const report = await onboardingErrorTracker.exportErrorLog();
  if (__DEV__) {
    console.log('=== Onboarding Error Report ===');
    console.log(report);
    console.log('===============================');
  }
  return report;
};
