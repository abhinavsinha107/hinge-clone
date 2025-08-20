// Pricing Configuration for LoverSpot
// Simplified pricing structure matching Tinder's pricing model

export interface PricingTier {
  id: string;
  name: string;
  description: string;
  features: string[];
  limitations?: {
    dailySwipes?: number;
    dailyDatePublish?: number;
    dailyDateJoin?: number;
    dailyDirectDateRequests?: number;
  };
  pricing: {
    monthly?: number;
    sixMonths?: number;
    yearly?: number;
  };
  productIds: {
    ios: {
      monthly?: string;
      sixMonths?: string;
      yearly?: string;
    };
    android: {
      monthly?: string;
      sixMonths?: string;
      yearly?: string;
    };
  };
}

export interface Feature {
  id: string;
  name: string;
  description: string;
  availableInTiers: string[];
}

// Feature definitions
export const FEATURES: Record<string, Feature> = {
  LIMITED_SWIPES: {
    id: "limited_swipes",
    name: "Daily Swipes",
    description: "Limited number of swipes per day",
    availableInTiers: ["free"],
  },
  UNLIMITED_SWIPES: {
    id: "unlimited_swipes",
    name: "Unlimited Swipes",
    description: "Swipe on as many profiles as you want",
    availableInTiers: ["plus", "gold", "premium"],
  },
  SEE_WHO_LIKED: {
    id: "see_who_liked",
    name: "See Who Liked You",
    description: "View all profiles that liked you instantly",
    availableInTiers: ["gold", "premium"],
  },
  REWIND: {
    id: "rewind",
    name: "Rewind Last Swipe",
    description: "Undo your last swipe",
    availableInTiers: ["plus", "gold", "premium"],
  },
  PASSPORT: {
    id: "passport",
    name: "Passport",
    description: "Change your location to any city",
    availableInTiers: ["plus", "gold", "premium"],
  },
  HIDE_ADS: {
    id: "hide_ads",
    name: "No Ads",
    description: "Browse without advertisements",
    availableInTiers: ["plus", "gold", "premium"],
  },
  HIDE_AGE: {
    id: "hide_age",
    name: "Hide Age",
    description: "Control who sees your age",
    availableInTiers: ["plus", "gold", "premium"],
  },
  HIDE_DISTANCE: {
    id: "hide_distance",
    name: "Hide Distance",
    description: "Control who sees your distance",
    availableInTiers: ["plus", "gold", "premium"],
  },
  BOOST: {
    id: "boost",
    name: "Monthly Boost",
    description: "Be a top profile for 30 minutes",
    availableInTiers: ["plus", "gold", "premium"],
  },
  TOP_PICKS: {
    id: "top_picks",
    name: "Daily Top Picks",
    description: "Curated daily suggestions",
    availableInTiers: ["gold", "premium"],
  },
  MESSAGE_BEFORE_MATCH: {
    id: "message_before_match",
    name: "Message Before Matching",
    description: "Send a message with your like",
    availableInTiers: ["premium"],
  },
  PRIORITY_LIKES: {
    id: "priority_likes",
    name: "Priority Likes",
    description: "Your likes are seen sooner",
    availableInTiers: ["premium"],
  },
  DATE_PUBLISH_PLUS: {
    id: "date_publish_plus",
    name: "Enhanced Date Publishing",
    description: "Create up to 3 date events per day",
    availableInTiers: ["plus"],
  },
  DATE_JOIN_PLUS: {
    id: "date_join_plus",
    name: "Enhanced Date Joining",
    description: "Join up to 10 date events per day",
    availableInTiers: ["plus"],
  },
  DATE_PUBLISH_GOLD: {
    id: "date_publish_gold",
    name: "Premium Date Publishing",
    description: "Create up to 5 date events per day",
    availableInTiers: ["gold"],
  },
  DATE_JOIN_GOLD: {
    id: "date_join_gold",
    name: "Premium Date Joining",
    description: "Join up to 20 date events per day",
    availableInTiers: ["gold"],
  },
  DATE_PUBLISH_PREMIUM: {
    id: "date_publish_premium",
    name: "Ultimate Date Publishing",
    description: "Create up to 10 date events per day",
    availableInTiers: ["premium"],
  },
  DATE_JOIN_PREMIUM: {
    id: "date_join_premium",
    name: "Ultimate Date Joining",
    description: "Join up to 50 date events per day",
    availableInTiers: ["premium"],
  },
  ADVANCED_DATE_FILTERS: {
    id: "advanced_date_filters",
    name: "Advanced Date Filters",
    description: "Filter dates by type, budget, distance",
    availableInTiers: ["gold", "premium"],
  },
  PRIORITY_DATE_VISIBILITY: {
    id: "priority_date_visibility",
    name: "Priority Date Visibility",
    description: "Your dates appear at the top",
    availableInTiers: ["premium"],
  },
  DATE_INSIGHTS: {
    id: "date_insights",
    name: "Date Insights",
    description: "See who viewed your date events",
    availableInTiers: ["premium"],
  },
  DIRECT_DATE_REQUEST_PLUS: {
    id: "direct_date_request_plus",
    name: "Direct Date Requests",
    description: "Request up to 2 one-on-one dates per day",
    availableInTiers: ["plus"],
  },
  DIRECT_DATE_REQUEST_GOLD: {
    id: "direct_date_request_gold",
    name: "Enhanced Direct Date Requests",
    description: "Request up to 6 one-on-one dates per day",
    availableInTiers: ["gold"],
  },
  DIRECT_DATE_REQUEST_PREMIUM: {
    id: "direct_date_request_premium",
    name: "Unlimited Direct Date Requests",
    description: "Request up to 10 one-on-one dates per day",
    availableInTiers: ["premium"],
  },
  READ_RECEIPTS: {
    id: "read_receipts",
    name: "Read Receipts",
    description: "See when your messages are read",
    availableInTiers: ["gold", "premium"],
  },
  ADVANCED_FILTERS: {
    id: "advanced_filters",
    name: "Advanced Filters",
    description: "Filter by lifestyle, interests, and more",
    availableInTiers: ["gold", "premium"],
  },
  INCOGNITO_MODE: {
    id: "incognito_mode",
    name: "Incognito Mode",
    description: "Control who sees your profile",
    availableInTiers: ["premium"],
  },
};

