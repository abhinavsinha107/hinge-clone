import { supabase } from '@/lib/supabase';
import { useQuery } from '@tanstack/react-query';
import { Database } from '@/types/database.types';

export type DateType = Database['public']['Tables']['date_types']['Row'];

export const useDateTypes = () => {
  return useQuery({
    queryKey: ['date-types'],
    queryFn: async (): Promise<DateType[]> => {
      const { data, error } = await supabase
        .from('date_types')
        .select('*')
        .eq('is_active', true)
        .order('max_participants');

      if (error) {
        throw new Error(`Failed to fetch date types: ${error.message}`);
      }

      return data || [];
    },
  });
};
