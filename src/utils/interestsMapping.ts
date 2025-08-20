// Mapping between interest names and database IDs
// This file helps convert between the string names used in the UI
// and the numeric IDs stored in the database

export const INTERESTS_MAP: Record<string, number> = {
  // Hobbies & Activities
  "Photography": 1,
  "Painting": 2,
  "Drawing": 3,
  "Writing": 4,
  "Reading": 5,
  "Gaming": 6,
  "Board Games": 7,
  "Puzzles": 8,
  "Collecting": 9,
  "DIY Projects": 10,
  "Gardening": 11,
  "Cooking": 12,
  "Baking": 13,
  "Wine Tasting": 14,
  "Coffee": 15,

  // Sports & Fitness
  "Yoga": 16,
  "Running": 17,
  "Gym": 18,
  "CrossFit": 19,
  "Swimming": 20,
  "Cycling": 21,
  "Hiking": 22,
  "Rock Climbing": 23,
  "Tennis": 24,
  "Basketball": 25,
  "Soccer": 26,
  "Volleyball": 27,
  "Martial Arts": 28,
  "Dancing": 29,
  "Pilates": 30,

  // Entertainment
  "Movies": 31,
  "TV Shows": 32,
  "Anime": 33,
  "Documentaries": 34,
  "Stand-up Comedy": 35,
  "Theater": 36,
  "Concerts": 37,
  "Music Festivals": 38,
  "Museums": 39,
  "Art Galleries": 40,
  "Live Music": 41,
  "Podcasts": 42,
  "Audiobooks": 43,
  "YouTube": 44,
  "TikTok": 45,

  // Music
  "Pop": 46,
  "Rock": 47,
  "Hip Hop": 48,
  "R&B": 49,
  "Country": 50,
  "Electronic": 51,
  "Jazz": 52,
  "Classical": 53,
  "Indie": 54,
  "Metal": 55,
  "Folk": 56,
  "Reggae": 57,
  "Blues": 58,
  "Latin": 59,
  "K-Pop": 60,

  // Travel & Adventure
  "Travel": 61,
  "Road Trips": 62,
  "Camping": 63,
  "Backpacking": 64,
  "Beach": 65,
  "Mountains": 66,
  "City Exploring": 67,
  "Cultural Tourism": 68,
  "Adventure Sports": 69,
  "Scuba Diving": 70,
  "Skiing": 71,
  "Surfing": 72,
  "Skydiving": 73,
  "Bungee Jumping": 74,
  "Safari": 75,

  // Social & Lifestyle
  "Nightlife": 76,
  "Brunch": 77,
  "Happy Hour": 78,
  "Karaoke": 79,
  "Trivia Nights": 80,
  "Book Clubs": 81,
  "Volunteering": 82,
  "Networking": 83,
  "Social Causes": 84,
  "Politics": 85,
  "Fashion": 86,
  "Shopping": 87,
  "Thrifting": 88,
  "Interior Design": 89,
  "Minimalism": 90,

  // Pets & Animals
  "Dogs": 91,
  "Cats": 92,
  "Birds": 93,
  "Fish": 94,
  "Reptiles": 95,
  "Horses": 96,
  "Animal Rescue": 97,
  "Pet Training": 98,
  "Wildlife": 99,
  "Zoos": 100,
};

// Reverse mapping for converting IDs back to names
export const INTERESTS_REVERSE_MAP: Record<number, string> = Object.entries(INTERESTS_MAP).reduce(
  (acc, [name, id]) => {
    acc[id] = name;
    return acc;
  },
  {} as Record<number, string>
);

// Helper function to convert interest names to IDs
export function interestNamesToIds(names: string[]): number[] {
  return names
    .map(name => INTERESTS_MAP[name])
    .filter(id => id !== undefined);
}

// Helper function to convert interest IDs to names
export function interestIdsToNames(ids: (number | string)[]): string[] {
  return ids
    .map(id => {
      const numId = typeof id === 'string' ? parseInt(id) : id;
      return INTERESTS_REVERSE_MAP[numId];
    })
    .filter(name => name !== undefined);
}

// Helper function to validate interest names
export function validateInterestNames(names: string[]): { valid: string[], invalid: string[] } {
  const valid: string[] = [];
  const invalid: string[] = [];

  names.forEach(name => {
    if (INTERESTS_MAP[name]) {
      valid.push(name);
    } else {
      invalid.push(name);
    }
  });

  return { valid, invalid };
}

// Helper function to get interest objects with both ID and name
export function getInterestObjects(names: string[]): Array<{ id: number; name: string }> {
  return names
    .map(name => {
      const id = INTERESTS_MAP[name];
      if (id) {
        return { id, name };
      }
      return null;
    })
    .filter(obj => obj !== null) as Array<{ id: number; name: string }>;
}
