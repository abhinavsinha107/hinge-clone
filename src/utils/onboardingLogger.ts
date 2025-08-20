import AsyncStorage from '@react-native-async-storage/async-storage';

interface LogEntry {
  timestamp: string;
  type: 'navigation' | 'data' | 'save' | 'load' | 'error' | 'state' | 'rpc' | 'auth';
  step?: string;
  action: string;
  details?: any;
  duration?: number;
}

class OnboardingLogger {
  private logs: LogEntry[] = [];
  private startTime: number = Date.now();
  private stepStartTime: number = Date.now();
  private currentStep: string = '';
  private enabled: boolean = __DEV__;

  // Color codes for different log types
  private colors = {
    navigation: '🚀',
    data: '📝',
    save: '💾',
    load: '📥',
    error: '❌',
    state: '🔄',
    rpc: '🌐',
    auth: '🔐',
  };

  // Log levels
  private logLevel = {
    navigation: true,
    data: true,
    save: true,
    load: true,
    error: true,
    state: true,
    rpc: true,
    auth: true,
  };

  private log(type: LogEntry['type'], action: string, details?: any) {
    if (!this.enabled || !this.logLevel[type]) return;

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      type,
      action,
      step: this.currentStep,
      details,
      duration: Date.now() - this.stepStartTime,
    };

    this.logs.push(entry);

    // Console output with formatting
    const icon = this.colors[type];
    const stepInfo = this.currentStep ? `[${this.currentStep}]` : '';
    const durationInfo = entry.duration ? `(${entry.duration}ms)` : '';

    console.log(
      `${icon} ${stepInfo} ${action} ${durationInfo}`,
      details ? '\n  Details:' : '',
      details || ''
    );
  }

  // Navigation tracking
  logNavigation(from: string, to: string, method: 'push' | 'replace' | 'back' = 'push') {
    this.currentStep = to;
    this.stepStartTime = Date.now();
    this.log('navigation', `Navigate: ${from} → ${to} (${method})`, { from, to, method });
  }

  logStepStarted(step: string) {
    this.currentStep = step;
    this.stepStartTime = Date.now();
    this.log('navigation', `Step Started: ${step}`, { step });
  }

  logStepCompleted(step: string, data?: any) {
    const duration = Date.now() - this.stepStartTime;
    this.log('navigation', `Step Completed: ${step}`, { step, duration, data });
  }

  // Data tracking
  logDataUpdate(field: string, value: any, previousValue?: any) {
    this.log('data', `Data Updated: ${field}`, {
      field,
      value,
      previousValue,
      changed: previousValue !== value,
    });
  }

  logFormSubmit(step: string, data: any) {
    this.log('data', `Form Submitted: ${step}`, { step, data });
  }

  logValidation(step: string, isValid: boolean, errors?: string[]) {
    this.log('data', `Validation: ${step} - ${isValid ? 'Valid' : 'Invalid'}`, {
      step,
      isValid,
      errors,
    });
  }

  // Save operations
  logLocalSave(data: any, success: boolean) {
    this.log('save', `Local Storage Save: ${success ? 'Success' : 'Failed'}`, {
      data,
      success,
      storage: '@loverspot_onboarding',
    });
  }

  logDatabaseSave(operation: string, data: any, success: boolean, error?: any) {
    this.log('save', `Database Save: ${operation} - ${success ? 'Success' : 'Failed'}`, {
      operation,
      data,
      success,
      error,
    });
  }

  // Load operations
  logLocalLoad(data: any, found: boolean) {
    this.log('load', `Local Storage Load: ${found ? 'Found' : 'Not Found'}`, {
      data,
      found,
      storage: '@loverspot_onboarding',
    });
  }

  logDatabaseLoad(operation: string, data: any, found: boolean, error?: any) {
    this.log('load', `Database Load: ${operation} - ${found ? 'Found' : 'Not Found'}`, {
      operation,
      data,
      found,
      error,
    });
  }

  // RPC operations
  logRPCCall(functionName: string, params: any) {
    this.log('rpc', `RPC Call: ${functionName}`, { function: functionName, params });
  }

  logRPCResponse(functionName: string, data: any, error?: any) {
    this.log('rpc', `RPC Response: ${functionName} - ${error ? 'Error' : 'Success'}`, {
      function: functionName,
      data,
      error,
      success: !error,
    });
  }

  // Auth operations
  logAuthStatus(user: any, session: any) {
    this.log('auth', 'Auth Status Check', {
      hasUser: !!user,
      userId: user?.id,
      hasSession: !!session,
      sessionValid: !!(session?.access_token),
    });
  }

  logAuthChange(event: string, session: any) {
    this.log('auth', `Auth Event: ${event}`, {
      event,
      hasSession: !!session,
      userId: session?.user?.id,
    });
  }

  // State tracking
  logStateChange(stateName: string, newValue: any, oldValue?: any) {
    this.log('state', `State Change: ${stateName}`, {
      state: stateName,
      newValue,
      oldValue,
      changed: newValue !== oldValue,
    });
  }

  logProgress(currentStep: number, completedSteps: string[], totalSteps: number) {
    this.log('state', 'Progress Update', {
      currentStep,
      completedSteps,
      totalSteps,
      percentage: Math.round((currentStep / totalSteps) * 100),
    });
  }

  // Error tracking
  logError(action: string, error: any, context?: any) {
    this.log('error', `Error: ${action}`, {
      action,
      error: error?.message || error,
      code: error?.code,
      details: error?.details,
      context,
      stack: error?.stack,
    });
  }

  logWarning(message: string, details?: any) {
    this.log('error', `Warning: ${message}`, { message, details });
  }

  // Summary and export
  getSummary() {
    const totalDuration = Date.now() - this.startTime;
    const stepDurations = this.logs
      .filter(log => log.type === 'navigation' && log.action.includes('Completed'))
      .map(log => ({
        step: log.step,
        duration: log.duration,
      }));

    const errors = this.logs.filter(log => log.type === 'error');
    const saves = this.logs.filter(log => log.type === 'save');
    const loads = this.logs.filter(log => log.type === 'load');

    return {
      totalDuration,
      totalLogs: this.logs.length,
      stepDurations,
      errors: errors.length,
      errorDetails: errors,
      saves: saves.length,
      saveSuccess: saves.filter(s => s.details?.success).length,
      loads: loads.length,
      loadSuccess: loads.filter(l => l.details?.found).length,
    };
  }

  async exportLogs() {
    const summary = this.getSummary();
    const exportData = {
      timestamp: new Date().toISOString(),
      summary,
      logs: this.logs,
    };

    try {
      await AsyncStorage.setItem(
        '@loverspot_onboarding_logs',
        JSON.stringify(exportData, null, 2)
      );
      console.log('📋 Logs exported to AsyncStorage');
      return exportData;
    } catch (error) {
      console.error('Failed to export logs:', error);
      return null;
    }
  }

  printSummary() {
    const summary = this.getSummary();
    console.log('\n📊 === ONBOARDING SESSION SUMMARY ===');
    console.log(`⏱️  Total Duration: ${Math.round(summary.totalDuration / 1000)}s`);
    console.log(`📝 Total Logs: ${summary.totalLogs}`);
    console.log(`❌ Errors: ${summary.errors}`);
    console.log(`💾 Saves: ${summary.saves} (${summary.saveSuccess} successful)`);
    console.log(`📥 Loads: ${summary.loads} (${summary.loadSuccess} successful)`);

    if (summary.stepDurations.length > 0) {
      console.log('\n⏱️  Step Durations:');
      summary.stepDurations.forEach(step => {
        console.log(`  - ${step.step}: ${Math.round(step.duration! / 1000)}s`);
      });
    }

    if (summary.errors > 0) {
      console.log('\n❌ Errors:');
      summary.errorDetails.forEach(error => {
        console.log(`  - ${error.action}: ${error.details?.error}`);
      });
    }
    console.log('=================================\n');
  }

  clear() {
    this.logs = [];
    this.startTime = Date.now();
    this.stepStartTime = Date.now();
    console.log('🗑️  Onboarding logs cleared');
  }

  // Enable/disable logging
  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    console.log(`📋 Onboarding logging ${enabled ? 'enabled' : 'disabled'}`);
  }

  // Configure log levels
  setLogLevel(type: keyof typeof this.logLevel, enabled: boolean) {
    this.logLevel[type] = enabled;
  }
}

