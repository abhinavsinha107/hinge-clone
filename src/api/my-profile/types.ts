export interface PrivateProfile {
  id: string;
  first_name: string;
  last_name: string;
  dob: string;
  height_cm: number;
  neighborhood: string;
  latitude: number;
  longitude: number;
  max_distance_km: number;
  min_age: number;
  max_age: number;
  phone: string;
  children: Option | null;
  family_plan: Option | null;
  covid_vaccine: Option | null;
  zodiac_sign: Option | null;
  sexuality: Option | null;
  gender: Option | null;
  ethnicities: Option[];
  pets: Option[];
  pronouns: Option[];
  ethnicity_preferences: Option[];
  gender_preferences: Option[];
  answers: Answer[];
  photos: Photo[];
  avatar_url: string;
  // New vitals fields
  activity_level: Option | null;
  education_level: Option | null;
  alcohol: Option | null;
  smoking: Option | null;
  looking_for: Option | null;
  religion: Option | null;
  political_orientation: Option | null;
  job_title: Option | null;
  // Enhanced profile fields
  bio: string;
  interests: Option[];
  favorite_interest: Option | null;
  causes: Option[];
  qualities: Option[];
  // New enhanced interaction fields
  qualities_appreciate: Option[];
  opening_moves: { id: string; text: string; category?: string }[];
}

export interface Photo {
  id: string;
  photo_url: string;
  photo_order: number;
}

export interface Answer {
  id: string;
  question: string;
  prompt_id: number;
  answer_text: string;
  answer_order: number;
}

export interface Option {
  id: number;
  name: string;
  plural_name?: string;
  icon?: string; // For causes and qualities with emoji icons
}
