import { PrivateProfile } from "@/api/my-profile/types";
import { age } from "@/utils/age";

export const essentials = [
  {
    title: "Name",
    getValue: (profile: PrivateProfile) => {
      return profile?.first_name || "None";
    },
    route: "/profile/name",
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
    title: "Gender",
    getValue: (profile: PrivateProfile) => {
      return profile?.gender?.name || "None";
    },
    route: "/profile/gender",
  },
  {
    title: "Pronouns",
    getValue: (profile: PrivateProfile) => {
      return (
        profile?.pronouns.map((pronoun) => pronoun.name).join(", ") || "None"
      );
    },
    route: "/profile/pronouns",
  },
  {
    title: "Sexuality",
    getValue: (profile: PrivateProfile) => {
      return profile?.sexuality?.name || "None";
    },
    route: "/profile/sexuality",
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
];
