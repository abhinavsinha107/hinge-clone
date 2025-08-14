import { supabase } from "@/lib/supabase";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Database } from "@/types/database.types";

// Types from generated database schema
type DateRow = Database['public']['Tables']['dates']['Row'];
type DateInsert = Database['public']['Tables']['dates']['Insert'];
type GetMyDatesResponse = Database['public']['Functions']['get_my_dates']['Returns'][0];

// Types for date creation
export interface CreateDateParams {
  dateTypeId: string;
  venueTypeId: string;
  venueId: string;
  description?: string;
  dateTime: string; // ISO string format
}

// Enhanced date response with related data for UI
export interface DateResponse {
  id: string;
  creator_id: string;
  date_type_id: number;
  venue_type_id: number;
  venue_id: number;
  description: string | null;
  date_time: string;
  max_participants: number;
  current_participants: number;
  status: string;
  created_at: string;
  updated_at: string;
  request_status?: string; // 'none', 'pending', 'accepted', 'rejected'
  // Related data for UI
  date_types: {
    name: string;
    emoji: string;
  };
  venue_types: {
    name: string;
    emoji: string;
  };
  venues: {
    name: string;
    cities: {
      name: string;
    };
  };
  profiles?: {
    first_name: string;
  };
}

// Hook to create a new date - simplified version using database function
export const useCreateDate = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (params: CreateDateParams) => {
      // Type assertion needed due to Supabase type generation limitations
      const { data, error } = await (supabase.rpc as any)('create_date', {
        p_date_type_id: parseInt(params.dateTypeId),
        p_venue_type_id: parseInt(params.venueTypeId),
        p_venue_id: parseInt(params.venueId),
        p_description: params.description || null,
        p_date_time: params.dateTime,
      });
      
      if (error) {
        console.error('Error creating date:', error);
        throw error;
      }
      
      return data;
    },
    onSuccess: () => {
      // Invalidate and refetch dates
      queryClient.invalidateQueries({ queryKey: ['my-dates'] });
    },
  });
};

// Hook to fetch user's created dates (for My Dates tab)
export const useMyDates = () => {
  return useQuery<DateResponse[]>({
    queryKey: ['my-dates'],
    queryFn: async () => {
      // Use the get_my_dates database function with type assertion
      const { data, error } = await (supabase.rpc as any)('get_my_dates');

      if (error) {
        console.error('Error fetching my dates:', error);
        throw error;
      }

      // Transform the flat data structure to match our expected format
      const transformedData: DateResponse[] = (data as GetMyDatesResponse[] || []).map((date: GetMyDatesResponse) => ({
        id: date.id,
        creator_id: '', // Not available in GetMyDatesResponse
        date_type_id: 0, // Not available in GetMyDatesResponse
        venue_type_id: 0, // Not available in GetMyDatesResponse
        venue_id: 0, // Not available in GetMyDatesResponse
        description: date.description,
        date_time: date.date_time,
        max_participants: date.max_participants,
        current_participants: date.current_participants,
        status: date.status,
        created_at: date.created_at,
        updated_at: date.updated_at,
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
        }
      }));

      return transformedData;
    },
    initialData: [],
  });
};

// Hook to fetch available dates (for Available tab)
export const useAvailableDates = () => {
  return useQuery<DateResponse[]>({
    queryKey: ['available-dates'],
    queryFn: async () => {
      // Use the get_available_dates database function with type assertion
      const { data, error } = await (supabase.rpc as any)('get_available_dates');

      if (error) {
        console.error('Error fetching available dates:', error);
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
