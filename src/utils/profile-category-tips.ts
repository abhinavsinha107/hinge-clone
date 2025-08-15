import { PrivateProfile } from "@/api/my-profile/types";

export interface CategoryTip {
  category: "essentials" | "lifestyle" | "values";
  priority: "high" | "medium" | "low";
  message: string;
  action: string;
  route?: string;
}

export const getCategoryTips = (
  profile: PrivateProfile | null,
  category: "essentials" | "lifestyle" | "values",
): CategoryTip[] => {
  if (!profile) return [];

  const tips: CategoryTip[] = [];

  switch (category) {
    case "essentials":
      // Check essential fields
      if (!profile.first_name) {
        tips.push({
          category: "essentials",
          priority: "high",
          message: "Add your name to get started",
          action: "Add Name",
          route: "/profile/name",
        });
      }
      if (!profile.dob) {
        tips.push({
          category: "essentials",
          priority: "high",
          message: "Your age helps find compatible matches",
          action: "Add Birthday",
          route: "/profile/age",
        });
      }
      if (!profile.gender) {
        tips.push({
          category: "essentials",
          priority: "high",
          message: "Gender is required for matching",
          action: "Select Gender",
          route: "/profile/gender",
        });
      }
      if (!profile.height_cm) {
        tips.push({
          category: "essentials",
          priority: "medium",
          message: "Height helps others know what to expect",
          action: "Add Height",
          route: "/profile/height",
        });
      }
      if (!profile.neighborhood) {
        tips.push({
          category: "essentials",
          priority: "high",
          message: "Location helps find nearby matches",
          action: "Add Location",
          route: "/profile/location",
        });
      }
      if (!profile.job_title) {
        tips.push({
          category: "essentials",
          priority: "medium",
          message: "Share what you do for work",
          action: "Add Job",
          route: "/profile/job-title",
        });
      }
      if (!profile.education_level) {
        tips.push({
          category: "essentials",
          priority: "low",
          message: "Education helps find like-minded people",
          action: "Add Education",
          route: "/profile/education-level",
        });
      }
      break;

    case "lifestyle":
      // Check lifestyle fields
      if (!profile.bio || profile.bio.length < 50) {
        tips.push({
          category: "lifestyle",
          priority: "high",
          message: "A good bio makes you 3x more likely to match",
          action: "Write Bio",
          route: "/profile/bio",
        });
      }
      if (
        !(profile as any)?.opening_moves ||
        (profile as any)?.opening_moves?.length === 0
      ) {
        tips.push({
          category: "lifestyle",
          priority: "high",
          message: "Opening lines help start conversations 2x faster",
          action: "Add Opening Moves",
          route: "/profile/opening-moves",
        });
      }
      if (!profile.interests || profile.interests.length < 3) {
        tips.push({
          category: "lifestyle",
          priority: "high",
          message: "Interests help start conversations",
          action: "Add Interests",
          route: "/profile/interests",
        });
      }
      if (!profile.activity_level) {
        tips.push({
          category: "lifestyle",
          priority: "medium",
          message: "Show how active you are",
          action: "Add Activity",
          route: "/profile/activity-level",
        });
      }
      if (!profile.alcohol) {
        tips.push({
          category: "lifestyle",
          priority: "low",
          message: "Be upfront about drinking habits",
          action: "Add Preference",
          route: "/profile/alcohol",
        });
      }
      if (!profile.smoking) {
        tips.push({
          category: "lifestyle",
          priority: "low",
          message: "Smoking preferences matter to many",
          action: "Add Preference",
          route: "/profile/smoking",
        });
      }
      if (!profile.pets || profile.pets.length === 0) {
        tips.push({
          category: "lifestyle",
          priority: "low",
          message: "Pet lovers want to know!",
          action: "Add Pets",
          route: "/profile/pets",
        });
      }
      break;

    case "values":
      // Check values & future fields
      if (!profile.looking_for) {
        tips.push({
          category: "values",
          priority: "high",
          message: "Be clear about what you're looking for",
          action: "Set Intentions",
          route: "/profile/looking-for",
        });
      }
      if (
        !profile.gender_preferences ||
        profile.gender_preferences.length === 0
      ) {
        tips.push({
          category: "values",
          priority: "high",
          message: "Who are you interested in meeting?",
          action: "Set Preferences",
          route: "/profile/gender-preferences",
        });
      }
      if (!profile.family_plan) {
        tips.push({
          category: "values",
          priority: "medium",
          message: "Family plans help find compatible partners",
          action: "Add Plans",
          route: "/profile/family-plans",
        });
      }
      if (!profile.children) {
        tips.push({
          category: "values",
          priority: "medium",
          message: "Be clear about children preferences",
          action: "Add Status",
          route: "/profile/children",
        });
      }
      if (!profile.religion) {
        tips.push({
          category: "values",
          priority: "low",
          message: "Religion can be important for compatibility",
          action: "Add Religion",
          route: "/profile/religion",
        });
      }
      if (!profile.causes || profile.causes.length === 0) {
        tips.push({
          category: "values",
          priority: "low",
          message: "Show what matters to you",
          action: "Add Causes",
          route: "/profile/causes",
        });
      }
      if (!profile.qualities || profile.qualities.length === 0) {
        tips.push({
          category: "values",
          priority: "low",
          message: "What qualities do you value?",
          action: "Add Qualities",
          route: "/profile/qualities",
        });
      }
      break;
  }

  // Sort by priority
  return tips.sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
};

