import { PrivateProfile } from "@/api/my-profile/types";

export const lifestyle = [
  {
    title: "Physical Activity",
    getValue: (profile: PrivateProfile) => {
      return (
        (profile as any)?.activity_level?.name ||
        (profile as any)?.activity_level ||
        "None"
      );
    },
    route: "/profile/activity-level",
  },
  {
    title: "Alcohol Consumption",
    getValue: (profile: PrivateProfile) => {
      return (
        (profile as any)?.alcohol?.name || (profile as any)?.alcohol || "None"
      );
    },
    route: "/profile/alcohol",
  },
  {
    title: "Smoking",
    getValue: (profile: PrivateProfile) => {
      return (
        (profile as any)?.smoking?.name || (profile as any)?.smoking || "None"
      );
    },
    route: "/profile/smoking",
  },
  {
    title: "Pets",
    getValue: (profile: PrivateProfile) => {
      return profile?.pets.map((pet) => pet.name).join(", ") || "None";
    },
    route: "/profile/pets",
  },
  {
    title: "Zodiac Sign",
    getValue: (profile: PrivateProfile) => {
      return profile?.zodiac_sign?.name || "None";
    },
    route: "/profile/zodiac-sign",
  },
  {
    title: "Covid Vaccine",
    getValue: (profile: PrivateProfile) => {
      return profile?.covid_vaccine?.name || "None";
    },
    route: "/profile/covid-vaccine",
  },
  {
    title: "Interests",
    getValue: (profile: PrivateProfile) => {
      const count = profile.interests?.length || 0;
      return count > 0 ? `${count} interests` : "Add interests";
    },
    route: "/profile/interests",
  },
  {
    title: "Bio",
    getValue: (profile: PrivateProfile) => {
      return profile.bio || "Add your story";
    },
    route: "/profile/bio",
  },
  {
    title: "Opening Moves",
    getValue: (profile: PrivateProfile) => {
      const moves = (profile as any)?.opening_moves;
      if (moves && Array.isArray(moves)) {
        const count = moves.length;
        return count > 0
          ? `${count} conversation starter${count > 1 ? "s" : ""}`
          : "Add opening lines";
      }
      return "Add opening lines";
    },
    route: "/profile/opening-moves",
  },
];
