import { supabase } from "@/lib/supabase";
import { useQuery } from "@tanstack/react-query";

export interface City {
  id: number;
  name: string;
  state?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  created_at?: string;
  updated_at?: string;
}

// Hook to fetch all cities
export const useCities = () => {
  return useQuery<City[]>({
    queryKey: ["cities"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cities")
        .select("*")
        .order("name", { ascending: true });

      if (error) {
        console.error("Error fetching cities:", error);
        throw error;
      }

      return data || [];
    },
    staleTime: 1000 * 60 * 60, // Cache for 1 hour
    cacheTime: 1000 * 60 * 60 * 24, // Keep in cache for 24 hours
  });
};

// Hook to fetch cities by state
export const useCitiesByState = (state?: string) => {
  return useQuery<City[]>({
    queryKey: ["cities", "state", state],
    queryFn: async () => {
      if (!state) return [];

      const { data, error } = await supabase
        .from("cities")
        .select("*")
        .eq("state", state)
        .order("name", { ascending: true });

      if (error) {
        console.error("Error fetching cities by state:", error);
        throw error;
      }

      return data || [];
    },
    enabled: !!state,
    staleTime: 1000 * 60 * 60, // Cache for 1 hour
    cacheTime: 1000 * 60 * 60 * 24, // Keep in cache for 24 hours
  });
};

// Hook to fetch a single city
export const useCity = (cityId?: number) => {
  return useQuery<City>({
    queryKey: ["cities", cityId],
    queryFn: async () => {
      if (!cityId) throw new Error("City ID is required");

      const { data, error } = await supabase
        .from("cities")
        .select("*")
        .eq("id", cityId)
        .single();

      if (error) {
        console.error("Error fetching city:", error);
        throw error;
      }

      return data;
    },
    enabled: !!cityId,
    staleTime: 1000 * 60 * 60, // Cache for 1 hour
    cacheTime: 1000 * 60 * 60 * 24, // Keep in cache for 24 hours
  });
};

// Hook to search cities by name
export const useSearchCities = (searchQuery: string) => {
  return useQuery<City[]>({
    queryKey: ["cities", "search", searchQuery],
    queryFn: async () => {
      if (!searchQuery || searchQuery.length < 2) return [];

      const { data, error } = await supabase
        .from("cities")
        .select("*")
        .ilike("name", `%${searchQuery}%`)
        .order("name", { ascending: true })
        .limit(10);

      if (error) {
        console.error("Error searching cities:", error);
        throw error;
      }

      return data || [];
    },
    enabled: searchQuery.length >= 2,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    cacheTime: 1000 * 60 * 30, // Keep in cache for 30 minutes
  });
};

// Hook to get popular/featured cities
export const usePopularCities = () => {
  return useQuery<City[]>({
    queryKey: ["cities", "popular"],
    queryFn: async () => {
      // You can modify this query to fetch popular cities based on your criteria
      // For now, it fetches major cities (you might want to add a 'is_popular' flag in your database)
      const popularCityNames = [
        "New York",
        "Los Angeles",
        "Chicago",
        "Houston",
        "Phoenix",
        "Philadelphia",
        "San Antonio",
        "San Diego",
        "Dallas",
        "San Jose",
        "Austin",
        "Miami",
        "San Francisco",
        "Seattle",
        "Denver",
        "Boston",
        "Atlanta",
        "Las Vegas",
        "Portland",
        "Nashville"
      ];

      const { data, error } = await supabase
        .from("cities")
        .select("*")
        .in("name", popularCityNames)
        .order("name", { ascending: true });

      if (error) {
        console.error("Error fetching popular cities:", error);
        throw error;
      }

      return data || [];
    },
    staleTime: 1000 * 60 * 60 * 24, // Cache for 24 hours
    cacheTime: 1000 * 60 * 60 * 24 * 7, // Keep in cache for 7 days
  });
};

// Function to get nearby cities based on coordinates
export const getNearbyCity = async (latitude: number, longitude: number, radiusKm: number = 50): Promise<City[]> => {
  try {
    // This is a simplified version. For production, you might want to use PostGIS
    // or a proper geospatial query to find cities within a radius
    const { data, error } = await supabase
      .from("cities")
      .select("*")
      .gte("latitude", latitude - (radiusKm / 111)) // Rough approximation
      .lte("latitude", latitude + (radiusKm / 111))
      .gte("longitude", longitude - (radiusKm / (111 * Math.cos(latitude * Math.PI / 180))))
      .lte("longitude", longitude + (radiusKm / (111 * Math.cos(latitude * Math.PI / 180))))
      .order("name", { ascending: true });

    if (error) {
      console.error("Error fetching nearby cities:", error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error("Error in getNearbyCity:", error);
    return [];
  }
};