// Create singleton instance
export const onboardingLogger = new OnboardingLogger();

// Convenience exports
export const logNavigation = onboardingLogger.logNavigation.bind(onboardingLogger);
export const logStepStarted = onboardingLogger.logStepStarted.bind(onboardingLogger);
export const logStepCompleted = onboardingLogger.logStepCompleted.bind(onboardingLogger);
export const logDataUpdate = onboardingLogger.logDataUpdate.bind(onboardingLogger);
export const logFormSubmit = onboardingLogger.logFormSubmit.bind(onboardingLogger);
export const logValidation = onboardingLogger.logValidation.bind(onboardingLogger);
export const logLocalSave = onboardingLogger.logLocalSave.bind(onboardingLogger);
export const logDatabaseSave = onboardingLogger.logDatabaseSave.bind(onboardingLogger);
export const logLocalLoad = onboardingLogger.logLocalLoad.bind(onboardingLogger);
export const logDatabaseLoad = onboardingLogger.logDatabaseLoad.bind(onboardingLogger);
export const logRPCCall = onboardingLogger.logRPCCall.bind(onboardingLogger);
export const logRPCResponse = onboardingLogger.logRPCResponse.bind(onboardingLogger);
export const logAuthStatus = onboardingLogger.logAuthStatus.bind(onboardingLogger);
export const logAuthChange = onboardingLogger.logAuthChange.bind(onboardingLogger);
export const logStateChange = onboardingLogger.logStateChange.bind(onboardingLogger);
export const logProgress = onboardingLogger.logProgress.bind(onboardingLogger);
export const logError = onboardingLogger.logError.bind(onboardingLogger);
export const logWarning = onboardingLogger.logWarning.bind(onboardingLogger);
export const getOnboardingSummary = onboardingLogger.getSummary.bind(onboardingLogger);
export const exportOnboardingLogs = onboardingLogger.exportLogs.bind(onboardingLogger);
export const printOnboardingSummary = onboardingLogger.printSummary.bind(onboardingLogger);
export const clearOnboardingLogs = onboardingLogger.clear.bind(onboardingLogger);
