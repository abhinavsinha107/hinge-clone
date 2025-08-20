import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useOnboardingStore } from '@/store/onboarding';
import { supabase } from '@/lib/supabase';

const ONBOARDING_ROUTES = [
  '/onboarding/welcome',
  '/onboarding/first-name',
  '/onboarding/birthday',
  '/onboarding/gender',
  '/onboarding/pronouns',
  '/onboarding/sexual-orientation',
  '/onboarding/looking-for',
  '/onboarding/location',
  '/onboarding/photos',
  '/onboarding/prompts',
  '/onboarding/interests',
  '/onboarding/lifestyle',
  '/onboarding/notifications',
  '/onboarding/completion',
];

interface OnboardingNavigationState {
  isLoading: boolean;
  hasProgress: boolean;
  currentStepRoute: string | null;
  shouldResumeOnboarding: boolean;
}

export function useOnboardingNavigation() {
  const { currentStep, completedSteps, data, loadSavedData } = useOnboardingStore();
  const [navigationState, setNavigationState] = useState<OnboardingNavigationState>({
    isLoading: true,
    hasProgress: false,
    currentStepRoute: null,
    shouldResumeOnboarding: false,
  });

  useEffect(() => {
    checkOnboardingProgress();
  }, []);

  const checkOnboardingProgress = async () => {
    try {
      // First check if user is authenticated
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setNavigationState({
          isLoading: false,
          hasProgress: false,
          currentStepRoute: null,
          shouldResumeOnboarding: false,
        });
        return;
      }

      // Try to load progress from database first
      const { data: dbProgress, error: dbError } = await supabase.rpc(
        'get_onboarding_progress'
      );

      let hasProgress = false;
      let currentStepIndex = 0;

      if (dbProgress && dbProgress.length > 0) {
        const progress = dbProgress[0];
        if (progress.current_step > 0 && progress.current_step < ONBOARDING_ROUTES.length - 1) {
          hasProgress = true;
          currentStepIndex = progress.current_step;
        }
      } else {
        // Fall back to local storage
        const savedData = await AsyncStorage.getItem('@loverspot_onboarding');
        if (savedData) {
          const parsed = JSON.parse(savedData);
          if (parsed.currentStep > 0 && parsed.currentStep < ONBOARDING_ROUTES.length - 1) {
            hasProgress = true;
            currentStepIndex = parsed.currentStep;
          }
        }
      }

      // Check if profile is already complete
      const { data: profile } = await supabase
        .from('profiles')
        .select('first_name, dob')
        .eq('id', user.id)
        .single();

      const profileComplete = profile?.first_name && profile?.dob;

      setNavigationState({
        isLoading: false,
        hasProgress,
        currentStepRoute: hasProgress ? ONBOARDING_ROUTES[currentStepIndex] : null,
        shouldResumeOnboarding: hasProgress && !profileComplete,
      });
    } catch (error) {
      console.error('Error checking onboarding progress:', error);
      setNavigationState({
        isLoading: false,
        hasProgress: false,
        currentStepRoute: null,
        shouldResumeOnboarding: false,
      });
    }
  };

  const navigateToStep = (stepIndex: number) => {
    if (stepIndex >= 0 && stepIndex < ONBOARDING_ROUTES.length) {
      router.push(ONBOARDING_ROUTES[stepIndex]);
    }
  };

  const navigateToCurrentStep = () => {
    if (navigationState.currentStepRoute) {
      router.replace(navigationState.currentStepRoute);
    } else {
      router.replace('/onboarding/welcome');
    }
  };

  const continueOnboarding = () => {
    if (currentStep < ONBOARDING_ROUTES.length - 1) {
      navigateToStep(currentStep + 1);
    }
  };

  const goBackInOnboarding = () => {
    if (currentStep > 0) {
      navigateToStep(currentStep - 1);
    }
  };

  const skipToMainApp = () => {
    router.replace('/(app)/(tabs)');
  };

  const restartOnboarding = async () => {
    try {
      // Clear local storage
      await AsyncStorage.removeItem('@loverspot_onboarding');

      // Clear database progress
      await supabase.rpc('clear_onboarding_progress');

      // Navigate to welcome
      router.replace('/onboarding/welcome');
    } catch (error) {
      console.error('Error restarting onboarding:', error);
    }
  };

  return {
    ...navigationState,
    navigateToStep,
    navigateToCurrentStep,
    continueOnboarding,
    goBackInOnboarding,
    skipToMainApp,
    restartOnboarding,
    currentStep,
    completedSteps,
    onboardingData: data,
  };
}
