import { supabase } from "@/lib/supabase";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Mock data structure for date details
interface DateDetails {
  date: {
    id: string;
    description: string | null;
    date_time: string;
    max_participants: number;
    current_participants: number;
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
    profiles: {
      id: string;
      first_name: string;
      photos: Array<{ url: string }>;
    };
  };
  participants: Array<{
    profiles: {
      id: string;
      first_name: string;
      photos: Array<{ url: string }>;
    };
  }>;
}

// Hook to fetch date details with participants
export const useDateDetails = (dateId: string) => {
  return useQuery<DateDetails>({
    queryKey: ['date-details', dateId],
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)('get_date_details', {
        p_date_id: dateId
      });

      if (error) {
        console.error('Error fetching date details:', error);
        throw error;
      }

      return data;
    },
    enabled: !!dateId,
  });
};

// Hook to send join request
export const useSendJoinRequest = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (dateId: string) => {
      const { data, error } = await (supabase.rpc as any)('send_join_request', {
        p_date_id: dateId
      });

      if (error) {
        console.error('Error sending join request:', error);
        throw error;
      }

      return data;
    },
    onSuccess: (_, dateId) => {
      // Invalidate date details to refresh the UI
      queryClient.invalidateQueries({ queryKey: ['date-details', dateId] });
      queryClient.invalidateQueries({ queryKey: ['available-dates'] });
      queryClient.invalidateQueries({ queryKey: ['user-request-status', dateId] });
    },
  });
};

// Hook to fetch pending requests for a date (for date creators)
export const useDateRequests = (dateId: string) => {
  return useQuery({
    queryKey: ['date-requests', dateId],
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)('get_date_requests', {
        p_date_id: dateId
      });

      if (error) {
        console.error('Error fetching date requests:', error);
        throw error;
      }

      return data;
    },
    enabled: !!dateId,
  });
};

// Hook to check if user has already sent a request for a specific date
export const useUserRequestStatus = (dateId: string) => {
  return useQuery({
    queryKey: ['user-request-status', dateId],
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)('check_user_request_status', {
        p_date_id: dateId
      });

      if (error) {
        console.error('Error checking user request status:', error);
        throw error;
      }

      return data;
    },
    enabled: !!dateId,
  });
};

// Hook to approve/reject date requests
export const useManageRequest = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ requestId, action, dateId }: { 
      requestId: string; 
      action: 'accept' | 'reject';
      dateId: string;
    }) => {
      const { data, error } = await (supabase.rpc as any)('manage_date_request', {
        p_request_id: requestId,
        p_action: action
      });

      if (error) {
        console.error('Error managing request:', error);
        throw error;
      }

      return data;
    },
    onSuccess: (_, { dateId }) => {
      // Invalidate both requests and date details to refresh participant count
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['date-requests', dateId] });
        queryClient.invalidateQueries({ queryKey: ['date-details', dateId] });
      }, 100);
    },
  });
};
