import { supabase } from '@/lib/supabase';
import { useQuery } from '@tanstack/react-query';
import { Database } from '@/types/database.types';

export type City = Database['public']['Tables']['cities']['Row'];
export type VenueRow = Database['public']['Tables']['venues']['Row'];
export type VenueType = Database['public']['Tables']['venue_types']['Row'];

export interface Venue extends VenueRow {
  city: City | null;
  venue_type: VenueType | null;
}

export const useCities = () => {
  return useQuery({
    queryKey: ['cities'],
    queryFn: async (): Promise<City[]> => {
      const { data, error } = await supabase
        .from('cities')
        .select('*')
        .eq('is_active', true)
        .order('name');

      if (error) {
        throw new Error(`Failed to fetch cities: ${error.message}`);
      }

      return data || [];
    },
  });
};

export const useVenuesByCity = (cityId: number | null, venueTypeId: number | null) => {
  return useQuery({
    queryKey: ['venues', cityId, venueTypeId],
    queryFn: async (): Promise<Venue[]> => {
      if (!cityId || !venueTypeId) {
        return [];
      }

      const { data, error } = await supabase
        .from('venues')
        .select(`
          *,
          city:cities(*),
          venue_type:venue_types(*)
        `)
        .eq('city_id', cityId)
        .eq('venue_type_id', venueTypeId)
        .eq('is_active', true)
        .order('name');

      if (error) {
        throw new Error(`Failed to fetch venues: ${error.message}`);
      }

      return data || [];
    },
    enabled: !!cityId && !!venueTypeId,
  });
};