export const getCategoryCompletionMessage = (
  category: "essentials" | "lifestyle" | "values",
  percentage: number,
): string => {
  if (percentage === 100) {
    switch (category) {
      case "essentials":
        return "✨ Your basic info is complete!";
      case "lifestyle":
        return "🎯 Your lifestyle section is perfect!";
      case "values":
        return "💫 Your values are clearly expressed!";
    }
  }

  if (percentage >= 75) {
    switch (category) {
      case "essentials":
        return "Almost done with your basic info";
      case "lifestyle":
        return "Your lifestyle is well documented";
      case "values":
        return "Your values are coming through";
    }
  }

  if (percentage >= 50) {
    switch (category) {
      case "essentials":
        return "Good start on your essentials";
      case "lifestyle":
        return "Add more lifestyle details";
      case "values":
        return "Share more about your values";
    }
  }

  switch (category) {
    case "essentials":
      return "Start with your basic information";
    case "lifestyle":
      return "Show your lifestyle and interests";
    case "values":
      return "Share what you're looking for";
  }
};

export const getEmptyStateMessage = (fieldName: string): string => {
  const messages: Record<string, string> = {
    // Essentials
    Name: "Your name helps people connect with you",
    Age: "Age helps find compatible matches",
    Height: "Many people like to know height",
    Gender: "Required for matching",
    Pronouns: "Share how you'd like to be addressed",
    Sexuality: "Be proud of who you are",
    Ethnicity: "Share your cultural background",
    "Education Level": "Education can be a conversation starter",
    "Job Title": "What do you do for work?",

    // Lifestyle
    "Physical Activity": "How active are you?",
    "Alcohol Consumption": "Be transparent about drinking",
    Smoking: "Important for compatibility",
    Pets: "Pet lovers want to know!",
    "Zodiac Sign": "For those who believe in the stars",
    "Covid Vaccine": "Health preferences matter",
    Interests: "What do you love to do?",
    Bio: "Tell your story in your own words",
    "Opening Moves": "Help matches start conversations with you",

    // Values & Future
    "What I'm Looking For": "Be clear about your intentions",
    "I'm interested in": "Who would you like to meet?",
    Children: "Important for long-term compatibility",
    "Family Plans": "Share your future vision",
    Religion: "Faith can be important",
    "Political Orientation": "Values alignment matters",
    "Causes I Care About": "What moves you?",
    "Qualities I Value": "What matters most to you?",

    // Dating Preferences
    "Qualities I Appreciate": "What qualities are you looking for in a match?",
  };

  return messages[fieldName] || "Add this information to your profile";
};

export const getFieldImportance = (
  fieldName: string,
): "required" | "recommended" | "optional" => {
  const required = [
    "Name",
    "Age",
    "Gender",
    "What I'm Looking For",
    "I'm interested in",
  ];

  const recommended = [
    "Height",
    "Job Title",
    "Education Level",
    "Bio",
    "Interests",
    "Opening Moves",
    "Physical Activity",
    "Children",
    "Family Plans",
    "Sexuality",
    "Ethnicity",
    "Qualities I Appreciate",
  ];

  if (required.includes(fieldName)) return "required";
  if (recommended.includes(fieldName)) return "recommended";
  return "optional";
};

export const getQuickTips = (): string[] => {
  return [
    "Profiles with 6 photos get 3x more matches",
    "Adding answers increases engagement by 50%",
    "A bio over 100 characters gets 2x more likes",
    "Listing 5+ interests helps find better matches",
    "Being specific about what you want attracts the right people",
    "Authenticity is more attractive than perfection",
    "Update your profile regularly to stay visible",
    "Complete profiles appear higher in search results",
  ];
};
