import React, {
  PropsWithChildren,
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "@/lib/supabase";
import { router, usePathname } from "expo-router";
import {
  trackValidationError,
  trackNetworkError,
  trackStorageError,
  trackDatabaseError,
} from "@/utils/onboardingErrorTracker";
import {
  onboardingLogger,
  logNavigation,
  logStepStarted,
  logStepCompleted,
  logDataUpdate,
  logLocalSave,
  logDatabaseSave,
  logLocalLoad,
  logDatabaseLoad,
  logRPCCall,
  logRPCResponse,
  logAuthStatus,
  logStateChange,
  logProgress,
  logError,
  logWarning,
  printOnboardingSummary,
  exportOnboardingLogs,
} from "@/utils/onboardingLogger";
import { saveProfilePhotos } from "@/utils/photoUpload";
import {
  INTERESTS_MAP,
  INTERESTS_REVERSE_MAP,
  interestNamesToIds,
} from "@/utils/interestsMapping";

export interface OnboardingData {
  firstName: string;
  birthday: Date | null;
  gender: string;
  pronouns: string;
  sexualOrientation: string[];
  lookingFor: string;
  location: {
    latitude?: number;
    longitude?: number;
    city?: string;
    country?: string;
  };
  photos: string[];
  prompts: Array<{
    promptId: string;
    answer: string;
  }>;
  interests: string[];
  lifestyle: {
    drinking?: string;
    smoking?: string;
    exercising?: string;
    pets?: string;
    kids?: string;
    religion?: string;
    politicalViews?: string;
  };
  notificationsEnabled: boolean;
}

interface OnboardingContextType {
  currentStep: number;
  totalSteps: number;
  completedSteps: string[];
  data: Partial<OnboardingData>;
  isLoading: boolean;
  error: string | null;
  saveErrors: Record<string, string>;
  clearSaveError: (field: string) => void;

  // Navigation
  nextStep: () => void;
  previousStep: () => void;
  goToStep: (step: number) => void;
  canGoBack: boolean;
  canGoNext: boolean;

  // Data updates
  updateData: (data: Partial<OnboardingData>) => void;
  setFirstName: (firstName: string) => void;
  setBirthday: (birthday: Date) => void;
  setGender: (gender: string) => void;
  setPronouns: (pronouns: string) => void;
  setSexualOrientation: (orientation: string[]) => void;
  setLookingFor: (lookingFor: string) => void;
  setLocation: (location: Partial<OnboardingData["location"]>) => void;
  addPhoto: (photoUri: string) => void;
  removePhoto: (index: number) => void;
  reorderPhotos: (photos: string[]) => void;
  setPrompt: (promptId: string, answer: string) => void;
  removePrompt: (promptId: string) => void;
  setInterests: (interests: string[]) => void;
  updateLifestyle: (lifestyle: Partial<OnboardingData["lifestyle"]>) => void;
  setNotifications: (enabled: boolean) => void;

  // Completion
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => void;

  // Validation
  isStepValid: (step: string) => boolean;
  getStepErrors: (step: string) => string[];

  // Utilities
  goBack: () => void;
  skipStep: () => void;
  getMissingData: () => { field: string; message: string }[];
  navigateToNextIncompleteStep: () => boolean;
}

const ONBOARDING_STEPS = [
  "welcome",
  "first-name",
  "birthday",
  "gender",
  "sexual-orientation",
  "looking-for",
  "location",
  "photos",
  "prompts",
  "interests",
  "lifestyle",
  "notifications",
  "completion",
];

const REQUIRED_STEPS = [
  "first-name",
  "birthday",
  "gender",
  "looking-for",
  "location",
  "photos",
];

const MINIMUM_PHOTOS = 2;
const MINIMUM_PROMPTS = 1;
const MINIMUM_INTERESTS = 3;

const STORAGE_KEY = "@loverspot_onboarding";

// Mapping for looking_for string values to database IDs
const LOOKING_FOR_MAP: Record<string, number> = {
  "long-term": 1,
  "long-term-open": 2,
  "short-term": 3,
  "short-term-open": 4,
  "figuring-out": 5,
  // Also handle numeric strings
  "1": 1,
  "2": 2,
  "3": 3,
  "4": 4,
  "5": 5,
};

// Mapping for sexuality string values to database IDs
const SEXUALITY_MAP: Record<string, number> = {
  straight: 1,
  gay: 2,
  lesbian: 3,
  bisexual: 4,
  asexual: 5,
  demisexual: 6,
  pansexual: 7,
  queer: 8,
  bicurious: 9,
  // Also handle numeric strings
  "1": 1,
  "2": 2,
  "3": 3,
  "4": 4,
  "5": 5,
  "6": 6,
  "7": 7,
  "8": 8,
  "9": 9,
};

// Mapping for gender string values to database IDs
const GENDER_MAP: Record<string, number> = {
  man: 1,
  woman: 2,
  "non-binary": 3,
  "trans-man": 4,
  "trans-woman": 5,
  genderfluid: 6,
  genderqueer: 7,
  "prefer-not-to-say": 8,
  // Also handle numeric strings
  "1": 1,
  "2": 2,
  "3": 3,
  "4": 4,
  "5": 5,
  "6": 6,
  "7": 7,
  "8": 8,
};

// Mapping for pronouns string values to database IDs
const PRONOUNS_MAP: Record<string, number> = {
  "he/him": 1,
  "she/her": 2,
  "they/them": 3,
  "he/they": 4,
  "she/they": 5,
  custom: 6,
  "prefer-not-to-say": 7,
  // Also handle old format for backwards compatibility
  "he-him": 1,
  "she-her": 2,
  "they-them": 3,
  "he-they": 4,
  "she-they": 5,
  any: 6,
};

// Reverse mappings for converting IDs back to strings
const PRONOUNS_REVERSE_MAP: Record<number, string> = {
  1: "he/him",
  2: "she/her",
  3: "they/them",
  4: "he/they",
  5: "she/they",
  6: "custom",
  7: "prefer-not-to-say",
};

const GENDER_REVERSE_MAP: Record<number, string> = {
  1: "man",
  2: "woman",
  3: "non-binary",
  4: "trans-man",
  5: "trans-woman",
  6: "genderfluid",
  7: "genderqueer",
  8: "prefer-not-to-say",
};

const LOOKING_FOR_REVERSE_MAP: Record<number, string> = {
  1: "long-term",
  2: "long-term-open",
  3: "short-term",
  4: "short-term-open",
  5: "new-friends",
  6: "figuring-out",
};

const SEXUALITY_REVERSE_MAP: Record<number, string> = {
  1: "straight",
  2: "gay",
  3: "lesbian",
  4: "bisexual",
  5: "pansexual",
  6: "demisexual",
  7: "asexual",
  8: "queer",
  9: "questioning",
};

const ONBOARDING_ROUTES = [
  "/onboarding/welcome",
  "/onboarding/first-name",
  "/onboarding/birthday",
  "/onboarding/gender",
  "/onboarding/sexual-orientation",
  "/onboarding/looking-for",
  "/onboarding/location",
  "/onboarding/photos",
  "/onboarding/prompts",
  "/onboarding/interests",
  "/onboarding/lifestyle",
  "/onboarding/notifications",
  "/onboarding/completion",
];

const OnboardingContext = createContext<OnboardingContextType | undefined>(
  undefined,
);

export const OnboardingProvider = ({ children }: PropsWithChildren) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [data, setData] = useState<Partial<OnboardingData>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveErrors, setSaveErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const pathname = usePathname();
  const saveDebounceTimer = useRef<NodeJS.Timeout | null>(null);

  const totalSteps = ONBOARDING_STEPS.length - 2; // Exclude welcome and completion
  const canGoBack = currentStep > 0;
  const canGoNext = true;

  // Load saved data on mount only if we're in the onboarding flow
  useEffect(() => {
    // Check if we're actually in an onboarding route
    const isInOnboarding = pathname?.includes("/onboarding") || false;

    if (isInOnboarding) {
      loadSavedData();
    } else {
      console.log("Skipping onboarding data load - not in onboarding flow");
    }
  }, [pathname]);

  // Save data whenever it changes (only if in onboarding flow)
  useEffect(() => {
    // Don't save if we're currently loading data
    if (isLoadingData) {
      return;
    }

    if (pathname?.includes("/onboarding")) {
      // Clear existing timer
      if (saveDebounceTimer.current) {
        clearTimeout(saveDebounceTimer.current);
      }

      // Set new timer for debounced save
      saveDebounceTimer.current = setTimeout(() => {
        saveData();
      }, 500); // Wait 500ms before saving
    }

    // Cleanup on unmount or when dependencies change
    return () => {
      if (saveDebounceTimer.current) {
        clearTimeout(saveDebounceTimer.current);
      }
    };
  }, [currentStep, completedSteps, data, pathname, isLoadingData]);

  const loadSavedData = async () => {
    try {
      console.log("🔍 Starting loadSavedData...");
      setIsLoadingData(true);

      // Don't load if we're already at a later step
      if (currentStep > 0) {
        console.log("Already at step", currentStep, "- skipping load");
        setIsLoadingData(false);
        return;
      }
      onboardingLogger.logStepStarted("loadSavedData");
      const {
        data: { user },
        error: getUserError,
      } = await supabase.auth.getUser();

      if (getUserError) {
        console.error("❌ Error getting user:", getUserError);
      }

      console.log("🔐 Auth status:", {
        hasUser: !!user,
        userId: user?.id,
        userRole: user?.role,
      });
      logAuthStatus(user, null);

      // Check for test user bypass in development
      let testUserId = null;
      if (__DEV__) {
        const testBypass = await AsyncStorage.getItem("@test_user_bypass");
        if (testBypass === "true") {
          testUserId = await AsyncStorage.getItem("@test_user_id");
          user = { id: testUserId } as any;
        }
      }

      if (!user) {
        console.log("No authenticated user, skipping onboarding data load");
        return;
      }

      const userId = user.id;
      console.log("Loading onboarding data for user:", userId);

      // Check current auth session before RPC
      const {
        data: { session },
      } = await supabase.auth.getSession();
      console.log("📍 Current session status:", {
        hasSession: !!session,
        accessToken: session?.access_token ? "present" : "missing",
        userId: session?.user?.id,
      });

      // Load progress tracking from database
      console.log("🔄 Calling get_onboarding_progress RPC...");
      logRPCCall("get_onboarding_progress", {});
      const { data: progressData, error: progressError } = await supabase.rpc(
        "get_onboarding_progress",
      );
      logRPCResponse("get_onboarding_progress", progressData, progressError);

      console.log("Raw progressData from database:", progressData);
      console.log("progressError:", progressError);

      if (progressError) {
        console.error("Failed to load progress from database:", progressError);
        console.error("Error details:", {
          message: progressError.message,
          code: progressError.code,
          details: progressError.details,
        });
      }

      if (progressData && progressData.length > 0) {
        const progress = progressData[0];
        console.log("✅ Loaded progress from database:", {
          currentStep: progress.current_step,
          completedSteps: progress.completed_steps,
          fullProgress: progress,
          arrayLength: progressData.length,
        });
        console.log("Setting state - currentStep:", progress.current_step || 0);
        console.log(
          "Setting state - completedSteps:",
          progress.completed_steps || [],
        );
        setCurrentStep(progress.current_step || 0);
        setCompletedSteps(progress.completed_steps || []);
        logStateChange("currentStep", progress.current_step || 0, currentStep);
        logStateChange(
          "completedSteps",
          progress.completed_steps || [],
          completedSteps,
        );
        logDatabaseLoad("onboarding_progress", progress, true);

        // Check if onboarding is already completed
        if (progress.completed_at) {
          console.log("Onboarding already completed, skipping navigation");
          return;
        }

        // Don't auto-navigate on load - let the user continue from where they are
        console.log("Loaded progress but not auto-navigating to avoid loops");
      } else {
        console.log("⚠️ No progress data found in database");
        console.log("progressData is:", progressData);
        console.log("progressData type:", typeof progressData);
        console.log("progressData length:", progressData?.length);
        console.log("Is array:", Array.isArray(progressData));
      }

      // Load actual profile data from profiles table
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .or(`user_id.eq.${userId},id.eq.${userId}`)
        .single();

      if (profile) {
        console.log("Loading profile data:", profile);
        // Map profile data to onboarding data structure
        const onboardingData: Partial<OnboardingData> = {
          firstName: profile.first_name || "",
          birthday: profile.dob ? new Date(profile.dob) : null,
          gender: profile.gender_id
            ? GENDER_REVERSE_MAP[profile.gender_id] || ""
            : "",
          location: {
            latitude: profile.latitude,
            longitude: profile.longitude,
            city: profile.neighborhood,
          },
          lookingFor: profile.looking_for_id
            ? LOOKING_FOR_REVERSE_MAP[profile.looking_for_id] || ""
            : "",
          // Note: database only supports single sexuality_id, but app expects array
          sexualOrientation: profile.sexuality_id
            ? [
                SEXUALITY_REVERSE_MAP[profile.sexuality_id] ||
                  profile.sexuality_id.toString(),
              ]
            : [],
        };

        // Load pronouns from profile_pronouns table
        const { data: pronounsData } = await supabase
          .from("profile_pronouns")
          .select("pronoun_id")
          .eq("profile_id", profile.id)
          .single();

        if (pronounsData && pronounsData.pronoun_id) {
          onboardingData.pronouns =
            PRONOUNS_REVERSE_MAP[pronounsData.pronoun_id] || "";
        }

        // Load photos from profile_photos table (filter out local file paths)
        const { data: photosData } = await supabase
          .from("profile_photos")
          .select("photo_url")
          .eq("profile_id", userId)
          .order("photo_order");

        if (photosData) {
          // Only include uploaded photos (URLs), not local file paths
          onboardingData.photos = photosData
            .map((p) => p.photo_url)
            .filter((url) => url && url.startsWith("http"));
        }

        // Load prompts from profile_answers table
        const { data: promptsData } = await supabase
          .from("profile_answers")
          .select("prompt_id, answer_text, answer_order")
          .eq("profile_id", userId)
          .eq("is_active", true)
          .order("answer_order");

        if (promptsData && promptsData.length > 0) {
          onboardingData.prompts = promptsData.map((p) => ({
            promptId: p.prompt_id.toString(),
            answer: p.answer_text,
          }));
        }

        // Load interests from profile_interests table
        const { data: interestsData } = await supabase
          .from("profile_interests")
          .select("interest_id")
          .eq("profile_id", userId);

        if (interestsData) {
          // Convert interest IDs to names for the UI
          onboardingData.interests = interestsData
            .map((i) => INTERESTS_REVERSE_MAP[i.interest_id])
            .filter((name) => name !== undefined);
        }

        setData(onboardingData);

        // Check if all required steps are completed
        const allRequiredCompleted = REQUIRED_STEPS.every((step) =>
          (progressData?.[0]?.completed_steps || []).includes(step),
        );

        if (allRequiredCompleted) {
          console.log(
            "All required steps completed - user should go to completion",
          );
        }

        // After loading data, check where to navigate
        const isOnboardingComplete =
          progressData?.[0]?.completed_at ||
          progressData?.[0]?.current_step >= 12;

        // Check if all required steps have valid data
        const allRequiredValid = REQUIRED_STEPS.every((step) => {
          switch (step) {
            case "first-name":
              return (
                !!onboardingData.firstName &&
                onboardingData.firstName.length >= 2
              );
            case "birthday":
              return !!onboardingData.birthday;
            case "gender":
              return !!onboardingData.gender;
            case "looking-for":
              return !!onboardingData.lookingFor;
            case "location":
              return (
                !!onboardingData.location?.city ||
                !!onboardingData.location?.latitude
              );
            case "photos":
              return (onboardingData.photos?.length || 0) >= MINIMUM_PHOTOS;
            default:
              return true;
          }
        });

        if (
          pathname?.includes("/onboarding") &&
          !pathname?.includes("/completion")
        ) {
          if (isOnboardingComplete || allRequiredValid) {
            // User has completed onboarding or all required steps, go to completion
            console.log(
              "User has completed required steps, redirecting to completion",
            );
            router.replace("/onboarding/completion");
          } else {
            // Navigate to next incomplete step
            setTimeout(() => {
              navigateToNextIncompleteStep();
            }, 100);
          }
        }

        // Sync to local storage
        const localData = {
          currentStep: progressData?.[0]?.current_step || 0,
          completedSteps: progressData?.[0]?.completed_steps || [],
          data: onboardingData,
        };
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(localData));
        console.log("Synced to local storage:", localData);
      } else {
        console.log("No profile data found, checking local storage");
        console.log("Profile query result:", profile);
        // Fall back to local storage if no profile data
        const savedData = await AsyncStorage.getItem(STORAGE_KEY);
        if (savedData) {
          const parsed = JSON.parse(savedData);
          console.log("Loaded from local storage:", parsed);
          logLocalLoad(parsed, true);
          setCurrentStep(parsed.currentStep || 0);
          setCompletedSteps(parsed.completedSteps || []);
          setData(parsed.data || {});
          logStateChange("currentStep", parsed.currentStep || 0, currentStep);
          logStateChange(
            "completedSteps",
            parsed.completedSteps || [],
            completedSteps,
          );
          logStateChange("data", parsed.data || {}, data);

          // Navigate to the current step if progress exists
          if (
            parsed.currentStep > 0 &&
            parsed.currentStep < ONBOARDING_ROUTES.length
          ) {
            const targetRoute = ONBOARDING_ROUTES[parsed.currentStep];
            console.log(
              "Navigating to saved step from local storage:",
              targetRoute,
            );
            router.replace(targetRoute);
          }
        } else {
          console.log("No data found in local storage");
        }
      }
    } catch (error) {
      console.error("Failed to load onboarding data:", error);

      // Try local storage as final fallback
      try {
        const savedData = await AsyncStorage.getItem(STORAGE_KEY);
        if (savedData) {
          const parsed = JSON.parse(savedData);
          setCurrentStep(parsed.currentStep || 0);
          setCompletedSteps(parsed.completedSteps || []);
          // Filter out local file paths from photos when loading from storage
          const dataToLoad = parsed.data || {};
          if (dataToLoad.photos && Array.isArray(dataToLoad.photos)) {
            dataToLoad.photos = dataToLoad.photos.filter(
              (photo: string) => photo && photo.startsWith("http"),
            );
          }
          setData(dataToLoad);

          // Navigate to the current step if progress exists
          if (
            parsed.currentStep > 0 &&
            parsed.currentStep < ONBOARDING_ROUTES.length
          ) {
            const targetRoute = ONBOARDING_ROUTES[parsed.currentStep];
            console.log("Navigating to saved step from fallback:", targetRoute);
            router.replace(targetRoute);
          }
        }
      } catch (localError) {
        console.error("Failed to load from local storage:", localError);
      }
    } finally {
      // Clear the loading flag after a short delay to ensure state updates have propagated
      setTimeout(() => {
        setIsLoadingData(false);
      }, 100);
    }
  };

  const saveData = async () => {
    // Only save if we're in the onboarding flow
    if (!pathname?.includes("/onboarding")) {
      console.log("Skipping saveData - not in onboarding flow");
      return;
    }

    // Prevent concurrent saves
    if (isSaving) {
      console.log("Save already in progress, skipping");
      return;
    }

    setIsSaving(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // Check for test user bypass in development
      let testUserId = null;
      if (__DEV__) {
        const testBypass = await AsyncStorage.getItem("@test_user_bypass");
        if (testBypass === "true") {
          testUserId = await AsyncStorage.getItem("@test_user_id");
          user = { id: testUserId } as any;
        }
      }

      if (!user) return;

      const userId = user.id;

      // Get the actual profile ID for this user
      let profileId = userId; // Default to userId if no profile exists yet
      try {
        const { data: existingProfile } = await supabase
          .from("profiles")
          .select("id")
          .or(`user_id.eq.${userId},id.eq.${userId}`)
          .single();

        if (existingProfile) {
          profileId = existingProfile.id;
          console.log("Found existing profile ID:", profileId);
        }
      } catch (error) {
        console.log("No existing profile found, will create with new ID");
      }

      // Save to local storage first for immediate access
      const dataToSave = {
        currentStep,
        completedSteps,
        data,
      };

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
      console.log("Saved to local storage:", dataToSave);
      logLocalSave(dataToSave, true);

      // Save progress to database
      console.log("Calling update_onboarding_progress with:", {
        p_current_step: currentStep,
        p_completed_steps: completedSteps,
      });

      // Check auth before updating
      const {
        data: { session },
      } = await supabase.auth.getSession();
      console.log("📍 Session before update:", {
        hasSession: !!session,
        userId: session?.user?.id,
      });

      logRPCCall("update_onboarding_progress", {
        p_current_step: currentStep,
        p_completed_steps: completedSteps,
      });

      const { data: progressData, error: progressError } = await supabase.rpc(
        "update_onboarding_progress",
        {
          p_current_step: currentStep,
          p_completed_steps: completedSteps,
        },
      );

      logRPCResponse("update_onboarding_progress", progressData, progressError);

      if (progressError) {
        console.error("Failed to save progress to database:", progressError);
        console.error("Error details:", {
          message: progressError.message,
          code: progressError.code,
          details: progressError.details,
        });
        logDatabaseSave(
          "update_onboarding_progress",
          progressData,
          false,
          progressError,
        );
      } else {
        console.log("Saved progress to database:", progressData);
        console.log("Save response details:", {
          data: progressData,
          currentStep,
          completedSteps,
        });
        logDatabaseSave("update_onboarding_progress", progressData, true);
      }

      // Save actual profile data to profiles table
      const profileUpdates: any = {};

      if (data.firstName) profileUpdates.first_name = data.firstName;
      if (data.birthday)
        profileUpdates.dob = data.birthday.toISOString().split("T")[0];
      if (data.gender && data.gender.trim() !== "") {
        profileUpdates.gender_id = GENDER_MAP[data.gender] || null;
        if (!profileUpdates.gender_id) {
          console.error(`Unknown gender value: "${data.gender}"`);
          console.error(`Available gender options:`, Object.keys(GENDER_MAP));
          setSaveErrors((prev) => ({
            ...prev,
            gender: `Invalid gender selection: ${data.gender}`,
          }));
        } else {
          console.log(
            `Mapped gender "${data.gender}" to ID ${profileUpdates.gender_id}`,
          );
        }
      } else if (data.gender === "") {
        console.warn("Gender is empty string, skipping");
      }
      // Pronouns are saved to profile_pronouns table separately
      if (data.lookingFor && data.lookingFor.trim() !== "") {
        profileUpdates.looking_for_id =
          LOOKING_FOR_MAP[data.lookingFor] || null;
        if (!profileUpdates.looking_for_id) {
          console.error(`Unknown looking_for value: "${data.lookingFor}"`);
          console.error(
            `Available looking_for options:`,
            Object.keys(LOOKING_FOR_MAP),
          );
          setSaveErrors((prev) => ({
            ...prev,
            lookingFor: `Invalid looking for selection: ${data.lookingFor}`,
          }));
        } else {
          console.log(
            `Mapped lookingFor "${data.lookingFor}" to ID ${profileUpdates.looking_for_id}`,
          );
        }
      } else if (data.lookingFor === "") {
        console.warn("LookingFor is empty string, skipping");
      }
      if (data.location?.latitude)
        profileUpdates.latitude = data.location.latitude;
      if (data.location?.longitude)
        profileUpdates.longitude = data.location.longitude;
      if (data.location?.city) profileUpdates.neighborhood = data.location.city;

      // Handle sexual orientation (database only supports single value)
      if (data.sexualOrientation && data.sexualOrientation.length > 0) {
        profileUpdates.sexuality_id =
          SEXUALITY_MAP[data.sexualOrientation[0]] || null;
        if (!profileUpdates.sexuality_id) {
          console.warn(`Unknown sexuality value: ${data.sexualOrientation[0]}`);
        }
      }

      // Update lifestyle fields if they exist
      if (data.lifestyle?.drinking) {
        const drinkingId = parseInt(data.lifestyle.drinking);
        if (!isNaN(drinkingId)) {
          profileUpdates.alcohol_id = drinkingId;
        } else {
          console.warn(`Invalid drinking value: ${data.lifestyle.drinking}`);
        }
      }
      if (data.lifestyle?.smoking) {
        const smokingId = parseInt(data.lifestyle.smoking);
        if (!isNaN(smokingId)) {
          profileUpdates.smoking_id = smokingId;
        } else {
          console.warn(`Invalid smoking value: ${data.lifestyle.smoking}`);
        }
      }
      if (data.lifestyle?.exercising) {
        const exercisingId = parseInt(data.lifestyle.exercising);
        if (!isNaN(exercisingId)) {
          profileUpdates.activity_level_id = exercisingId;
        } else {
          console.warn(
            `Invalid exercising value: ${data.lifestyle.exercising}`,
          );
        }
      }
      if (data.lifestyle?.religion) {
        const religionId = parseInt(data.lifestyle.religion);
        if (!isNaN(religionId)) {
          profileUpdates.religion_id = religionId;
        } else {
          console.warn(`Invalid religion value: ${data.lifestyle.religion}`);
        }
      }
      if (data.lifestyle?.politicalViews) {
        const politicalId = parseInt(data.lifestyle.politicalViews);
        if (!isNaN(politicalId)) {
          profileUpdates.political_orientation_id = politicalId;
        } else {
          console.warn(
            `Invalid political views value: ${data.lifestyle.politicalViews}`,
          );
        }
      }

      // First ensure profile exists by doing an upsert
      try {
        console.log("Upserting profile with:", profileUpdates);
        console.log("Current onboarding data state:", {
          gender: data.gender,
          lookingFor: data.lookingFor,
          pronouns: data.pronouns,
          sexualOrientation: data.sexualOrientation,
        });
        const { data: profileResult, error: profileError } = await supabase
          .from("profiles")
          .upsert(
            {
              id: profileId,
              user_id: userId,
              ...profileUpdates,
            },
            {
              onConflict: "id",
            },
          );

        if (profileError) {
          console.error("Failed to upsert profile:", profileError);
          logError("profile_upsert", profileError, { userId, profileUpdates });
          await trackDatabaseError("profile", "profile", profileError, {
            table: "profiles",
            operation: "upsert",
            userId,
            profileUpdates,
          });
          setSaveErrors((prev) => ({ ...prev, profile: profileError.message }));
          // Don't throw, continue with other saves
        } else {
          console.log("Profile upserted successfully:", profileResult);
          setSaveErrors((prev) => {
            const { profile, ...rest } = prev;
            return rest;
          });
        }
      } catch (error) {
        console.error("Unexpected error during profile upsert:", error);
        await trackDatabaseError("profile", "profile", error, {
          table: "profiles",
          operation: "upsert",
          userId,
        });
        setSaveErrors((prev) => ({
          ...prev,
          profile:
            error instanceof Error ? error.message : "Failed to save profile",
        }));
      }

      // Save photos if any (skip if they're local file paths - should be uploaded in photos screen)
      if (data.photos && data.photos.length > 0) {
        // Check if photos are already uploaded (URLs) or local files
        const uploadedPhotos = data.photos.filter((photo) =>
          photo.startsWith("http"),
        );
        const localPhotos = data.photos.filter((photo) =>
          photo.startsWith("file://"),
        );

        if (localPhotos.length > 0) {
          console.log(
            `Skipping upload of ${localPhotos.length} local photos - should be uploaded in photos screen`,
          );
        }

        if (uploadedPhotos.length > 0) {
          try {
            console.log(
              `Saving ${uploadedPhotos.length} uploaded photo URLs to database`,
            );

            // First, delete existing photos
            await supabase
              .from("profile_photos")
              .delete()
              .eq("profile_id", profileId);

            // Then insert the uploaded photos
            const photoInserts = uploadedPhotos.map((photoUrl, index) => ({
              profile_id: profileId,
              photo_url: photoUrl,
              photo_order: index + 1,
              is_active: true,
            }));

            const { error: insertError } = await supabase
              .from("profile_photos")
              .insert(photoInserts);

            if (insertError) {
              console.error("Failed to save photo records:", insertError);
              setSaveErrors((prev) => ({
                ...prev,
                photos: insertError.message,
              }));
            } else {
              console.log(
                `Successfully saved ${uploadedPhotos.length} photo records`,
              );
              setSaveErrors((prev) => {
                const { photos, ...rest } = prev;
                return rest;
              });
            }
          } catch (error) {
            console.error("Unexpected error during photo save:", error);
            setSaveErrors((prev) => ({
              ...prev,
              photos:
                error instanceof Error
                  ? error.message
                  : "Failed to save photos",
            }));
          }
        }
      }

      // Save interests if any
      if (data.interests && data.interests.length > 0) {
        try {
          // First, delete existing interests
          await supabase
            .from("profile_interests")
            .delete()
            .eq("profile_id", profileId);

          // Then insert new interests - convert names to IDs
          const validInterests = data.interests
            .map((interest) => {
              let interestId: number | undefined;

              // Check if it's already a numeric ID (from database load)
              if (/^\d+$/.test(interest)) {
                const parsed = parseInt(interest);
                if (!isNaN(parsed) && parsed > 0) {
                  interestId = parsed;
                }
              } else {
                // It's a name, convert to ID
                interestId = INTERESTS_MAP[interest];
              }

              if (interestId) {
                return {
                  profile_id: profileId,
                  interest_id: interestId,
                };
              }
              console.warn(`Invalid interest: ${interest}`);
              return null;
            })
            .filter((item) => item !== null);

          if (validInterests.length === 0) {
            console.warn("No valid interests to save");
            setSaveErrors((prev) => ({
              ...prev,
              interests: "No valid interests selected",
            }));
            return;
          }

          console.log(`Saving ${validInterests.length} valid interests`);
          const { error: interestError } = await supabase
            .from("profile_interests")
            .insert(validInterests);

          if (interestError) {
            console.error("Failed to save interests:", interestError);
            await trackDatabaseError("interests", "interests", interestError, {
              table: "profile_interests",
              operation: "insert",
              count: data.interests?.length,
            });
            setSaveErrors((prev) => ({
              ...prev,
              interests: interestError.message,
            }));
          } else {
            setSaveErrors((prev) => {
              const { interests, ...rest } = prev;
              return rest;
            });
          }
        } catch (error) {
          console.error("Unexpected error during interests save:", error);
          await trackDatabaseError("interests", "interests", error, {
            table: "profile_interests",
            operation: "save",
          });
          setSaveErrors((prev) => ({
            ...prev,
            interests:
              error instanceof Error
                ? error.message
                : "Failed to save interests",
          }));
        }
      }

      // Save prompts if any
      if (data.prompts && data.prompts.length > 0) {
        try {
          console.log("Saving prompts:", data.prompts);

          // First, deactivate existing prompts (soft delete)
          const { error: deactivateError } = await supabase
            .from("profile_answers")
            .update({ is_active: false })
            .eq("profile_id", profileId);

          if (deactivateError) {
            console.error(
              "Failed to deactivate existing prompts:",
              deactivateError,
            );
          }

          // Then insert new prompts
          const promptsToSave = data.prompts.map((prompt, index) => ({
            profile_id: profileId,
            prompt_id: parseInt(prompt.promptId), // Convert string ID to number
            answer_text: prompt.answer,
            answer_order: index + 1,
            is_active: true,
          }));

          console.log("Saving prompt data:", promptsToSave);

          const { error: promptError } = await supabase
            .from("profile_answers")
            .insert(promptsToSave);

          if (promptError) {
            console.error("Failed to save prompts:", promptError);
            await trackDatabaseError("prompts", "prompts", promptError, {
              table: "profile_answers",
              operation: "insert",
              count: data.prompts?.length,
            });
            setSaveErrors((prev) => ({
              ...prev,
              prompts: promptError.message,
            }));
          } else {
            console.log("Prompts saved successfully");
            setSaveErrors((prev) => {
              const { prompts, ...rest } = prev;
              return rest;
            });
          }
        } catch (error) {
          console.error("Unexpected error during prompts save:", error);
          await trackDatabaseError("prompts", "prompts", error, {
            table: "profile_answers",
            operation: "save",
          });
          setSaveErrors((prev) => ({
            ...prev,
            prompts:
              error instanceof Error ? error.message : "Failed to save prompts",
          }));
        }
      }

      // Skip pronouns saving - removed from onboarding
      /*
      if (data.pronouns) {
        try {
          console.log("Saving pronouns:", data.pronouns);

          // Check if pronouns is a numeric string and convert it
          let pronounValue = data.pronouns;
          if (/^\d+$/.test(pronounValue)) {
            // It's a numeric string, convert it to the proper pronoun string
            const numericId = parseInt(pronounValue);
            pronounValue = PRONOUNS_REVERSE_MAP[numericId] || pronounValue;
            console.log(
              `Converted numeric pronoun ${data.pronouns} to ${pronounValue}`,
            );
          }

          const pronounId = PRONOUNS_MAP[pronounValue];
          if (!pronounId) {
            console.warn(`Unknown pronouns value: ${pronounValue}`);
            await trackValidationError(
              "pronouns",
              "pronouns",
              `Invalid pronoun selection: ${data.pronouns}`,
              {
                value: data.pronouns,
                availableOptions: Object.keys(PRONOUNS_MAP),
              },
            );
            setSaveErrors((prev) => ({
              ...prev,
              pronouns: `Invalid pronoun selection: ${data.pronouns}`,
            }));
          } else {
            // First, check if a pronoun already exists for this user
            const { data: existingPronouns, error: checkError } = await supabase
              .from("profile_pronouns")
              .select("pronoun_id")
              .eq("profile_id", userId);

            if (checkError) {
              console.error("Failed to check existing pronouns:", checkError);
            }

            // Only proceed if the pronoun is different or doesn't exist
            const needsUpdate =
              !existingPronouns ||
              existingPronouns.length === 0 ||
              !existingPronouns.some((p) => p.pronoun_id === pronounId);

            if (needsUpdate) {
              // Delete existing pronouns first
              const { error: deletePronounError } = await supabase
                .from("profile_pronouns")
                .delete()
                .eq("profile_id", profileId);

              if (deletePronounError) {
                console.error(
                  "Failed to delete existing pronouns:",
                  deletePronounError,
                );
              }

              // Then insert the new pronoun
              const pronounData = {
                profile_id: profileId,
                pronoun_id: pronounId,
              };
              console.log("Inserting pronoun data:", pronounData);

              const { data: pronounResult, error: pronounError } =
                await supabase.from("profile_pronouns").insert([pronounData]);

              if (pronounError) {
                console.error("Failed to save pronouns:", pronounError);
                await trackDatabaseError("pronouns", "pronouns", pronounError, {
                  table: "profile_pronouns",
                  operation: "insert",
                  pronounId,
                });
                setSaveErrors((prev) => ({
                  ...prev,
                  pronouns: pronounError.message,
                }));
              } else {
                console.log("Pronouns saved successfully:", pronounResult);
                setSaveErrors((prev) => {
                  const { pronouns, ...rest } = prev;
                  return rest;
                });
              }
            } else {
              console.log(
                "Pronoun already set to the same value, skipping update",
              );
              setSaveErrors((prev) => {
                const { pronouns, ...rest } = prev;
                return rest;
              });
            }
          }
        } catch (error) {
          console.error("Unexpected error during pronouns save:", error);
          await trackDatabaseError("pronouns", "pronouns", error, {
            table: "profile_pronouns",
            operation: "save",
          });
          setSaveErrors((prev) => ({
            ...prev,
            pronouns:
              error instanceof Error
                ? error.message
                : "Failed to save pronouns",
          }));
        }
      }
      */
    } catch (error) {
      console.error("Failed to save onboarding data:", error);
      console.error("Save error details:", {
        message: error instanceof Error ? error.message : "Unknown error",
        stack: error instanceof Error ? error.stack : undefined,
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Navigation
  // Auto-save progress when moving to next step
  const nextStep = useCallback(() => {
    const currentStepName = ONBOARDING_STEPS[currentStep];

    if (!completedSteps.includes(currentStepName)) {
      setCompletedSteps((prev) => [...prev, currentStepName]);
    }

    const newStep = Math.min(currentStep + 1, ONBOARDING_STEPS.length - 1);
    setCurrentStep(newStep);

    // Check if we're at the completion step
    if (newStep >= ONBOARDING_STEPS.length - 1) {
      console.log("Reached completion step");
    }

    // Auto-save progress when moving to next step
    if (pathname?.includes("/onboarding")) {
      // Clear any pending saves
      if (saveDebounceTimer.current) {
        clearTimeout(saveDebounceTimer.current);
      }
      // Save immediately when navigating
      saveData();
    }
  }, [currentStep, completedSteps, saveData, pathname]);

  const previousStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  }, []);

  const goToStep = useCallback((step: number) => {
    setCurrentStep(step);
  }, []);

  // Data updates
  const updateData = useCallback((newData: Partial<OnboardingData>) => {
    setData((prev) => ({ ...prev, ...newData }));
  }, []);

  const setFirstName = useCallback((firstName: string) => {
    setData((prev) => ({ ...prev, firstName }));
  }, []);

  const setBirthday = useCallback((birthday: Date) => {
    setData((prev) => ({ ...prev, birthday }));
  }, []);

  const setGender = useCallback((gender: string) => {
    // Validate and convert numeric gender values
    let validGender = gender;
    if (/^\d+$/.test(gender)) {
      // It's a numeric string, convert it to the proper gender string
      const numericId = parseInt(gender);
      validGender = GENDER_REVERSE_MAP[numericId] || gender;
      console.log(`Converting numeric gender ${gender} to ${validGender}`);
    }
    setData((prev) => ({ ...prev, gender: validGender }));
  }, []);

  const setPronouns = useCallback((pronouns: string) => {
    // Validate and convert numeric pronoun values
    let validPronoun = pronouns;
    if (/^\d+$/.test(pronouns)) {
      // It's a numeric string, convert it to the proper pronoun string
      const numericId = parseInt(pronouns);
      validPronoun = PRONOUNS_REVERSE_MAP[numericId] || pronouns;
      console.log(`Converting numeric pronoun ${pronouns} to ${validPronoun}`);
    }
    setData((prev) => ({ ...prev, pronouns: validPronoun }));
  }, []);

  const setSexualOrientation = useCallback((sexualOrientation: string[]) => {
    // Validate and convert numeric sexual orientation values
    const validOrientation = sexualOrientation.map((orientation) => {
      if (/^\d+$/.test(orientation)) {
        const numericId = parseInt(orientation);
        const converted = SEXUALITY_REVERSE_MAP[numericId] || orientation;
        console.log(
          `Converting numeric orientation ${orientation} to ${converted}`,
        );
        return converted;
      }
      return orientation;
    });
    setData((prev) => ({ ...prev, sexualOrientation: validOrientation }));
  }, []);

  const setLookingFor = useCallback((lookingFor: string) => {
    // Validate and convert numeric lookingFor values
    let validLookingFor = lookingFor;
    if (/^\d+$/.test(lookingFor)) {
      // It's a numeric string, convert it to the proper lookingFor string
      const numericId = parseInt(lookingFor);
      validLookingFor = LOOKING_FOR_REVERSE_MAP[numericId] || lookingFor;
      console.log(
        `Converting numeric lookingFor ${lookingFor} to ${validLookingFor}`,
      );
    }
    setData((prev) => ({ ...prev, lookingFor: validLookingFor }));
  }, []);

  const setLocation = useCallback(
    (location: Partial<OnboardingData["location"]>) => {
      setData((prev) => ({
        ...prev,
        location: { ...prev.location, ...location },
      }));
    },
    [],
  );

  const addPhoto = useCallback((photoUri: string) => {
    setData((prev) => ({
      ...prev,
      photos: [...(prev.photos || []), photoUri],
    }));
  }, []);

  const removePhoto = useCallback((index: number) => {
    setData((prev) => ({
      ...prev,
      photos: prev.photos?.filter((_, i) => i !== index) || [],
    }));
  }, []);

  const reorderPhotos = useCallback((photos: string[]) => {
    setData((prev) => ({ ...prev, photos }));
  }, []);

  const setPrompt = useCallback((promptId: string, answer: string) => {
    setData((prev) => {
      const prompts = prev.prompts || [];
      const existingIndex = prompts.findIndex((p) => p.promptId === promptId);

      if (existingIndex >= 0) {
        prompts[existingIndex] = { promptId, answer };
      } else {
        prompts.push({ promptId, answer });
      }

      return { ...prev, prompts: [...prompts] };
    });
  }, []);

  const removePrompt = useCallback((promptId: string) => {
    setData((prev) => ({
      ...prev,
      prompts: prev.prompts?.filter((p) => p.promptId !== promptId) || [],
    }));
  }, []);

  const setInterests = useCallback((interests: string[]) => {
    // Validate interests - they can be either names or numeric IDs
    const validInterests = interests.filter((interest) => {
      // Check if it's a valid numeric ID
      if (/^\d+$/.test(interest)) {
        const numId = parseInt(interest);
        return INTERESTS_REVERSE_MAP[numId] !== undefined;
      }
      // Check if it's a valid interest name
      return INTERESTS_MAP[interest] !== undefined;
    });

    if (validInterests.length !== interests.length) {
      const invalid = interests.filter((i) => !validInterests.includes(i));
      console.warn(`Invalid interests detected: ${invalid.join(", ")}`);
    }

    setData((prev) => ({ ...prev, interests: validInterests }));
  }, []);

  const updateLifestyle = useCallback(
    (lifestyle: Partial<OnboardingData["lifestyle"]>) => {
      setData((prev) => ({
        ...prev,
        lifestyle: { ...prev.lifestyle, ...lifestyle },
      }));
    },
    [],
  );

  const setNotifications = useCallback((notificationsEnabled: boolean) => {
    setData((prev) => ({ ...prev, notificationsEnabled }));
  }, []);

  // Completion
  const completeOnboarding = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Get the current user
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("No authenticated user");

      // Do a final save to ensure all data is persisted
      await saveData();

      // Mark onboarding as complete in the progress tracker
      const { error: completeError } = await supabase.rpc(
        "complete_onboarding",
      );

      if (completeError) {
        console.error("Failed to mark onboarding complete:", completeError);
      }

      // Clear onboarding data from local storage
      await AsyncStorage.removeItem(STORAGE_KEY);

      setIsLoading(false);
    } catch (error) {
      console.error("Failed to complete onboarding:", error);
      setIsLoading(false);
      setError(
        error instanceof Error
          ? error.message
          : "Failed to complete onboarding",
      );
      throw error;
    }
  }, [data, saveData]);

  const resetOnboarding = useCallback(async () => {
    setCurrentStep(0);
    setCompletedSteps([]);
    setData({});
    setIsLoading(false);
    setError(null);

    // Clear from local storage
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error("Failed to clear local storage:", error);
    }

    // Clear from database progress tracker only
    // Don't clear profile data as that would lose user information
    try {
      await supabase.rpc("clear_onboarding_progress");
    } catch (error) {
      console.error("Failed to clear database progress:", error);
    }
  }, []);

  // Validation
  const isStepValid = useCallback(
    (step: string) => {
      switch (step) {
        case "first-name":
          return !!data.firstName && data.firstName.length >= 2;
        case "birthday":
          return !!data.birthday && data.birthday < new Date();
        case "gender":
          return !!data.gender;
        case "looking-for":
          return !!data.lookingFor;
        case "location":
          return !!data.location?.city || !!data.location?.latitude;
        case "photos":
          return (data.photos?.length || 0) >= MINIMUM_PHOTOS;
        case "prompts":
          return (data.prompts?.length || 0) >= MINIMUM_PROMPTS;
        case "interests":
          return (data.interests?.length || 0) >= MINIMUM_INTERESTS;
        default:
          return true;
      }
    },
    [data],
  );

  const getStepErrors = useCallback(
    (step: string) => {
      const errors: string[] = [];

      switch (step) {
        case "first-name":
          if (!data.firstName) errors.push("First name is required");
          else if (data.firstName.length < 2)
            errors.push("First name must be at least 2 characters");
          break;
        case "birthday":
          if (!data.birthday) errors.push("Birthday is required");
          else {
            const age = Math.floor(
              (Date.now() - data.birthday.getTime()) /
                (365.25 * 24 * 60 * 60 * 1000),
            );
            if (age < 18) errors.push("You must be at least 18 years old");
            if (age > 100) errors.push("Please enter a valid birthday");
          }
          break;
        case "gender":
          if (!data.gender) errors.push("Please select your gender");
          break;
        case "looking-for":
          if (!data.lookingFor)
            errors.push("Please select what you're looking for");
          break;
        case "location":
          if (!data.location?.city && !data.location?.latitude) {
            errors.push("Please set your location");
          }
          break;
        case "photos":
          const photoCount = data.photos?.length || 0;
          if (photoCount < MINIMUM_PHOTOS) {
            errors.push(`Please add at least ${MINIMUM_PHOTOS} photos`);
          }
          break;
        case "prompts":
          const promptCount = data.prompts?.length || 0;
          if (promptCount < MINIMUM_PROMPTS) {
            errors.push(`Please answer at least ${MINIMUM_PROMPTS} prompt`);
          }
          break;
        case "interests":
          const interestCount = data.interests?.length || 0;
          if (interestCount < MINIMUM_INTERESTS) {
            errors.push(
              `Please select at least ${MINIMUM_INTERESTS} interests`,
            );
          }
          break;
      }

      return errors;
    },
    [data],
  );

  // Utilities
  const goBack = useCallback(() => {
    previousStep();
  }, [previousStep]);

  const skipStep = useCallback(() => {
    const currentStepName = ONBOARDING_STEPS[currentStep];

    if (!REQUIRED_STEPS.includes(currentStepName)) {
      nextStep();
    }
  }, [currentStep, nextStep]);

  // Function to find and navigate to the next incomplete step
  const navigateToNextIncompleteStep = useCallback(() => {
    // First, check if we're already at a high step number indicating near completion
    if (currentStep >= 12) {
      console.log(
        "Already at or near completion step, navigating to completion",
      );
      router.replace("/onboarding/completion");
      return true;
    }

    // Find the first required step that hasn't been completed
    for (let i = 0; i < ONBOARDING_STEPS.length; i++) {
      const stepName = ONBOARDING_STEPS[i];

      // Skip welcome and completion steps
      if (stepName === "welcome" || stepName === "completion") {
        continue;
      }

      // Check if this step is required and not valid
      if (REQUIRED_STEPS.includes(stepName) && !isStepValid(stepName)) {
        console.log(
          `Found incomplete required step: ${stepName} at index ${i}`,
        );
        setCurrentStep(i);

        // Navigate to the step
        if (i < ONBOARDING_ROUTES.length) {
          const route = ONBOARDING_ROUTES[i];
          console.log(`Navigating to incomplete step: ${route}`);
          router.replace(route);
          return true;
        }
      }
    }

    // Check if all required steps are valid
    const allRequiredValid = REQUIRED_STEPS.every((step) => isStepValid(step));

    if (allRequiredValid) {
      // All required steps are valid, user can go to completion
      console.log("All required steps valid, navigating to completion");
      const completionIndex = ONBOARDING_STEPS.indexOf("completion");
      if (completionIndex >= 0) {
        setCurrentStep(completionIndex);
        router.replace("/onboarding/completion");
        return true;
      }
    }

    // If we get here, something went wrong - default to first step after welcome
    console.log("Fallback: navigating to first-name");
    setCurrentStep(1);
    router.replace("/onboarding/first-name");
    return true;
  }, [currentStep, router, isStepValid]);

  const clearSaveError = useCallback((field: string) => {
    setSaveErrors((prev) => {
      const { [field]: _, ...rest } = prev;
      return rest;
    });
  }, []);

  const getMissingData = useCallback(() => {
    const missing: { field: string; message: string }[] = [];

    // Check required fields
    if (!data.firstName || data.firstName.trim().length < 2) {
      missing.push({
        field: "firstName",
        message: "First name is required (at least 2 characters)",
      });
    }

    if (!data.birthday) {
      missing.push({
        field: "birthday",
        message: "Birthday is required",
      });
    }

    if (!data.gender) {
      missing.push({
        field: "gender",
        message: "Gender selection is required",
      });
    }

    if (!data.lookingFor) {
      missing.push({
        field: "lookingFor",
        message: "Looking for preference is required",
      });
    }

    if (!data.location?.city && !data.location?.latitude) {
      missing.push({
        field: "location",
        message: "Location is required",
      });
    }

    if (!data.photos || data.photos.length < MINIMUM_PHOTOS) {
      missing.push({
        field: "photos",
        message: `At least ${MINIMUM_PHOTOS} photos are required (current: ${data.photos?.length || 0})`,
      });
    }

    if (!data.prompts || data.prompts.length < MINIMUM_PROMPTS) {
      missing.push({
        field: "prompts",
        message: `At least ${MINIMUM_PROMPTS} prompt must be answered (current: ${data.prompts?.length || 0})`,
      });
    }

    if (!data.interests || data.interests.length < MINIMUM_INTERESTS) {
      missing.push({
        field: "interests",
        message: `At least ${MINIMUM_INTERESTS} interests must be selected (current: ${data.interests?.length || 0})`,
      });
    }

    // Check optional but recommended fields
    if (!data.pronouns) {
      missing.push({
        field: "pronouns",
        message: "Pronouns help others address you correctly (optional)",
      });
    }

    if (!data.sexualOrientation || data.sexualOrientation.length === 0) {
      missing.push({
        field: "sexualOrientation",
        message: "Sexual orientation helps with better matches (optional)",
      });
    }

    if (!data.lifestyle || Object.keys(data.lifestyle).length === 0) {
      missing.push({
        field: "lifestyle",
        message:
          "Lifestyle preferences help find compatible matches (optional)",
      });
    }

    return missing;
  }, [data]);

  const value: OnboardingContextType = {
    currentStep,
    totalSteps,
    completedSteps,
    data,
    isLoading,
    error,
    saveErrors,
    clearSaveError,
    canGoBack,
    canGoNext,
    nextStep,
    previousStep,
    goToStep,
    updateData,
    setFirstName,
    setBirthday,
    setGender,
    setPronouns,
    setSexualOrientation,
    setLookingFor,
    setLocation,
    addPhoto,
    removePhoto,
    reorderPhotos,
    setPrompt,
    removePrompt,
    setInterests,
    updateLifestyle,
    setNotifications,
    completeOnboarding,
    resetOnboarding,
    isStepValid,
    getStepErrors,
    goBack,
    skipStep,
    getMissingData,
    navigateToNextIncompleteStep,
  };

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
};

export const useOnboardingStore = () => {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error(
      "useOnboardingStore must be used within OnboardingProvider",
    );
  }
  return context;
};

// Export logger for external use
export { onboardingLogger, printOnboardingSummary, exportOnboardingLogs };
