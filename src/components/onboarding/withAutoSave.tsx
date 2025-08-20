import React, { useEffect, useRef, ComponentType } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { useOnboardingStore } from "@/store/onboarding";
import { supabase } from "@/lib/supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface WithAutoSaveOptions {
  debounceMs?: number;
  showSavingIndicator?: boolean;
  saveOnUnmount?: boolean;
}

interface AutoSaveState {
  isSaving: boolean;
  lastSaved?: Date;
  error?: string;
}

/**
 * Higher-order component that automatically saves onboarding progress
 * @param WrappedComponent The onboarding screen component to wrap
 * @param options Configuration options for auto-saving
 */
export function withAutoSave<P extends object>(
  WrappedComponent: ComponentType<P>,
  options: WithAutoSaveOptions = {},
) {
  const {
    debounceMs = 1000,
    showSavingIndicator = false,
    saveOnUnmount = true,
  } = options;

  return function AutoSaveWrapper(props: P) {
    const { currentStep, completedSteps, data } = useOnboardingStore();

    const [saveState, setSaveState] = React.useState<AutoSaveState>({
      isSaving: false,
    });

    const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const previousDataRef = useRef<string>("");
    const isMountedRef = useRef(true);

    useEffect(() => {
      isMountedRef.current = true;
      return () => {
        isMountedRef.current = false;
        if (saveOnUnmount && saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
          // Perform one final save
          performSave();
        }
      };
    }, []);

    useEffect(() => {
      // Check if data has actually changed
      const currentDataString = JSON.stringify({
        currentStep,
        completedSteps,
        data,
      });
      if (currentDataString === previousDataRef.current) {
        return;
      }
      previousDataRef.current = currentDataString;

      // Clear existing timeout
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      // Set new timeout for debounced save
      saveTimeoutRef.current = setTimeout(() => {
        performSave();
      }, debounceMs);

      return () => {
        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }
      };
    }, [currentStep, completedSteps, data]);

    const performSave = async () => {
      if (!isMountedRef.current) return;

      setSaveState({ isSaving: true });

      try {
        // Save to local storage first
        const dataToSave = {
          currentStep,
          completedSteps,
          data,
        };

        await AsyncStorage.setItem(
          "@loverspot_onboarding",
          JSON.stringify(dataToSave),
        );

        // Save progress tracking to database
        const { error: dbError } = await supabase.rpc(
          "update_onboarding_progress",
          {
            p_current_step: currentStep,
            p_completed_steps: completedSteps,
          },
        );

        if (dbError) {
          throw dbError;
        }

        if (isMountedRef.current) {
          setSaveState({
            isSaving: false,
            lastSaved: new Date(),
          });
        }
      } catch (error) {
        console.error("Failed to auto-save onboarding progress:", error);
        if (isMountedRef.current) {
          setSaveState({
            isSaving: false,
            error:
              error instanceof Error
                ? error.message
                : "Failed to save progress",
          });
        }
      }
    };

    return (
      <View style={{ flex: 1 }}>
        <WrappedComponent {...props} />

        {showSavingIndicator && saveState.isSaving && (
          <View
            style={{
              position: "absolute",
              top: 50,
              right: 20,
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "rgba(0, 0, 0, 0.7)",
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 20,
            }}
          >
            <ActivityIndicator size="small" color="white" />
            <Text
              style={{
                color: "white",
                marginLeft: 8,
                fontSize: 12,
                fontFamily: "Poppins-Regular",
              }}
            >
              Saving...
            </Text>
          </View>
        )}

        {showSavingIndicator && !saveState.isSaving && saveState.lastSaved && (
          <View
            style={{
              position: "absolute",
              top: 50,
              right: 20,
              backgroundColor: "rgba(34, 197, 94, 0.9)",
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 20,
            }}
          >
            <Text
              style={{
                color: "white",
                fontSize: 12,
                fontFamily: "Poppins-Regular",
              }}
            >
              Saved
            </Text>
          </View>
        )}
      </View>
    );
  };
}

/**
 * Hook to manually trigger a save in onboarding screens
 */
export function useOnboardingSave() {
  const { currentStep, completedSteps, data } = useOnboardingStore();
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const save = async () => {
    setIsSaving(true);
    setError(null);

    try {
      // Save to local storage
      const dataToSave = {
        currentStep,
        completedSteps,
        data,
      };

      await AsyncStorage.setItem(
        "@loverspot_onboarding",
        JSON.stringify(dataToSave),
      );

      // Save progress tracking to database
      const { error: dbError } = await supabase.rpc(
        "update_onboarding_progress",
        {
          p_current_step: currentStep,
          p_completed_steps: completedSteps,
        },
      );

      if (dbError) {
        throw dbError;
      }

      return true;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to save progress";
      setError(errorMessage);
      console.error("Failed to save onboarding progress:", err);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return {
    save,
    isSaving,
    error,
  };
}
