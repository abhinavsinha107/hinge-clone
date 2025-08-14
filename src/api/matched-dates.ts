import { supabase } from "@/lib/supabase";
import { useQuery } from "@tanstack/react-query";
import { DateResponse } from "./dates";

// Hook to fetch matched dates (dates where user's request was accepted)
export const useMatchedDates = () => {
  return useQuery<DateResponse[]>({
    queryKey: ['matched-dates'],
    queryFn: async () => {
      // Use the get_matched_dates database function
      const { data, error } = await (supabase.rpc as any)('get_matched_dates');

      if (error) {
        console.error('Error fetching matched dates:', error);
        throw error;
      }

      // Transform the flat data structure to match our expected format
      const transformedData: DateResponse[] = (data || []).map((date: any) => ({
        id: date.id,
        creator_id: date.creator_id,
        date_type_id: date.date_type_id,
        venue_type_id: date.venue_type_id,
        venue_id: date.venue_id,
        description: date.description,
        date_time: date.date_time,
        max_participants: date.max_participants,
        current_participants: date.current_participants,
        status: date.status,
        created_at: date.created_at,
        updated_at: date.updated_at,
        request_status: date.request_status,
        date_types: {
          name: date.date_type_name,
          emoji: date.date_type_emoji
        },
        venue_types: {
          name: date.venue_type_name,
          emoji: date.venue_type_emoji
        },
        venues: {
          name: date.venue_name,
          cities: {
            name: date.city_name
          }
        },
        profiles: {
          first_name: date.creator_first_name
        }
      }));

      return transformedData;
    },
    initialData: [],
  });
};
