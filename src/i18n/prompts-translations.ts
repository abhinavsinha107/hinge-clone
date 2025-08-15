/**
 * Prompts and Profile Options Translation System
 * This file handles translations for dynamic content from the database
 */

export interface TranslatedPrompt {
  en: string;
  fr: string;
  ar: string;
}

export interface TranslatedOption {
  en: string;
  fr: string;
  ar: string;
}

/**
 * Common prompts translations
 * Maps prompt IDs or questions to translations
 */
export const promptTranslations: Record<string, TranslatedPrompt> = {
  // Personality Prompts
  "I'm looking for": {
    en: "I'm looking for",
    fr: "Je recherche",
    ar: "أبحث عن"
  },
  "My ideal first date": {
    en: "My ideal first date",
    fr: "Mon premier rendez-vous idéal",
    ar: "موعدي الأول المثالي"
  },
  "The way to win me over is": {
    en: "The way to win me over is",
    fr: "La façon de me conquérir est",
    ar: "طريقة كسب قلبي هي"
  },
  "I'm weirdly attracted to": {
    en: "I'm weirdly attracted to",
    fr: "Je suis étrangement attiré(e) par",
    ar: "أنا منجذب بشكل غريب إلى"
  },
  "My most irrational fear": {
    en: "My most irrational fear",
    fr: "Ma peur la plus irrationnelle",
    ar: "خوفي الأكثر لامنطقية"
  },
  "Two truths and a lie": {
    en: "Two truths and a lie",
    fr: "Deux vérités et un mensonge",
    ar: "حقيقتان وكذبة"
  },
  "My simple pleasures": {
    en: "My simple pleasures",
    fr: "Mes plaisirs simples",
    ar: "ملذاتي البسيطة"
  },
  "The hallmark of a good relationship is": {
    en: "The hallmark of a good relationship is",
    fr: "La marque d'une bonne relation est",
    ar: "علامة العلاقة الجيدة هي"
  },
  "I'll know I've found the one when": {
    en: "I'll know I've found the one when",
    fr: "Je saurai que j'ai trouvé la bonne personne quand",
    ar: "سأعرف أنني وجدت الشخص المناسب عندما"
  },
  "My love language is": {
    en: "My love language is",
    fr: "Mon langage d'amour est",
    ar: "لغة الحب عندي هي"
  },
  "Dating me is like": {
    en: "Dating me is like",
    fr: "Sortir avec moi c'est comme",
    ar: "مواعدتي مثل"
  },
  "I'm convinced that": {
    en: "I'm convinced that",
    fr: "Je suis convaincu(e) que",
    ar: "أنا مقتنع أن"
  },
  "The key to my heart is": {
    en: "The key to my heart is",
    fr: "La clé de mon cœur est",
    ar: "مفتاح قلبي هو"
  },
  "My biggest pet peeve": {
    en: "My biggest pet peeve",
    fr: "Ma plus grande bête noire",
    ar: "أكثر ما يزعجني"
  },
  "A shower thought I recently had": {
    en: "A shower thought I recently had",
    fr: "Une pensée que j'ai eue sous la douche",
    ar: "فكرة خطرت لي أثناء الاستحمام"
  },
  "My most controversial opinion": {
    en: "My most controversial opinion",
    fr: "Mon opinion la plus controversée",
    ar: "رأيي الأكثر إثارة للجدل"
  },
  "Together we could": {
    en: "Together we could",
    fr: "Ensemble nous pourrions",
    ar: "معاً يمكننا"
  },
  "I get along best with people who": {
    en: "I get along best with people who",
    fr: "Je m'entends mieux avec les gens qui",
    ar: "أنسجم أكثر مع الأشخاص الذين"
  },
  "I'll fall for you if": {
    en: "I'll fall for you if",
    fr: "Je craquerai pour toi si",
    ar: "سأقع في حبك إذا"
  },
  "The best way to ask me out is": {
    en: "The best way to ask me out is",
    fr: "La meilleure façon de m'inviter est",
    ar: "أفضل طريقة لدعوتي للخروج هي"
  }
};

/**
 * Profile options translations
 */
