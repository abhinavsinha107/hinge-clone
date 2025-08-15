import { PrivateProfile } from "@/api/my-profile/types";

export const datingPreferences = [
  {
    title: "I'm interested in",
    getValue: (profile: PrivateProfile) => {
      return (
        profile?.gender_preferences?.map((gender) => gender.name).join(", ") ||
        "Everyone"
      );
    },
    route: "/preferences/gender",
    description: "Who would you like to meet?",
    required: true,
  },
  {
    title: "Age Range",
    getValue: (profile: PrivateProfile) => {
      if (profile?.min_age && profile?.max_age) {
        return `${profile.min_age} - ${profile.max_age} years`;
      }
      return "Set age range";
    },
    route: "/preferences/age",
    description: "Your preferred age range for matches",
    required: true,
  },
  {
    title: "Maximum Distance",
    getValue: (profile: PrivateProfile) => {
      if (profile?.max_distance_km && profile.max_distance_km > 0) {
        return `${profile.max_distance_km} km`;
      }
      return "Set distance";
    },
    route: "/preferences/distance",
    description: "How far you're willing to travel",
    required: true,
  },
  {
    title: "My Neighborhood",
    getValue: (profile: PrivateProfile) => {
      return profile?.neighborhood || "Set location";
    },
    route: "/preferences/neighborhood",
    description: "Your current location for matching",
    required: true,
  },
  {
    title: "Ethnicity Preferences",
    getValue: (profile: PrivateProfile) => {
      if (
        profile?.ethnicity_preferences &&
        profile.ethnicity_preferences.length > 0
      ) {
        const ethnicities = profile.ethnicity_preferences.map((e) => e.name);
        if (ethnicities.length > 3) {
          return `${ethnicities.slice(0, 3).join(", ")} +${ethnicities.length - 3}`;
        }
        return ethnicities.join(", ");
      }
      return "Open to all";
    },
    route: "/preferences/ethnicity",
    description: "Your ethnicity preferences (optional)",
    required: false,
  },
  {
    title: "Qualities I Appreciate",
    getValue: (profile: PrivateProfile) => {
      const qualities = (profile as any)?.qualities_appreciate;
      if (qualities && Array.isArray(qualities)) {
        const names = qualities.map((q: any) => q.name || q).slice(0, 3);
        return names.length > 0 ? names.join(", ") : "Select qualities";
      }
      return "Select qualities";
    },
    route: "/profile/qualities-appreciate",
    description: "Key qualities you're looking for in a match",
    required: false,
  },
];
