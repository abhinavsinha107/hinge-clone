import { supabase } from "@/lib/supabase";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import { PrivateProfile } from "./types";

export const useMyProfile = () => {
  return useQuery<PrivateProfile | null>({
    queryKey: ["myProfile"],
    queryFn: async () => {
      let { data, error } = await supabase
        .rpc("get_profile")
        .returns<PrivateProfile>()
        .single();
      if (error) throw error;
      
      console.log("📝 Interests data:", (data as any)?.interests);
      console.log("⭐ Favorite interest:", (data as any)?.favorite_interest);
      
      return data;
    },
    initialData: null,
    // Resiliency options
    refetchOnReconnect: true,
    refetchOnMount: true,
    retry: (failureCount, _error) => failureCount < 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
    networkMode: "always",
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["updateProfile"],
    mutationFn: async (profile: PrivateProfile) => {
      const answers = profile.answers.map(
        ({ id, prompt_id, answer_text, answer_order }) => {
          return {
            id: id.startsWith("temp") ? null : id,
            prompt_id,
            answer_text,
            answer_order,
          };
        }
      );

      const uploadPhoto = async (photoUrl: string) => {
        const arraybuffer = await fetch(photoUrl).then((res) =>
          res.arrayBuffer()
        );
        const fileExt = photoUrl.split(".").pop()?.toLowerCase() ?? "jpeg";
        const filePath = `${
          profile.id
        }/photos/${Crypto.randomUUID()}.${fileExt}`;

        const { error } = await supabase.storage
          .from("profiles")
          .upload(filePath, arraybuffer, {
            contentType: `image/${fileExt}`,
          });

        if (error) {
          throw error;
        }

        const { data } = supabase.storage
          .from("profiles")
          .getPublicUrl(filePath);

        if (!data?.publicUrl) {
          throw error;
        }

        return data.publicUrl;
      };

      const photos = await Promise.all(
        profile.photos.map(async ({ id, photo_url, photo_order }) => {
          let photoUrl = photo_url;

          if (photoUrl.startsWith("file://")) {
            photoUrl = await uploadPhoto(photoUrl);
          }

          return {
            id: id.startsWith("temp") ? null : id,
            photo_url: photoUrl,
            photo_order,
          };
        })
      );

      let { error } = await (supabase as any).rpc("update_profile", {
        answers: answers,
        children: profile.children?.id,
        covid_vaccine: profile.covid_vaccine?.id,
        dob: profile.dob,
        ethnicities: profile.ethnicities.map((option) => option.id),
        family_plan: profile.family_plan?.id,
        first_name: profile.first_name,
        gender: profile.gender?.id,
        gender_preferences: profile.gender_preferences.map(
          (option) => option.id
        ),
        height_cm: profile.height_cm,
        last_name: profile.last_name,
        latitude: profile.latitude,
        longitude: profile.longitude,
        neighborhood: profile.neighborhood,
        pets: profile.pets.map((option) => option.id),
        photos: photos,
        pronouns: profile.pronouns.map((option) => option.id),
        sexuality: profile.sexuality?.id,
        zodiac_sign: profile.zodiac_sign?.id,
        // New vitals fields
        activity_level: profile.activity_level?.id,
        education_level: profile.education_level?.id,
        alcohol: profile.alcohol?.id,
        smoking: profile.smoking?.id,
        looking_for: profile.looking_for?.id,
        religion: profile.religion?.id,
        political_orientation: profile.political_orientation?.id,
        job_title: profile.job_title?.id,
        // Enhanced profile fields
        bio: profile.bio,
        favorite_interest: profile.favorite_interest?.id,
        interests: profile.interests?.map((interest) => interest.id),
        causes: profile.causes?.map((cause) => cause.id),
        qualities: profile.qualities?.map((quality) => quality.id),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myProfile"] });
    },
  });
};

export const useUpdateAgeRange = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      min_age,
      max_age,
    }: {
      min_age: number;
      max_age: number;
    }) => {
      const { error } = await supabase.rpc("update_age_range", {
        min_age: min_age,
        max_age: max_age,
      });

      if (error) {
        throw error;
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["myProfile"] });
      await queryClient.invalidateQueries({ queryKey: ["profiles"] });
    },
  });
};

export const useUpdateDistance = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ distance }: { distance: number }) => {
      const { error } = await supabase.rpc("update_distance", {
        distance: distance,
      });

      if (error) {
        throw error;
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["myProfile"] });
      await queryClient.invalidateQueries({ queryKey: ["profiles"] });
    },
  });
};

export const useUpdateEthnicityPreferences = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ ethnicities }: { ethnicities: number[] }) => {
      const { error } = await supabase.rpc("update_ethnicity_preferences", {
        ethnicity_preferences: ethnicities,
      });

      if (error) {
        throw error;
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["myProfile"] });
      await queryClient.invalidateQueries({ queryKey: ["profiles"] });
    },
  });
};

export const useUpdateGenderPreferences = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ genders }: { genders: number[] }) => {
      const { error } = await supabase.rpc("update_gender_preferences", {
        gender_preferences: genders,
      });

      if (error) {
        throw error;
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["myProfile"] });
      await queryClient.invalidateQueries({ queryKey: ["profiles"] });
    },
  });
};

export const useUpdateLocation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      latitude,
      longitude,
      neighborhood,
    }: {
      latitude: number;
      longitude: number;
      neighborhood: string;
    }) => {
      const { error } = await supabase.rpc("update_location", {
        latitude: latitude,
        longitude: longitude,
        neighborhood: neighborhood,
      });

      if (error) {
        throw error;
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["myProfile"] });
      await queryClient.invalidateQueries({ queryKey: ["profiles"] });
    },
  });
};