// Subscription Tiers - Matching Tinder's pricing
export const SUBSCRIPTION_TIERS: Record<string, PricingTier> = {
  FREE: {
    id: "free",
    name: "LoverSpot Free",
    description: "Get started with basic features",
    features: [
      "60 swipes per day",
      "Create 2 date events per day",
      "Join 3 date events per day",
      "Basic matching",
      "Standard chat features",
    ],
    limitations: {
      dailySwipes: 60,
      dailyDatePublish: 2,
      dailyDateJoin: 3,
      dailyDirectDateRequests: 0,
    },
    pricing: {}, // Free tier has no pricing
    productIds: {
      ios: {},
      android: {},
    },
  },
  PLUS: {
    id: "plus",
    name: "LoverSpot Plus",
    description: "Enhanced dating experience with unlimited likes",
    features: [
      "Unlimited swipes",
      "Create up to 3 date events per day",
      "Join up to 10 date events per day",
      "Request 2 direct dates per day",
      "Rewind last swipe",
      "Change location (Passport)",
      "Hide ads",
      "Control your profile (age & distance)",
      "1 free Boost per month",
    ],
    limitations: {
      dailyDatePublish: 3,
      dailyDateJoin: 10,
      dailyDirectDateRequests: 2,
    },
    pricing: {
      monthly: 13.49,
      sixMonths: 40.5, // $6.75/month
      yearly: 54.0, // $4.50/month
    },
    productIds: {
      ios: {
        monthly: "loverspot_plus_1month",
        sixMonths: "loverspot_plus_6months",
        yearly: "loverspot_plus_12months",
      },
      android: {
        monthly: "loverspot_plus_1month",
        sixMonths: "loverspot_plus_6months",
        yearly: "loverspot_plus_12months",
      },
    },
  },
  GOLD: {
    id: "gold",
    name: "LoverSpot Gold",
    description: "See who likes you and get more matches",
    features: [
      "All Plus features",
      "See who liked you",
      "Daily Top Picks",
      "Advanced filters",
      "Advanced date filters",
      "Create up to 5 date events per day",
      "Join up to 20 date events per day",
      "Request 6 direct dates per day",
      "Read receipts",
      "No swipe limits",
      "Boost visibility",
    ],
    limitations: {
      dailyDatePublish: 5,
      dailyDateJoin: 20,
      dailyDirectDateRequests: 6,
    },
    pricing: {
      monthly: 22.49,
      sixMonths: 67.5, // $11.25/month
      yearly: 90.0, // $7.50/month
    },
    productIds: {
      ios: {
        monthly: "loverspot_gold_1month",
        sixMonths: "loverspot_gold_6months",
        yearly: "loverspot_gold_12months",
      },
      android: {
        monthly: "loverspot_gold_1month",
        sixMonths: "loverspot_gold_6months",
        yearly: "loverspot_gold_12months",
      },
    },
  },
  PREMIUM: {
    id: "premium",
    name: "LoverSpot Premium",
    description: "Ultimate dating experience with priority features",
    features: [
      "All Gold features",
      "Message before matching",
      "Priority likes",
      "See likes you sent",
      "Create up to 10 date events per day",
      "Join up to 50 date events per day",
      "Request 10 direct dates per day",
      "Priority date visibility",
      "Date event insights",
      "Incognito mode",
      "3 free Boosts per month",
      "Top profile in your area",
    ],
    limitations: {
      dailyDatePublish: 10,
      dailyDateJoin: 50,
      dailyDirectDateRequests: 10,
    },
    pricing: {
      monthly: 26.99,
      sixMonths: 81.0, // $13.50/month
      yearly: 108.0, // $9.00/month
    },
    productIds: {
      ios: {
        monthly: "loverspot_premium_1month",
        sixMonths: "loverspot_premium_6months",
        yearly: "loverspot_premium_12months",
      },
      android: {
        monthly: "loverspot_premium_1month",
        sixMonths: "loverspot_premium_6months",
        yearly: "loverspot_premium_12months",
      },
    },
  },
};

