import { supabase } from "@/lib/supabase";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Types
export interface DirectDateRequest {
  id: string;
  requester_id: string;
  requester_name?: string;
  requester_photos?: any[];
  recipient_id: string;
  recipient_name?: string;
  recipient_photos?: any[];
  date_type_name?: string;
  date_type_emoji?: string;
  venue_type_name?: string;
  proposed_date?: string;
  proposed_time_flexibility?: string;
  message?: string;
  status: "pending" | "accepted" | "rejected" | "expired" | "cancelled";
  rejection_reason?: string;
  date_id?: string;
  created_at: string;
  expires_at: string;
  direction?: "sent" | "received";
}

export interface SendDirectDateRequestParams {
  recipientId: string;
  dateTypeId?: number;
  venueTypeId?: number;
  proposedDate?: string;
  proposedTimeFlexibility?: string;
  message?: string;
}

export interface RespondToRequestParams {
  requestId: string;
  accept: boolean;
  rejectionReason?: string;
  venueId?: number;
  finalDateTime?: string;
  dateDescription?: string;
}

// Hook to send a direct date request
export const useSendDirectDateRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: SendDirectDateRequestParams) => {
      const { data, error } = await supabase.rpc("send_direct_date_request", {
        p_recipient_id: params.recipientId,
        p_date_type_id: params.dateTypeId || null,
        p_venue_type_id: params.venueTypeId || null,
        p_proposed_date: params.proposedDate || null,
        p_proposed_time_flexibility: params.proposedTimeFlexibility || "flexible",
        p_message: params.message || null,
      });

      if (error) throw error;
      if (!data?.success) {
        throw new Error(data?.error || "Failed to send date request");
      }

      return data;
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ["direct-date-requests"] });
      queryClient.invalidateQueries({ queryKey: ["usage-tracking"] });
    },
  });
};

// Hook to get pending direct date requests
export const usePendingDirectDateRequests = () => {
  return useQuery<DirectDateRequest[]>({
    queryKey: ["direct-date-requests", "pending"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_pending_direct_date_requests");

      if (error) {
        console.error("Error fetching pending requests:", error);
        throw error;
      }

      return data || [];
    },
    refetchInterval: 30000, // Refetch every 30 seconds
  });
};

// Hook to respond to a direct date request
export const useRespondToDirectDateRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: RespondToRequestParams) => {
      const { data, error } = await supabase.rpc("respond_to_direct_date_request", {
        p_request_id: params.requestId,
        p_accept: params.accept,
        p_rejection_reason: params.rejectionReason || null,
        p_venue_id: params.venueId || null,
        p_final_date_time: params.finalDateTime || null,
        p_date_description: params.dateDescription || null,
      });

      if (error) throw error;
      if (!data?.success) {
        throw new Error(data?.error || "Failed to respond to request");
      }

      return data;
    },
    onSuccess: (data) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ["direct-date-requests"] });

      // If accepted and date was created, invalidate dates queries
      if (data.date_id) {
        queryClient.invalidateQueries({ queryKey: ["my-dates"] });
        queryClient.invalidateQueries({ queryKey: ["matched-dates"] });
      }
    },
  });
};

// Hook to get all direct date request history
export const useDirectDateRequestHistory = () => {
  return useQuery<DirectDateRequest[]>({
    queryKey: ["direct-date-requests", "history"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("direct_date_requests")
        .select(`
          *,
          requester:profiles!requester_id(id, first_name, photos),
          recipient:profiles!recipient_id(id, first_name, photos),
          date_type:date_types(name, emoji),
          venue_type:venue_types(name, emoji)
        `)
        .or(`requester_id.eq.${(await supabase.auth.getUser()).data.user?.id},recipient_id.eq.${(await supabase.auth.getUser()).data.user?.id}`)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching request history:", error);
        throw error;
      }

      // Transform the data
      const transformed = data?.map((request) => ({
        ...request,
        requester_name: request.requester?.first_name,
        requester_photos: request.requester?.photos,
        recipient_name: request.recipient?.first_name,
        recipient_photos: request.recipient?.photos,
        date_type_name: request.date_type?.name,
        date_type_emoji: request.date_type?.emoji,
        venue_type_name: request.venue_type?.name,
        direction: request.requester_id === (await supabase.auth.getUser()).data.user?.id ? "sent" : "received",
      }));

      return transformed || [];
    },
  });
};

// Hook to get request count for a specific user
export const useDirectDateRequestCount = (userId?: string) => {
  return useQuery<{ sent: number; received: number; accepted: number }>({
    queryKey: ["direct-date-requests", "count", userId],
    queryFn: async () => {
      if (!userId) throw new Error("User ID required");

      const [sentResult, receivedResult, acceptedResult] = await Promise.all([
        supabase
          .from("direct_date_requests")
          .select("id", { count: "exact" })
          .eq("requester_id", userId),
        supabase
          .from("direct_date_requests")
          .select("id", { count: "exact" })
          .eq("recipient_id", userId),
        supabase
          .from("direct_date_requests")
          .select("id", { count: "exact" })
          .eq("recipient_id", userId)
          .eq("status", "accepted"),
      ]);

      return {
        sent: sentResult.count || 0,
        received: receivedResult.count || 0,
        accepted: acceptedResult.count || 0,
      };
    },
    enabled: !!userId,
  });
};

// Hook to check if can send request to a specific user
export const useCanSendRequestToUser = (recipientId?: string) => {
  return useQuery<boolean>({
    queryKey: ["direct-date-requests", "can-send", recipientId],
    queryFn: async () => {
      if (!recipientId) return false;

      const userId = (await supabase.auth.getUser()).data.user?.id;
      if (!userId) return false;

      // Check for existing pending request
      const { data, error } = await supabase
        .from("direct_date_requests")
        .select("id")
        .eq("requester_id", userId)
        .eq("recipient_id", recipientId)
        .eq("status", "pending")
        .single();

      // No existing request means we can send
      return !data && !error;
    },
    enabled: !!recipientId,
  });
};

// Hook to get remaining daily requests
export const useRemainingDirectDateRequests = () => {
  return useQuery<number>({
    queryKey: ["direct-date-requests", "remaining"],
    queryFn: async () => {
      const userId = (await supabase.auth.getUser()).data.user?.id;
      if (!userId) return 0;

      // Get user's subscription tier and usage
      const [subscriptionResult, usageResult] = await Promise.all([
        supabase
          .from("subscriptions")
          .select("tier")
          .eq("user_id", userId)
          .single(),
        supabase
          .from("usage_tracking")
          .select("daily_direct_date_requests")
          .eq("user_id", userId)
          .single(),
      ]);

      const tier = subscriptionResult.data?.tier || "free";
      const used = usageResult.data?.daily_direct_date_requests || 0;

      // Define limits per tier
      const limits: Record<string, number> = {
        free: 0,
        plus: 2,
        gold: 6,
        premium: 10,
      };

      const limit = limits[tier] || 0;
      return Math.max(0, limit - used);
    },
    refetchInterval: 60000, // Refetch every minute
  });
};
