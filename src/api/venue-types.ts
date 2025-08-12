import { supabase } from "@/lib/supabase";
import { useQuery } from "@tanstack/react-query";
import { Database } from "@/types/database.types";

export type VenueType = Database['public']['Tables']['venue_types']['Row'];

export const useVenueTypes = () => {
  return useQuery({
    queryKey: ["venue-types"],
    queryFn: async (): Promise<VenueType[]> => {
      const { data, error } = await supabase
        .from("venue_types")
        .select("*")
        .eq("is_active", true)
        .order("id");

      if (error) {
        throw new Error(error.message);
      }

      return data || [];
    },
  });
};
