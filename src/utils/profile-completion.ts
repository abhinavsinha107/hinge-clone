import { PrivateProfile } from "@/api/my-profile/types";

/**
 * Calculates profile completion percentage based on filled fields
 * Returns a value between 0 and 100
 */
export function calculateProfileCompletion(
  profile: PrivateProfile | null,
): number {
  if (!profile) return 0;

  const fields = [
    // CRITICAL - Absolutely essential (weight 5)
    { key: "first_name", weight: 5, value: profile.first_name },
    { key: "dob", weight: 5, value: profile.dob },
    { key: "gender", weight: 5, value: profile.gender },
    {
      key: "photos_min",
      weight: 5,
      value: profile.photos?.length >= 1 ? profile.photos : null,
    }, // At least 1 photo

    // VERY IMPORTANT - Significantly improve matching (weight 4)
    {
      key: "answers_min",
      weight: 4,
      value: profile.answers?.length >= 1 ? profile.answers : null,
    }, // At least 1 answer
    {
      key: "bio",
      weight: 4,
      value: profile.bio && profile.bio.length >= 10 ? profile.bio : null,
    }, // Meaningful bio
    { key: "looking_for", weight: 4, value: profile.looking_for },
    {
      key: "gender_preferences",
      weight: 4,
      value:
        profile.gender_preferences?.length > 0
          ? profile.gender_preferences
          : null,
    },

    // IMPORTANT - Key profile information (weight 3)
    { key: "height_cm", weight: 3, value: profile.height_cm },
    { key: "neighborhood", weight: 3, value: profile.neighborhood },
    { key: "job_title", weight: 3, value: profile.job_title },
    { key: "education_level", weight: 3, value: profile.education_level },
    {
      key: "interests",
      weight: 3,
      value: profile.interests?.length >= 3 ? profile.interests : null,
    }, // At least 3 interests
    {
      key: "photos_extra",
      weight: 3,
      value: profile.photos?.length >= 3 ? profile.photos : null,
    }, // Bonus for 3+ photos
    {
      key: "answers_extra",
      weight: 3,
      value: profile.answers?.length >= 2 ? profile.answers : null,
    }, // Bonus for 2+ answers

    // MODERATELY IMPORTANT - Adds personality and detail (weight 2)
    { key: "sexuality", weight: 2, value: profile.sexuality },
    {
      key: "ethnicities",
      weight: 2,
      value: profile.ethnicities?.length > 0 ? profile.ethnicities : null,
    },
    { key: "family_plan", weight: 2, value: profile.family_plan },
    { key: "children", weight: 2, value: profile.children },
    { key: "activity_level", weight: 2, value: profile.activity_level },
    { key: "alcohol", weight: 2, value: profile.alcohol },
    { key: "smoking", weight: 2, value: profile.smoking },
    { key: "religion", weight: 2, value: profile.religion },
    {
      key: "political_orientation",
      weight: 2,
      value: profile.political_orientation,
    },
    {
      key: "causes",
      weight: 2,
      value: profile.causes?.length > 0 ? profile.causes : null,
    },
    {
      key: "qualities",
      weight: 2,
      value: profile.qualities?.length > 0 ? profile.qualities : null,
    },
    {
      key: "photos_complete",
      weight: 2,
      value: profile.photos?.length >= 6 ? profile.photos : null,
    }, // Bonus for full 6 photos
    {
      key: "answers_complete",
      weight: 2,
      value: profile.answers?.length >= 3 ? profile.answers : null,
    }, // Bonus for full 3 answers

    // NICE TO HAVE - Additional details (weight 1)
    { key: "last_name", weight: 1, value: profile.last_name },
    { key: "phone", weight: 1, value: profile.phone },
    { key: "zodiac_sign", weight: 1, value: profile.zodiac_sign },
    { key: "covid_vaccine", weight: 1, value: profile.covid_vaccine },
    {
      key: "pets",
      weight: 1,
      value: profile.pets?.length > 0 ? profile.pets : null,
    },
    {
      key: "pronouns",
      weight: 1,
      value: profile.pronouns?.length > 0 ? profile.pronouns : null,
    },
    {
      key: "ethnicity_preferences",
      weight: 1,
      value:
        profile.ethnicity_preferences?.length > 0
          ? profile.ethnicity_preferences
          : null,
    },
    { key: "favorite_interest", weight: 1, value: profile.favorite_interest },
    {
      key: "max_distance_km",
      weight: 1,
      value:
        profile.max_distance_km && profile.max_distance_km > 0
          ? profile.max_distance_km
          : null,
    },
    {
      key: "min_age",
      weight: 1,
      value: profile.min_age && profile.min_age >= 18 ? profile.min_age : null,
    },
    {
      key: "max_age",
      weight: 1,
      value:
        profile.max_age && profile.max_age > profile.min_age
          ? profile.max_age
          : null,
    },
    {
      key: "interests_extra",
      weight: 1,
      value: profile.interests?.length >= 5 ? profile.interests : null,
    }, // Bonus for 5+ interests
  ];

  const totalWeight = fields.reduce((sum, field) => sum + field.weight, 0);
  const filledWeight = fields.reduce((sum, field) => {
    const isFilled =
      field.value !== null && field.value !== undefined && field.value !== "";
    return sum + (isFilled ? field.weight : 0);
  }, 0);

  return Math.round((filledWeight / totalWeight) * 100);
}

