import { PrivateProfile } from "@/api/my-profile/types";

/**
 * Calculates profile completion percentage based on filled fields
 * Returns a value between 0 and 100
 */
export function calculateProfileCompletion(profile: PrivateProfile | null): number {
  if (!profile) return 0;

  const fields = [
    // Basic info (higher weight)
    { key: 'first_name', weight: 2, value: profile.first_name },
    { key: 'last_name', weight: 1, value: profile.last_name },
    { key: 'dob', weight: 2, value: profile.dob },
    { key: 'height_cm', weight: 1, value: profile.height_cm },
    { key: 'neighborhood', weight: 2, value: profile.neighborhood },
    { key: 'gender', weight: 2, value: profile.gender },
    
    // Profile vitals (medium weight)
    { key: 'children', weight: 1, value: profile.children },
    { key: 'family_plan', weight: 1, value: profile.family_plan },
    { key: 'covid_vaccine', weight: 1, value: profile.covid_vaccine },
    { key: 'zodiac_sign', weight: 1, value: profile.zodiac_sign },
    { key: 'sexuality', weight: 1, value: profile.sexuality },
    
    // New vitals fields (medium weight)
    { key: 'activity_level', weight: 1, value: profile.activity_level },
    { key: 'education_level', weight: 1, value: profile.education_level },
    { key: 'alcohol', weight: 1, value: profile.alcohol },
    { key: 'smoking', weight: 1, value: profile.smoking },
    { key: 'looking_for', weight: 2, value: profile.looking_for }, // Higher weight as it's important for matching
    { key: 'religion', weight: 1, value: profile.religion },
    { key: 'political_orientation', weight: 1, value: profile.political_orientation },
    { key: 'job_title', weight: 2, value: profile.job_title }, // Higher weight as it's important for profile identity
    
    // Enhanced profile fields (high weight for engagement)
    { key: 'bio', weight: 3, value: profile.bio }, // High weight as it's personal expression
    { key: 'interests', weight: 2, value: profile.interests?.length > 0 ? profile.interests : null },
    { key: 'favorite_interest', weight: 1, value: profile.favorite_interest },
    { key: 'causes', weight: 2, value: profile.causes?.length > 0 ? profile.causes : null },
    { key: 'qualities', weight: 2, value: profile.qualities?.length > 0 ? profile.qualities : null },
    
    // Arrays (medium weight)
    { key: 'ethnicities', weight: 1, value: profile.ethnicities?.length > 0 ? profile.ethnicities : null },
    { key: 'pets', weight: 1, value: profile.pets?.length > 0 ? profile.pets : null },
    { key: 'pronouns', weight: 1, value: profile.pronouns?.length > 0 ? profile.pronouns : null },
    { key: 'gender_preferences', weight: 2, value: profile.gender_preferences?.length > 0 ? profile.gender_preferences : null },
    { key: 'ethnicity_preferences', weight: 1, value: profile.ethnicity_preferences?.length > 0 ? profile.ethnicity_preferences : null },
    
    // Content (higher weight)
    { key: 'photos', weight: 3, value: profile.photos?.length > 0 ? profile.photos : null },
    { key: 'answers', weight: 2, value: profile.answers?.length > 0 ? profile.answers : null },
  ];

  const totalWeight = fields.reduce((sum, field) => sum + field.weight, 0);
  const filledWeight = fields.reduce((sum, field) => {
    const isFilled = field.value !== null && field.value !== undefined && field.value !== '';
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
    };
  }

  const fieldChecks = [
    { name: 'First Name', key: 'first_name', value: profile.first_name, required: true },
    { name: 'Last Name', key: 'last_name', value: profile.last_name, required: false },
    { name: 'Date of Birth', key: 'dob', value: profile.dob, required: true },
    { name: 'Height', key: 'height_cm', value: profile.height_cm, required: true },
    { name: 'Location', key: 'neighborhood', value: profile.neighborhood, required: true },
    { name: 'Gender', key: 'gender', value: profile.gender, required: true },
    { name: 'Children', key: 'children', value: profile.children, required: false },
    { name: 'Family Plans', key: 'family_plan', value: profile.family_plan, required: false },
    { name: 'COVID Vaccine', key: 'covid_vaccine', value: profile.covid_vaccine, required: false },
    { name: 'Zodiac Sign', key: 'zodiac_sign', value: profile.zodiac_sign, required: false },
    { name: 'Sexuality', key: 'sexuality', value: profile.sexuality, required: true },
    { name: 'Activity Level', key: 'activity_level', value: profile.activity_level, required: false },
    { name: 'Education Level', key: 'education_level', value: profile.education_level, required: false },
    { name: 'Alcohol', key: 'alcohol', value: profile.alcohol, required: false },
    { name: 'Smoking', key: 'smoking', value: profile.smoking, required: false },
    { name: 'Looking For', key: 'looking_for', value: profile.looking_for, required: true },
    { name: 'Religion', key: 'religion', value: profile.religion, required: false },
    { name: 'Political Orientation', key: 'political_orientation', value: profile.political_orientation, required: false },
    { name: 'Job Title', key: 'job_title', value: profile.job_title, required: false },
    { name: 'Ethnicities', key: 'ethnicities', value: profile.ethnicities?.length > 0 ? profile.ethnicities : null, required: false },
    { name: 'Pets', key: 'pets', value: profile.pets?.length > 0 ? profile.pets : null, required: false },
    { name: 'Pronouns', key: 'pronouns', value: profile.pronouns?.length > 0 ? profile.pronouns : null, required: false },
    { name: 'Gender Preferences', key: 'gender_preferences', value: profile.gender_preferences?.length > 0 ? profile.gender_preferences : null, required: true },
    { name: 'Ethnicity Preferences', key: 'ethnicity_preferences', value: profile.ethnicity_preferences?.length > 0 ? profile.ethnicity_preferences : null, required: false },
    { name: 'Photos', key: 'photos', value: profile.photos?.length > 0 ? profile.photos : null, required: true },
    { name: 'Profile Answers', key: 'answers', value: profile.answers?.length > 0 ? profile.answers : null, required: false },
  ];

  const filledFields = fieldChecks.filter(field => {
    const isFilled = field.value !== null && field.value !== undefined && field.value !== '';
    return isFilled;
  });

  const missingFields = fieldChecks.filter(field => {
    const isFilled = field.value !== null && field.value !== undefined && field.value !== '';
    return !isFilled;
  });

  const requiredFields = fieldChecks.filter(field => field.required);
  const filledRequiredFields = requiredFields.filter(field => {
    const isFilled = field.value !== null && field.value !== undefined && field.value !== '';
    return isFilled;
  });

  return {
    percentage: calculateProfileCompletion(profile),
    missingFields: missingFields.map(f => ({ name: f.name, key: f.key, required: f.required })),
    filledFields: filledFields.map(f => ({ name: f.name, key: f.key, required: f.required })),
    totalFields: fieldChecks.length,
    requiredFieldsCompleted: filledRequiredFields.length,
    totalRequiredFields: requiredFields.length,
    isProfileComplete: filledRequiredFields.length === requiredFields.length,
  };
}

/**
 * Gets the next most important field to complete
 */
export function getNextFieldToComplete(profile: PrivateProfile | null): string | null {
  if (!profile) return 'first_name';

  const details = getProfileCompletionDetails(profile);
  const missingRequired = details.missingFields.filter(f => f.required);
  
  if (missingRequired.length > 0) {
    return missingRequired[0].key;
  }

  const missingOptional = details.missingFields.filter(f => !f.required);
  if (missingOptional.length > 0) {
    // Prioritize important optional fields
    const priorityFields = ['photos', 'answers', 'looking_for', 'activity_level', 'education_level'];
    for (const priority of priorityFields) {
      const found = missingOptional.find(f => f.key === priority);
      if (found) return found.key;
    }
    return missingOptional[0].key;
  }

  return null; // Profile is complete
}
