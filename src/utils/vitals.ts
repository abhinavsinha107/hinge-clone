import { PrivateProfile } from "@/api/my-profile/types";
import { age } from "@/utils/age";

export const vitals = [
  {
    title: "Name",
    getValue: (profile: PrivateProfile) => {
      return profile?.first_name || "None";
    },
    route: "/profile/name",
  },
  {
    title: "Job Title",
    getValue: (profile: PrivateProfile) => {
      return (
        (profile as any)?.job_title?.name ||
        (profile as any)?.job_title ||
        "None"
      );
    },
    route: "/profile/job-title",
  },
  {
    title: "Age",
    getValue: (profile: PrivateProfile) => {
      return profile?.dob ? age(profile?.dob) : "None";
    },
    route: "/profile/age",
  },
  {
    title: "Height",
    getValue: (profile: PrivateProfile) => {
      return profile?.height_cm ? profile?.height_cm + " cm" : "None";
    },
    route: "/profile/height",
  },
  {
    title: "Location",
    getValue: (profile: PrivateProfile) => {
      return profile?.neighborhood || "None";
    },
    route: "/profile/location",
  },
  {
    title: "Ethnicity",
    getValue: (profile: PrivateProfile) => {
      return (
        profile?.ethnicities.map((ethnicity) => ethnicity.name).join(", ") ||
        "None"
      );
    },
    route: "/profile/ethnicity",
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
    title: "Covid Vaccine",
    getValue: (profile: PrivateProfile) => {
      return profile?.covid_vaccine?.name || "None";
    },
    route: "/profile/covid-vaccine",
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
    title: "Physical Activity",
    getValue: (profile: PrivateProfile) => {
      // supports relation or plain string
      return (
        (profile as any)?.activity_level?.name ||
        (profile as any)?.activity_level ||
        "None"
      );
    },
    route: "/profile/activity-level",
  },
  {
    title: "Education Level",
    getValue: (profile: PrivateProfile) => {
      return (
        (profile as any)?.education_level?.name ||
        (profile as any)?.education ||
        "None"
      );
    },
    route: "/profile/education-level",
  },
  {
    title: "Alcohol Consumption",
    getValue: (profile: PrivateProfile) => {
      return (
        (profile as any)?.alcohol?.name ||
        (profile as any)?.alcohol ||
        "None"
      );
    },
    route: "/profile/alcohol",
  },
  {
    title: "Smoking",
    getValue: (profile: PrivateProfile) => {
      return (
        (profile as any)?.smoking?.name ||
        (profile as any)?.smoking ||
        "None"
      );
    },
    route: "/profile/smoking",
  },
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
    title: "Bio",
    getValue: (profile: PrivateProfile) => {
      return profile.bio || "Add your story";
    },
    route: "/profile/bio",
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