/**
 * Gets profile completion details with field-by-field breakdown
 */
export function getProfileCompletionDetails(profile: PrivateProfile | null) {
  if (!profile) {
    return {
      percentage: 0,
      missingFields: [],
      filledFields: [],
      totalFields: 0,
      sections: {},
    };
  }

  const fieldChecks = [
    // Basic Information
    {
      name: "First Name",
      key: "first_name",
      value: profile.first_name,
      required: true,
      section: "basic",
    },
    {
      name: "Last Name",
      key: "last_name",
      value: profile.last_name,
      required: false,
      section: "basic",
    },
    {
      name: "Date of Birth",
      key: "dob",
      value: profile.dob,
      required: true,
      section: "basic",
    },
    {
      name: "Phone",
      key: "phone",
      value: profile.phone,
      required: false,
      section: "basic",
    },

    // Physical & Location
    {
      name: "Height",
      key: "height_cm",
      value: profile.height_cm,
      required: true,
      section: "physical",
    },
    {
      name: "Location",
      key: "neighborhood",
      value: profile.neighborhood,
      required: true,
      section: "physical",
    },

    // Identity
    {
      name: "Gender",
      key: "gender",
      value: profile.gender,
      required: true,
      section: "identity",
    },
    {
      name: "Sexuality",
      key: "sexuality",
      value: profile.sexuality,
      required: true,
      section: "identity",
    },
    {
      name: "Pronouns",
      key: "pronouns",
      value: profile.pronouns?.length > 0 ? profile.pronouns : null,
      required: false,
      section: "identity",
    },
    {
      name: "Ethnicities",
      key: "ethnicities",
      value: profile.ethnicities?.length > 0 ? profile.ethnicities : null,
      required: false,
      section: "identity",
    },

    // Lifestyle
    {
      name: "Activity Level",
      key: "activity_level",
      value: profile.activity_level,
      required: false,
      section: "lifestyle",
    },
    {
      name: "Alcohol",
      key: "alcohol",
      value: profile.alcohol,
      required: false,
      section: "lifestyle",
    },
    {
      name: "Smoking",
      key: "smoking",
      value: profile.smoking,
      required: false,
      section: "lifestyle",
    },
    {
      name: "Pets",
      key: "pets",
      value: profile.pets?.length > 0 ? profile.pets : null,
      required: false,
      section: "lifestyle",
    },
    {
      name: "Zodiac Sign",
      key: "zodiac_sign",
      value: profile.zodiac_sign,
      required: false,
      section: "lifestyle",
    },
    {
      name: "COVID Vaccine",
      key: "covid_vaccine",
      value: profile.covid_vaccine,
      required: false,
      section: "lifestyle",
    },

    // Career & Education
    {
      name: "Job Title",
      key: "job_title",
      value: profile.job_title,
      required: false,
      section: "career",
    },
    {
      name: "Education Level",
      key: "education_level",
      value: profile.education_level,
      required: false,
      section: "career",
    },

    // Family & Relationships
    {
      name: "Children",
      key: "children",
      value: profile.children,
      required: false,
      section: "family",
    },
    {
      name: "Family Plans",
      key: "family_plan",
      value: profile.family_plan,
      required: false,
      section: "family",
    },
    {
      name: "Looking For",
      key: "looking_for",
      value: profile.looking_for,
      required: true,
      section: "family",
    },

    // Values & Beliefs
    {
      name: "Religion",
      key: "religion",
      value: profile.religion,
      required: false,
      section: "values",
    },
    {
      name: "Political Orientation",
      key: "political_orientation",
      value: profile.political_orientation,
      required: false,
      section: "values",
    },
    {
      name: "Causes",
      key: "causes",
      value: profile.causes?.length > 0 ? profile.causes : null,
      required: false,
      section: "values",
    },

    // Personal Expression
    {
      name: "Bio",
      key: "bio",
      value: profile.bio && profile.bio.length >= 10 ? profile.bio : null,
      required: false,
      section: "expression",
    },
    {
      name: "Interests",
      key: "interests",
      value: profile.interests?.length > 0 ? profile.interests : null,
      required: false,
      section: "expression",
    },
    {
      name: "Favorite Interest",
      key: "favorite_interest",
      value: profile.favorite_interest,
      required: false,
      section: "expression",
    },
    {
      name: "Qualities",
      key: "qualities",
      value: profile.qualities?.length > 0 ? profile.qualities : null,
      required: false,
      section: "expression",
    },

    // Preferences
    {
      name: "Gender Preferences",
      key: "gender_preferences",
      value:
        profile.gender_preferences?.length > 0
          ? profile.gender_preferences
          : null,
      required: true,
      section: "preferences",
    },
    {
      name: "Ethnicity Preferences",
      key: "ethnicity_preferences",
      value:
        profile.ethnicity_preferences?.length > 0
          ? profile.ethnicity_preferences
          : null,
      required: false,
      section: "preferences",
    },
    {
      name: "Age Range",
      key: "age_range",
      value:
        profile.min_age >= 18 && profile.max_age > profile.min_age
          ? { min: profile.min_age, max: profile.max_age }
          : null,
      required: true,
      section: "preferences",
    },
    {
      name: "Distance Range",
      key: "max_distance_km",
      value: profile.max_distance_km > 0 ? profile.max_distance_km : null,
      required: true,
      section: "preferences",
    },

    // Media & Content
    {
      name: "Photos",
      key: "photos",
      value: profile.photos?.length > 0 ? profile.photos : null,
      required: true,
      section: "media",
    },
    {
      name: "Profile Answers",
      key: "answers",
      value: profile.answers?.length > 0 ? profile.answers : null,
      required: false,
      section: "media",
    },
  ];

  const filledFields = fieldChecks.filter((field) => {
    const isFilled =
      field.value !== null && field.value !== undefined && field.value !== "";
    return isFilled;
  });

  const missingFields = fieldChecks.filter((field) => {
    const isFilled =
      field.value !== null && field.value !== undefined && field.value !== "";
    return !isFilled;
  });

  const requiredFields = fieldChecks.filter((field) => field.required);
  const filledRequiredFields = requiredFields.filter((field) => {
    const isFilled =
      field.value !== null && field.value !== undefined && field.value !== "";
    return isFilled;
  });

  // Calculate section completion
  const sections: Record<
    string,
    { filled: number; total: number; percentage: number }
  > = {};
  fieldChecks.forEach((field) => {
    const section = (field as any).section || "other";
    if (!sections[section]) {
      sections[section] = { filled: 0, total: 0, percentage: 0 };
    }
    sections[section].total++;
    const isFilled =
      field.value !== null && field.value !== undefined && field.value !== "";
    if (isFilled) {
      sections[section].filled++;
    }
  });

  // Calculate section percentages
  Object.keys(sections).forEach((key) => {
    sections[key].percentage = Math.round(
      (sections[key].filled / sections[key].total) * 100,
    );
  });

  // Add special tracking for media completion
  const photoCount = profile.photos?.length || 0;
  const answerCount = profile.answers?.length || 0;
  const interestCount = profile.interests?.length || 0;

  return {
    percentage: calculateProfileCompletion(profile),
    missingFields: missingFields.map((f) => ({
      name: f.name,
      key: f.key,
      required: f.required,
      section: (f as any).section,
    })),
    filledFields: filledFields.map((f) => ({
      name: f.name,
      key: f.key,
      required: f.required,
      section: (f as any).section,
    })),
    totalFields: fieldChecks.length,
    requiredFieldsCompleted: filledRequiredFields.length,
    totalRequiredFields: requiredFields.length,
    isProfileComplete: filledRequiredFields.length === requiredFields.length,
    sections,
    mediaStatus: {
      photos: {
        current: photoCount,
        target: 6,
        percentage: Math.round((photoCount / 6) * 100),
      },
      answers: {
        current: answerCount,
        target: 3,
        percentage: Math.round((answerCount / 3) * 100),
      },
      interests: {
        current: interestCount,
        target: 5,
        percentage: Math.round((interestCount / 5) * 100),
      },
    },
  };
}