export const profileOptionsTranslations = {
  // Looking For Options
  lookingFor: {
    "Long-term relationship": {
      en: "Long-term relationship",
      fr: "Relation à long terme",
      ar: "علاقة طويلة الأمد"
    },
    "Long-term relationship, open to short": {
      en: "Long-term relationship, open to short",
      fr: "Relation à long terme, ouvert au court terme",
      ar: "علاقة طويلة الأمد، منفتح على القصيرة"
    },
    "Short-term relationship, open to long": {
      en: "Short-term relationship, open to long",
      fr: "Relation à court terme, ouvert au long terme",
      ar: "علاقة قصيرة الأمد، منفتح على الطويلة"
    },
    "Short-term relationship": {
      en: "Short-term relationship",
      fr: "Relation à court terme",
      ar: "علاقة قصيرة الأمد"
    },
    "Figuring out my dating goals": {
      en: "Figuring out my dating goals",
      fr: "Je découvre mes objectifs de rencontre",
      ar: "أحدد أهدافي في المواعدة"
    },
    "Life partner": {
      en: "Life partner",
      fr: "Partenaire de vie",
      ar: "شريك الحياة"
    }
  },

  // Religion Options
  religions: {
    "Agnostic": {
      en: "Agnostic",
      fr: "Agnostique",
      ar: "لا أدري"
    },
    "Atheist": {
      en: "Atheist",
      fr: "Athée",
      ar: "ملحد"
    },
    "Buddhist": {
      en: "Buddhist",
      fr: "Bouddhiste",
      ar: "بوذي"
    },
    "Catholic": {
      en: "Catholic",
      fr: "Catholique",
      ar: "كاثوليكي"
    },
    "Christian": {
      en: "Christian",
      fr: "Chrétien",
      ar: "مسيحي"
    },
    "Hindu": {
      en: "Hindu",
      fr: "Hindou",
      ar: "هندوسي"
    },
    "Jewish": {
      en: "Jewish",
      fr: "Juif",
      ar: "يهودي"
    },
    "Muslim": {
      en: "Muslim",
      fr: "Musulman",
      ar: "مسلم"
    },
    "Spiritual": {
      en: "Spiritual",
      fr: "Spirituel",
      ar: "روحاني"
    },
    "Other": {
      en: "Other",
      fr: "Autre",
      ar: "آخر"
    },
    "Prefer not to say": {
      en: "Prefer not to say",
      fr: "Je préfère ne pas dire",
      ar: "أفضل عدم القول"
    }
  },

  // Political Orientation
  politicalOrientation: {
    "Liberal": {
      en: "Liberal",
      fr: "Libéral",
      ar: "ليبرالي"
    },
    "Moderate": {
      en: "Moderate",
      fr: "Modéré",
      ar: "معتدل"
    },
    "Conservative": {
      en: "Conservative",
      fr: "Conservateur",
      ar: "محافظ"
    },
    "Not political": {
      en: "Not political",
      fr: "Apolitique",
      ar: "غير سياسي"
    },
    "Other": {
      en: "Other",
      fr: "Autre",
      ar: "آخر"
    },
    "Prefer not to say": {
      en: "Prefer not to say",
      fr: "Je préfère ne pas dire",
      ar: "أفضل عدم القول"
    }
  },

  // Alcohol
  alcohol: {
    "Yes": {
      en: "Yes",
      fr: "Oui",
      ar: "نعم"
    },
    "No": {
      en: "No",
      fr: "Non",
      ar: "لا"
    },
    "Sometimes": {
      en: "Sometimes",
      fr: "Parfois",
      ar: "أحياناً"
    },
    "Frequently": {
      en: "Frequently",
      fr: "Fréquemment",
      ar: "بكثرة"
    },
    "Socially": {
      en: "Socially",
      fr: "Socialement",
      ar: "اجتماعياً"
    },
    "Never": {
      en: "Never",
      fr: "Jamais",
      ar: "أبداً"
    },
    "Sober": {
      en: "Sober",
      fr: "Sobre",
      ar: "ممتنع"
    },
    "Sober curious": {
      en: "Sober curious",
      fr: "Curieux de sobriété",
      ar: "فضولي للامتناع"
    }
  },

  // Smoking
  smoking: {
    "Yes": {
      en: "Yes",
      fr: "Oui",
      ar: "نعم"
    },
    "No": {
      en: "No",
      fr: "Non",
      ar: "لا"
    },
    "Sometimes": {
      en: "Sometimes",
      fr: "Parfois",
      ar: "أحياناً"
    },
    "When drinking": {
      en: "When drinking",
      fr: "Quand je bois",
      ar: "عند الشرب"
    },
    "Trying to quit": {
      en: "Trying to quit",
      fr: "J'essaie d'arrêter",
      ar: "أحاول الإقلاع"
    },
    "Never": {
      en: "Never",
      fr: "Jamais",
      ar: "أبداً"
    }
  },

  // Children
  children: {
    "Want someday": {
      en: "Want someday",
      fr: "J'en veux un jour",
      ar: "أريد يوماً ما"
    },
    "Don't want": {
      en: "Don't want",
      fr: "Je n'en veux pas",
      ar: "لا أريد"
    },
    "Have and want more": {
      en: "Have and want more",
      fr: "J'en ai et j'en veux plus",
      ar: "لدي وأريد المزيد"
    },
    "Have and don't want more": {
      en: "Have and don't want more",
      fr: "J'en ai et je n'en veux plus",
      ar: "لدي ولا أريد المزيد"
    },
    "Not sure yet": {
      en: "Not sure yet",
      fr: "Pas encore sûr",
      ar: "لست متأكداً بعد"
    },
    "Open to kids": {
      en: "Open to kids",
      fr: "Ouvert aux enfants",
      ar: "منفتح على الأطفال"
    }
  },

  // Education Level
  educationLevel: {
    "High school": {
      en: "High school",
      fr: "Lycée",
      ar: "المدرسة الثانوية"
    },
    "Some college": {
      en: "Some college",
      fr: "Études universitaires partielles",
      ar: "بعض الدراسة الجامعية"
    },
    "Undergraduate degree": {
      en: "Undergraduate degree",
      fr: "Licence",
      ar: "درجة البكالوريوس"
    },
    "Graduate degree": {
      en: "Graduate degree",
      fr: "Master",
      ar: "درجة الماجستير"
    },
    "PhD": {
      en: "PhD",
      fr: "Doctorat",
      ar: "دكتوراه"
    },
    "Trade school": {
      en: "Trade school",
      fr: "École de métiers",
      ar: "مدرسة مهنية"
    }
  },

  // Activity Level
  activityLevel: {
    "Very active": {
      en: "Very active",
      fr: "Très actif",
      ar: "نشط جداً"
    },
    "Active": {
      en: "Active",
      fr: "Actif",
      ar: "نشط"
    },
    "Sometimes": {
      en: "Sometimes",
      fr: "Parfois",
      ar: "أحياناً"
    },
    "Almost never": {
      en: "Almost never",
      fr: "Presque jamais",
      ar: "نادراً جداً"
    }
  },

  // Pets
  pets: {
    "Dog": {
      en: "Dog",
      fr: "Chien",
      ar: "كلب"
    },
    "Cat": {
      en: "Cat",
      fr: "Chat",
      ar: "قطة"
    },
    "Fish": {
      en: "Fish",
      fr: "Poisson",
      ar: "سمك"
    },
    "Bird": {
      en: "Bird",
      fr: "Oiseau",
      ar: "طائر"
    },
    "Reptile": {
      en: "Reptile",
      fr: "Reptile",
      ar: "زواحف"
    },
    "Don't have but love": {
      en: "Don't have but love",
      fr: "Je n'en ai pas mais j'adore",
      ar: "ليس لدي لكني أحبها"
    },
    "Other": {
      en: "Other",
      fr: "Autre",
      ar: "آخر"
    },
    "Pet-free": {
      en: "Pet-free",
      fr: "Sans animaux",
      ar: "بدون حيوانات أليفة"
    },
    "Allergic to pets": {
      en: "Allergic to pets",
      fr: "Allergique aux animaux",
      ar: "لدي حساسية من الحيوانات"
    }
  },

  // Zodiac Signs
  zodiacSigns: {
    "Aries": {
      en: "Aries",
      fr: "Bélier",
      ar: "برج الحمل"
    },
    "Taurus": {
      en: "Taurus",
      fr: "Taureau",
      ar: "برج الثور"
    },
    "Gemini": {
      en: "Gemini",
      fr: "Gémeaux",
      ar: "برج الجوزاء"
    },
    "Cancer": {
      en: "Cancer",
      fr: "Cancer",
      ar: "برج السرطان"
    },
    "Leo": {
      en: "Leo",
      fr: "Lion",
      ar: "برج الأسد"
    },
    "Virgo": {
      en: "Virgo",
      fr: "Vierge",
      ar: "برج العذراء"
    },
    "Libra": {
      en: "Libra",
      fr: "Balance",
      ar: "برج الميزان"
    },
    "Scorpio": {
      en: "Scorpio",
      fr: "Scorpion",
      ar: "برج العقرب"
    },
    "Sagittarius": {
      en: "Sagittarius",
      fr: "Sagittaire",
      ar: "برج القوس"
    },
    "Capricorn": {
      en: "Capricorn",
      fr: "Capricorne",
      ar: "برج الجدي"
    },
    "Aquarius": {
      en: "Aquarius",
      fr: "Verseau",
      ar: "برج الدلو"
    },
    "Pisces": {
      en: "Pisces",
      fr: "Poissons",
      ar: "برج الحوت"
    }
  },

  // Pronouns
  pronouns: {
    "He/Him": {
      en: "He/Him",
      fr: "Il/Lui",
      ar: "هو"
    },
    "She/Her": {
      en: "She/Her",
      fr: "Elle",
      ar: "هي"
    },
    "They/Them": {
      en: "They/Them",
      fr: "Iel",
      ar: "هم"
    },
    "He/They": {
      en: "He/They",
      fr: "Il/Iel",
      ar: "هو/هم"
    },
    "She/They": {
      en: "She/They",
      fr: "Elle/Iel",
      ar: "هي/هم"
    },
    "Other": {
      en: "Other",
      fr: "Autre",
      ar: "آخر"
    }
  },

  // Sexuality
  sexuality: {
    "Straight": {
      en: "Straight",
      fr: "Hétérosexuel",
      ar: "مغاير"
    },
    "Gay": {
      en: "Gay",
      fr: "Gay",
      ar: "مثلي"
    },
    "Lesbian": {
      en: "Lesbian",
      fr: "Lesbienne",
      ar: "مثلية"
    },
    "Bisexual": {
      en: "Bisexual",
      fr: "Bisexuel",
      ar: "ثنائي الميول"
    },
    "Pansexual": {
      en: "Pansexual",
      fr: "Pansexuel",
      ar: "شامل الميول"
    },
    "Asexual": {
      en: "Asexual",
      fr: "Asexuel",
      ar: "لا جنسي"
    },
    "Demisexual": {
      en: "Demisexual",
      fr: "Demisexuel",
      ar: "نصف جنسي"
    },
    "Queer": {
      en: "Queer",
      fr: "Queer",
      ar: "كوير"
    },
    "Questioning": {
      en: "Questioning",
      fr: "En questionnement",
      ar: "متسائل"
    }
  },

  // Ethnicities
  ethnicities: {
    "Asian": {
      en: "Asian",
      fr: "Asiatique",
      ar: "آسيوي"
    },
    "Black/African": {
      en: "Black/African",
      fr: "Noir/Africain",
      ar: "أسود/أفريقي"
    },
    "Hispanic/Latino": {
      en: "Hispanic/Latino",
      fr: "Hispanique/Latino",
      ar: "إسباني/لاتيني"
    },
    "Middle Eastern": {
      en: "Middle Eastern",
      fr: "Moyen-Orient",
      ar: "شرق أوسطي"
    },
    "Native American": {
      en: "Native American",
      fr: "Amérindien",
      ar: "أمريكي أصلي"
    },
    "Pacific Islander": {
      en: "Pacific Islander",
      fr: "Insulaire du Pacifique",
      ar: "من جزر المحيط الهادئ"
    },
    "White/Caucasian": {
      en: "White/Caucasian",
      fr: "Blanc/Caucasien",
      ar: "أبيض/قوقازي"
    },
    "Mixed": {
      en: "Mixed",
      fr: "Mixte",
      ar: "مختلط"
    },
    "Other": {
      en: "Other",
      fr: "Autre",
      ar: "آخر"
    },
    "Prefer not to say": {
      en: "Prefer not to say",
      fr: "Je préfère ne pas dire",
      ar: "أفضل عدم القول"
    }
  },

  // Gender
  genders: {
    "Man": {
      en: "Man",
      fr: "Homme",
      ar: "رجل"
    },
    "Woman": {
      en: "Woman",
      fr: "Femme",
      ar: "امرأة"
    },
    "Non-binary": {
      en: "Non-binary",
      fr: "Non-binaire",
      ar: "غير ثنائي"
    },
    "Trans Man": {
      en: "Trans Man",
      fr: "Homme trans",
      ar: "رجل متحول"
    },
    "Trans Woman": {
      en: "Trans Woman",
      fr: "Femme trans",
      ar: "امرأة متحولة"
    },
    "Genderfluid": {
      en: "Genderfluid",
      fr: "Genre fluide",
      ar: "الجنس السائل"
    },
    "Genderqueer": {
      en: "Genderqueer",
      fr: "Genderqueer",
      ar: "كوير الجنس"
    },
    "Other": {
      en: "Other",
      fr: "Autre",
      ar: "آخر"
    }
  },

  // Family Plans
  familyPlans: {
    "Want children": {
      en: "Want children",
      fr: "Je veux des enfants",
      ar: "أريد أطفالاً"
    },
    "Don't want children": {
      en: "Don't want children",
      fr: "Je ne veux pas d'enfants",
      ar: "لا أريد أطفالاً"
    },
    "Open to children": {
      en: "Open to children",
      fr: "Ouvert aux enfants",
      ar: "منفتح على الأطفال"
    },
    "Not sure yet": {
      en: "Not sure yet",
      fr: "Pas encore sûr",
      ar: "لست متأكداً بعد"
    }
  },

  // COVID Vaccine
  covidVaccine: {
    "Vaccinated": {
      en: "Vaccinated",
      fr: "Vacciné",
      ar: "مُلقح"
    },
    "Not vaccinated": {
      en: "Not vaccinated",
      fr: "Non vacciné",
      ar: "غير مُلقح"
    },
    "Prefer not to say": {
      en: "Prefer not to say",
      fr: "Je préfère ne pas dire",
      ar: "أفضل عدم القول"
    }
  }
};

