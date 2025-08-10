import { supabase } from "@/lib/supabase";
import { useQuery } from "@tanstack/react-query";

export const usePrompts = () => {
  return useQuery({
    queryKey: ["prompts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("prompts").select("*");

      if (error) {
        throw error;
      }

      return data;
    },
    initialData: [],
  });
};

export const useActivityLevels = () => {
  return useQuery({
    queryKey: ["activity_levels"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("activity_levels")
        .select("*");
      if (error) throw error;
      return data;
    },
    initialData: [],
  });
};

export const useEducationLevels = () => {
  return useQuery({
    queryKey: ["education_levels"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("education_levels")
        .select("*");
      if (error) throw error;
      return data;
    },
    initialData: [],
  });
};

export const useAlcohol = () => {
  return useQuery({
    queryKey: ["alcohol"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("alcohol")
        .select("*");
      if (error) throw error;
      return data;
    },
    initialData: [],
  });
};

export const useSmoking = () => {
  return useQuery({
    queryKey: ["smoking"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("smoking")
        .select("*");
      if (error) throw error;
      return data;
    },
    initialData: [],
  });
};

export const useLookingFor = () => {
  return useQuery({
    queryKey: ["looking_for"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("looking_for")
        .select("*");
      if (error) throw error;
      return data;
    },
    initialData: [],
  });
};

export const useReligions = () => {
  return useQuery({
    queryKey: ["religions"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("religions")
        .select("*");
      if (error) throw error;
      return data;
    },
    initialData: [],
  });
};

export const usePoliticalOrientations = () => {
  return useQuery({
    queryKey: ["political_orientations"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("political_orientations")
        .select("*");
      if (error) throw error;
      return data;
    },
    initialData: [],
  });
};

export const useJobTitles = () => {
  return useQuery({
    queryKey: ["job_titles"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("job_titles")
        .select("*");
      if (error) throw error;
      return data;
    },
    initialData: [],
  });
};

export const useInterests = () => {
  return useQuery({
    queryKey: ["interests"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("interests")
        .select("*");
      if (error) throw error;
      return data;
    },
    initialData: [],
  });
};

export const useCauses = () => {
  return useQuery({
    queryKey: ["causes"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("causes")
        .select("*");
      if (error) throw error;
      return data;
    },
    initialData: [],
  });
};

export const useQualities = () => {
  return useQuery({
    queryKey: ["qualities"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("qualities")
        .select("*");
      if (error) throw error;
      return data;
    },
    initialData: [],
  });
};

export const useChildren = () => {
  return useQuery({
    queryKey: ["children"],
    queryFn: async () => {
      const { data, error } = await supabase.from("children").select("*");

      if (error) {
        throw error;
      }

      return data;
    },
    initialData: [],
  });
};

export const useCovidVaccine = () => {
  return useQuery({
    queryKey: ["covid_vaccine"],
    queryFn: async () => {
      const { data, error } = await supabase.from("covid_vaccine").select("*");

      if (error) {
        throw error;
      }

      return data;
    },
    initialData: [],
  });
};

export const useEthnicities = () => {
  return useQuery({
    queryKey: ["ethnicities"],
    queryFn: async () => {
      const { data, error } = await supabase.from("ethnicities").select("*");

      if (error) {
        throw error;
      }

      return data;
    },
    initialData: [],
  });
};

export const useFamilyPlans = () => {
  return useQuery({
    queryKey: ["family_plans"],
    queryFn: async () => {
      const { data, error } = await supabase.from("family_plans").select("*");

      if (error) {
        throw error;
      }

      return data;
    },
    initialData: [],
  });
};

export const useGenders = () => {
  return useQuery({
    queryKey: ["genders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("genders").select("*");

      if (error) {
        throw error;
      }

      return data;
    },
    initialData: [],
  });
};

export const usePets = () => {
  return useQuery({
    queryKey: ["pets"],
    queryFn: async () => {
      const { data, error } = await supabase.from("pets").select("*");

      if (error) {
        throw error;
      }

      return data;
    },
    initialData: [],
  });
};

export const usePronouns = () => {
  return useQuery({
    queryKey: ["pronouns"],
    queryFn: async () => {
      const { data, error } = await supabase.from("pronouns").select("*");

      if (error) {
        throw error;
      }

      return data;
    },
    initialData: [],
  });
};

export const useSexualities = () => {
  return useQuery({
    queryKey: ["sexualities"],
    queryFn: async () => {
      const { data, error } = await supabase.from("sexualities").select("*");

      if (error) {
        throw error;
      }

      return data;
    },
    initialData: [],
  });
};

export const useZodiacSigns = () => {
  return useQuery({
    queryKey: ["zodiac_signs"],
    queryFn: async () => {
      const { data, error } = await supabase.from("zodiac_signs").select("*");

      if (error) {
        throw error;
      }

      return data;
    },
    initialData: [],
  });
};