/**
 * Gets the next most important field to complete
 */
export function getNextFieldToComplete(
  profile: PrivateProfile | null,
): string | null {
  if (!profile) return "first_name";

  const details = getProfileCompletionDetails(profile);
  const missingRequired = details.missingFields.filter((f) => f.required);

  // First priority: Critical missing required fields
  if (missingRequired.length > 0) {
    // Order by importance
    const criticalOrder = [
      "photos",
      "first_name",
      "dob",
      "gender",
      "looking_for",
      "gender_preferences",
    ];
    for (const critical of criticalOrder) {
      const found = missingRequired.find((f) => f.key === critical);
      if (found) return found.key;
    }
    return missingRequired[0].key;
  }

  // Second priority: High-value optional fields
  const missingOptional = details.missingFields.filter((f) => !f.required);
  if (missingOptional.length > 0) {
    // Check media completion first
    if (profile.photos && profile.photos.length < 3) return "photos";
    if (!profile.answers || profile.answers.length === 0) return "answers";
    if (!profile.bio || profile.bio.length < 10) return "bio";

    // Then check important profile fields
    const priorityFields = [
      "job_title",
      "education_level",
      "interests",
      "height_cm",
      "activity_level",
      "family_plan",
      "children",
      "alcohol",
      "smoking",
      "causes",
      "qualities",
      "religion",
      "political_orientation",
    ];

    for (const priority of priorityFields) {
      const found = missingOptional.find((f) => f.key === priority);
      if (found) return found.key;
    }

    return missingOptional[0].key;
  }

  return null; // Profile is complete
}