// One-time Purchase Products (Boosts only, no Super Likes or Roses)
export interface BoostProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  duration: number; // in minutes
  productIds: {
    ios: string;
    android: string;
  };
}

export const BOOSTS: BoostProduct[] = [
  {
    id: "boost_single",
    name: "Single Boost",
    description: "Be a top profile for 30 minutes",
    price: 6.99,
    quantity: 1,
    duration: 30,
    productIds: {
      ios: "loverspot_boost_1",
      android: "loverspot_boost_1",
    },
  },
  {
    id: "boost_5pack",
    name: "5 Boosts",
    description: "Pack of 5 boosts (Save 29%)",
    price: 24.99,
    quantity: 5,
    duration: 30,
    productIds: {
      ios: "loverspot_boost_5",
      android: "loverspot_boost_5",
    },
  },
  {
    id: "boost_10pack",
    name: "10 Boosts",
    description: "Pack of 10 boosts (Save 43%)",
    price: 39.99,
    quantity: 10,
    duration: 30,
    productIds: {
      ios: "loverspot_boost_10",
      android: "loverspot_boost_10",
    },
  },
];

// Date Event Packs (Unique to LoverSpot)
export interface DateEventPack {
  id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  productIds: {
    ios: string;
    android: string;
  };
}

export const DATE_EVENT_PACKS: DateEventPack[] = [
  {
    id: "date_pack_5",
    name: "5 Extra Date Events",
    description: "Create 5 additional date events this month",
    price: 9.99,
    quantity: 5,
    productIds: {
      ios: "loverspot_date_pack_5",
      android: "loverspot_date_pack_5",
    },
  },
  {
    id: "date_pack_10",
    name: "10 Extra Date Events",
    description: "Create 10 additional date events this month",
    price: 14.99,
    quantity: 10,
    productIds: {
      ios: "loverspot_date_pack_10",
      android: "loverspot_date_pack_10",
    },
  },
];

// Helper functions
export const getPricePerMonth = (tier: string, duration: string): number => {
  const subscription = SUBSCRIPTION_TIERS[tier.toUpperCase()];
  if (!subscription) return 0;

  switch (duration) {
    case "monthly":
      return subscription.pricing.monthly || 0;
    case "sixMonths":
      return (subscription.pricing.sixMonths || 0) / 6;
    case "yearly":
      return (subscription.pricing.yearly || 0) / 12;
    default:
      return 0;
  }
};

export const getSavingsPercentage = (
  tier: string,
  duration: string,
): number => {
  const subscription = SUBSCRIPTION_TIERS[tier.toUpperCase()];
  if (!subscription || !subscription.pricing.monthly) return 0;

  const monthlyPrice = subscription.pricing.monthly;
  const pricePerMonth = getPricePerMonth(tier, duration);

  if (pricePerMonth === 0 || pricePerMonth === monthlyPrice) return 0;

  return Math.round(((monthlyPrice - pricePerMonth) / monthlyPrice) * 100);
};

export const getSubscriptionFeatures = (tierId: string): Feature[] => {
  return Object.values(FEATURES).filter((feature) =>
    feature.availableInTiers.includes(tierId),
  );
};

export const checkFeatureAccess = (
  userTier: string,
  featureId: string,
): boolean => {
  const feature = FEATURES[featureId];
  if (!feature) return false;
  return feature.availableInTiers.includes(userTier);
};

export const getTierLimitations = (tier: string) => {
  const subscription = SUBSCRIPTION_TIERS[tier.toUpperCase()];
  return subscription?.limitations || null;
};

// Stripe configuration for web payments (20% discount)
export const STRIPE_WEB_DISCOUNT = 0.2; // 20% discount for web purchases

export const getWebPrice = (originalPrice: number): number => {
  return Number((originalPrice * (1 - STRIPE_WEB_DISCOUNT)).toFixed(2));
};

// Promotional offers
export const PROMOTIONS = {
  FIRST_TIME_USER: {
    id: "first_time_50",
    name: "50% Off First Month",
    description: "Get 50% off your first month of any subscription",
    discountPercentage: 50,
    applicableTo: ["plus", "gold", "premium"],
    validForDays: 7, // Valid for 7 days after account creation
  },
  VALENTINE_SPECIAL: {
    id: "valentine_2025",
    name: "Valentine's Day Special",
    description: "30% off all annual plans",
    discountPercentage: 30,
    applicableTo: ["yearly"],
    validFrom: new Date("2025-02-01"),
    validUntil: new Date("2025-02-15"),
  },
  REFER_A_FRIEND: {
    id: "referral_bonus",
    name: "Refer a Friend",
    description: "Get 1 month free when your friend subscribes",
    rewardType: "free_month",
    minimumTier: "plus",
  },
};

export default {
  FEATURES,
  SUBSCRIPTION_TIERS,
  BOOSTS,
  DATE_EVENT_PACKS,
  PROMOTIONS,
  getPricePerMonth,
  getSavingsPercentage,
  getSubscriptionFeatures,
  checkFeatureAccess,
  getTierLimitations,
  getWebPrice,
};
