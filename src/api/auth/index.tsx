import { supabase } from "@/lib/supabase";
import { useMutation } from "@tanstack/react-query";

export const useSignInWithOtp = () => {
  return useMutation({
    mutationFn: async (phone: string) => {
      console.log("Attempting to send OTP to phone:", phone);

      let { error } = await supabase.auth.signInWithOtp({
        phone,
      });

      if (error) {
        console.error("OTP send failed:", error);
        console.error("Error code:", error.code);
        console.error("Error message:", error.message);

        let message = "Something went wrong, please try again later.";

        switch (error.code) {
          case "sms_send_failed":
            message =
              "Please ensure your phone number is correct and try again.";
            break;
          case "over_sms_send_rate_limit":
            message = "Too many attempts. Please try again later.";
            break;
        }
        throw new Error(message);
      }

      console.log("OTP sent successfully to:", phone);
      return true;
    },
  });
};

export const useVerifyOtp = () => {
  return useMutation({
    mutationFn: async ({ phone, token }: { phone: string; token: string }) => {
      let { data, error } = await supabase.auth.verifyOtp({
        phone,
        token,
        type: "sms",
      });

      if (error) {
        let message = "Something went wrong, please try again later.";

        switch (error.code) {
          case "otp_expired":
            message = "Your code is either invalid or expired.";
            break;
        }
        throw new Error(message);
      }

      // Return the session data
      return data;
    },
  });
};

export const useSignOut = () => {
  return useMutation({
    mutationFn: async () => {
      console.log("Starting logout process...");

      try {
        const { error } = await supabase.auth.signOut();

        if (error) {
          console.error("Logout error:", error);
          throw new Error(error.message);
        }

        console.log("Logout successful");
        return true;
      } catch (err) {
        console.error("Unexpected logout error:", err);
        throw err;
      }
    },
  });
};