/**
 * Get profile strength indicator (beyond just completion percentage)
 */
export function getProfileStrength(profile: PrivateProfile | null): {
  level: "weak" | "fair" | "good" | "strong" | "excellent";
  score: number;
  tips: string[];
} {
  if (!profile) {
    return {
      level: "weak",
      score: 0,
      tips: ["Create your profile to get started"],
    };
  }

  let score = 0;
  const tips: string[] = [];

  // Photos (max 30 points)
  const photoCount = profile.photos?.length || 0;
  if (photoCount >= 6) score += 30;
  else if (photoCount >= 4) score += 20;
  else if (photoCount >= 2) score += 10;
  else if (photoCount >= 1) score += 5;
  else
    tips.push(
      `Add ${6 - photoCount} more photo${6 - photoCount > 1 ? "s" : ""} to improve your profile`,
    );

  // Answers (max 20 points)
  const answerCount = profile.answers?.length || 0;
  if (answerCount >= 3) score += 20;
  else if (answerCount >= 2) score += 13;
  else if (answerCount >= 1) score += 7;
  else
    tips.push(
      `Add ${3 - answerCount} more answer${3 - answerCount > 1 ? "s" : ""} to showcase your personality`,
    );

  // Bio (max 15 points)
  const bioLength = profile.bio?.length || 0;
  if (bioLength >= 100) score += 15;
  else if (bioLength >= 50) score += 10;
  else if (bioLength >= 20) score += 5;
  else tips.push("Write a longer bio to tell your story");

  // Interests (max 10 points)
  const interestCount = profile.interests?.length || 0;
  if (interestCount >= 5) score += 10;
  else if (interestCount >= 3) score += 6;
  else if (interestCount >= 1) score += 3;
  else tips.push("Add more interests to find better matches");

  // Profile details (max 25 points)
  const detailFields = [
    profile.job_title,
    profile.education_level,
    profile.height_cm,
    profile.activity_level,
    profile.alcohol,
    profile.smoking,
    profile.family_plan,
    profile.children,
    profile.looking_for,
    profile.religion,
    profile.political_orientation,
  ];
  const filledDetails = detailFields.filter(
    (f) => f !== null && f !== undefined,
  ).length;
  score += Math.round((filledDetails / detailFields.length) * 25);

  if (filledDetails < 8) {
    tips.push("Complete more profile details to help others know you better");
  }

  // Determine level
  let level: "weak" | "fair" | "good" | "strong" | "excellent";
  if (score >= 90) level = "excellent";
  else if (score >= 75) level = "strong";
  else if (score >= 60) level = "good";
  else if (score >= 40) level = "fair";
  else level = "weak";

  // Limit tips to top 3
  return { level, score, tips: tips.slice(0, 3) };
}
