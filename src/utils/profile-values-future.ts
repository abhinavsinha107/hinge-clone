import { PrivateProfile } from "@/api/my-profile/types";

export const valuesFuture = [
  {
    title: "What I'm Looking For",
    getValue: (profile: PrivateProfile) => {
      return (
        (profile as any)?.looking_for?.name ||
        (profile as any)?.looking_for ||
        "None"
      );
    },
    route: "/profile/looking-for",
  },
  {
    title: "I'm interested in",
    getValue: (profile: PrivateProfile) => {
      return (
        profile?.gender_preferences.map((gender) => gender.name).join(", ") ||
        "Everyone"
      );
    },
    route: "/profile/gender-preferences",
  },
  {
    title: "Children",
    getValue: (profile: PrivateProfile) => {
      return profile?.children?.name || "None";
    },
    route: "/profile/children",
  },
  {
    title: "Family Plans",
    getValue: (profile: PrivateProfile) => {
      return profile?.family_plan?.name || "None";
    },
    route: "/profile/family-plans",
  },
  {
    title: "Religion",
    getValue: (profile: PrivateProfile) => {
      return (
        (profile as any)?.religion?.name ||
        (profile as any)?.religion ||
        "None"
      );
    },
    route: "/profile/religion",
  },
  {
    title: "Political Orientation",
    getValue: (profile: PrivateProfile) => {
      return (
        (profile as any)?.political_orientation?.name ||
        (profile as any)?.political_orientation ||
        "Private"
      );
    },
    route: "/profile/political-orientation",
  },
  {
    title: "Causes I Care About",
    getValue: (profile: PrivateProfile) => {
      const count = profile.causes?.length || 0;
      return count > 0 ? `${count} causes` : "Add causes";
    },
    route: "/profile/causes",
  },
  {
    title: "Qualities I Value",
    getValue: (profile: PrivateProfile) => {
      const count = profile.qualities?.length || 0;
      return count > 0 ? `${count} qualities` : "Add qualities";
    },
    route: "/profile/qualities",
  },
];