/**
 * Helper function to get translated prompt
 */
export function getTranslatedPrompt(prompt: string, language: 'en' | 'fr' | 'ar'): string {
  const translation = promptTranslations[prompt];
  if (translation) {
    return translation[language] || prompt;
  }
  return prompt;
}

/**
 * Helper function to get translated option
 */
export function getTranslatedOption(
  category: keyof typeof profileOptionsTranslations,
  option: string,
  language: 'en' | 'fr' | 'ar'
): string {
  const categoryTranslations = profileOptionsTranslations[category];
  if (categoryTranslations && categoryTranslations[option]) {
    return categoryTranslations[option][language] || option;
  }
  return option;
}

/**
 * Get all translated prompts for a language
 */
export function getAllPromptsForLanguage(language: 'en' | 'fr' | 'ar') {
  const translated: Record<string, string> = {};
  Object.entries(promptTranslations).forEach(([key, translations]) => {
    translated[key] = translations[language];
  });
  return translated;
}

/**
 * Get all translated options for a category and language
 */
export function getOptionsForCategory(
  category: keyof typeof profileOptionsTranslations,
  language: 'en' | 'fr' | 'ar'
) {
  const categoryTranslations = profileOptionsTranslations[category];
  if (!categoryTranslations) return {};

  const translated: Record<string, string> = {};
  Object.entries(categoryTranslations).forEach(([key, translations]) => {
    translated[key] = translations[language];
  });
  return translated;
}
