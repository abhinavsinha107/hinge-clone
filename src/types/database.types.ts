export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      activity_levels: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      alcohol: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      causes: {
        Row: {
          icon: string | null
          id: number
          name: string
        }
        Insert: {
          icon?: string | null
          id?: number
          name: string
        }
        Update: {
          icon?: string | null
          id?: number
          name?: string
        }
        Relationships: []
      }
      children: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      cities: {
        Row: {
          created_at: string | null
          id: number
          is_active: boolean | null
          name: string
        }
        Insert: {
          created_at?: string | null
          id?: number
          is_active?: boolean | null
          name: string
        }
        Update: {
          created_at?: string | null
          id?: number
          is_active?: boolean | null
          name?: string
        }
        Relationships: []
      }
      covid_vaccine: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      date_requests: {
        Row: {
          created_at: string
          date_id: string
          id: string
          profile_id: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          date_id: string
          id?: string
          profile_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          date_id?: string
          id?: string
          profile_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "date_requests_date_id_fkey"
            columns: ["date_id"]
            isOneToOne: false
            referencedRelation: "dates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "date_requests_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      date_types: {
        Row: {
          created_at: string | null
          description: string | null
          emoji: string | null
          id: number
          is_active: boolean | null
          max_participants: number
          name: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          emoji?: string | null
          id?: number
          is_active?: boolean | null
          max_participants?: number
          name: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          emoji?: string | null
          id?: number
          is_active?: boolean | null
          max_participants?: number
          name?: string
        }
        Relationships: []
      }
      dates: {
        Row: {
          created_at: string
          creator_id: string
          current_participants: number
          date_time: string
          date_type_id: number
          description: string | null
          id: string
          max_participants: number
          status: string
          updated_at: string
          venue_id: number
          venue_type_id: number
        }
        Insert: {
          created_at?: string
          creator_id: string
          current_participants?: number
          date_time: string
          date_type_id: number
          description?: string | null
          id?: string
          max_participants: number
          status?: string
          updated_at?: string
          venue_id: number
          venue_type_id: number
        }
        Update: {
          created_at?: string
          creator_id?: string
          current_participants?: number
          date_time?: string
          date_type_id?: number
          description?: string | null
          id?: string
          max_participants?: number
          status?: string
          updated_at?: string
          venue_id?: number
          venue_type_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "dates_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dates_date_type_id_fkey"
            columns: ["date_type_id"]
            isOneToOne: false
            referencedRelation: "date_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dates_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dates_venue_type_id_fkey"
            columns: ["venue_type_id"]
            isOneToOne: false
            referencedRelation: "venue_types"
            referencedColumns: ["id"]
          },
        ]
      }
      education_levels: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      ethnicities: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      family_plans: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      genders: {
        Row: {
          id: number
          name: string
          plural_name: string | null
        }
        Insert: {
          id?: number
          name: string
          plural_name?: string | null
        }
        Update: {
          id?: number
          name?: string
          plural_name?: string | null
        }
        Relationships: []
      }
      interaction_status: {
        Row: {
          id: number
          status: string
        }
        Insert: {
          id?: number
          status: string
        }
        Update: {
          id?: number
          status?: string
        }
        Relationships: []
      }
      interactions: {
        Row: {
          actor_id: string
          answer_id: string | null
          created_at: string
          id: string
          photo_id: string | null
          status_id: number
          target_id: string
          updated_at: string
          updated_by: string
        }
        Insert: {
          actor_id: string
          answer_id?: string | null
          created_at?: string
          id?: string
          photo_id?: string | null
          status_id: number
          target_id: string
          updated_at?: string
          updated_by: string
        }
        Update: {
          actor_id?: string
          answer_id?: string | null
          created_at?: string
          id?: string
          photo_id?: string | null
          status_id?: number
          target_id?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "interactions_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interactions_answer_id_fkey"
            columns: ["answer_id"]
            isOneToOne: false
            referencedRelation: "profile_answers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interactions_photo_id_fkey"
            columns: ["photo_id"]
            isOneToOne: false
            referencedRelation: "profile_photos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interactions_status_id_fkey"
            columns: ["status_id"]
            isOneToOne: false
            referencedRelation: "interaction_status"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interactions_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interactions_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      interests: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      job_titles: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      looking_for: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      pets: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      political_orientations: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      profile_answers: {
        Row: {
          answer_order: number
          answer_text: string
          created_at: string
          id: string
          is_active: boolean
          profile_id: string
          prompt_id: number
        }
        Insert: {
          answer_order: number
          answer_text: string
          created_at?: string
          id?: string
          is_active: boolean
          profile_id: string
          prompt_id: number
        }
        Update: {
          answer_order?: number
          answer_text?: string
          created_at?: string
          id?: string
          is_active?: boolean
          profile_id?: string
          prompt_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "profile_answers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_answers_prompt_id_fkey"
            columns: ["prompt_id"]
            isOneToOne: false
            referencedRelation: "prompts"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_causes: {
        Row: {
          cause_id: number
          profile_id: string
        }
        Insert: {
          cause_id: number
          profile_id: string
        }
        Update: {
          cause_id?: number
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_causes_cause_id_fkey"
            columns: ["cause_id"]
            isOneToOne: false
            referencedRelation: "causes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_causes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_ethnicities: {
        Row: {
          ethnicity_id: number
          profile_id: string
        }
        Insert: {
          ethnicity_id: number
          profile_id: string
        }
        Update: {
          ethnicity_id?: number
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_ethnicities_ethnicity_id_fkey"
            columns: ["ethnicity_id"]
            isOneToOne: false
            referencedRelation: "ethnicities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_ethnicities_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_ethnicity_preferences: {
        Row: {
          ethnicity_id: number
          profile_id: string
        }
        Insert: {
          ethnicity_id: number
          profile_id: string
        }
        Update: {
          ethnicity_id?: number
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_ethnicity_preferences_ethnicity_id_fkey"
            columns: ["ethnicity_id"]
            isOneToOne: false
            referencedRelation: "ethnicities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_ethnicity_preferences_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_gender_preferences: {
        Row: {
          gender_id: number
          profile_id: string
        }
        Insert: {
          gender_id: number
          profile_id: string
        }
        Update: {
          gender_id?: number
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_gender_preferences_gender_id_fkey"
            columns: ["gender_id"]
            isOneToOne: false
            referencedRelation: "genders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_gender_preferences_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_interests: {
        Row: {
          interest_id: number
          profile_id: string
        }
        Insert: {
          interest_id: number
          profile_id: string
        }
        Update: {
          interest_id?: number
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_interests_interest_id_fkey"
            columns: ["interest_id"]
            isOneToOne: false
            referencedRelation: "interests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_interests_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_pets: {
        Row: {
          pet_id: number
          profile_id: string
        }
        Insert: {
          pet_id: number
          profile_id: string
        }
        Update: {
          pet_id?: number
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_pets_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_pets_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_photos: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          photo_order: number
          photo_url: string
          profile_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active: boolean
          photo_order: number
          photo_url: string
          profile_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          photo_order?: number
          photo_url?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_photos_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_pronouns: {
        Row: {
          profile_id: string
          pronoun_id: number
        }
        Insert: {
          profile_id: string
          pronoun_id: number
        }
        Update: {
          profile_id?: string
          pronoun_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "profile_pronouns_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_pronouns_pronoun_id_fkey"
            columns: ["pronoun_id"]
            isOneToOne: false
            referencedRelation: "pronouns"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_qualities: {
        Row: {
          profile_id: string
          quality_id: number
        }
        Insert: {
          profile_id: string
          quality_id: number
        }
        Update: {
          profile_id?: string
          quality_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "profile_qualities_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_qualities_quality_id_fkey"
            columns: ["quality_id"]
            isOneToOne: false
            referencedRelation: "qualities"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          activity_level_id: number | null
          alcohol_id: number | null
          bio: string | null
          children_id: number | null
          covid_vaccine_id: number | null
          created_at: string
          dob: string | null
          education_level_id: number | null
          family_plan_id: number | null
          favorite_interest_id: number | null
          first_name: string | null
          gender_id: number | null
          height_cm: number | null
          id: string
          job_title_id: number | null
          last_name: string | null
          latitude: number | null
          location: unknown | null
          longitude: number | null
          looking_for_id: number | null
          max_age: number | null
          max_distance_km: number | null
          min_age: number | null
          neighborhood: string | null
          phone: string | null
          political_orientation_id: number | null
          religion_id: number | null
          sexuality_id: number | null
          smoking_id: number | null
          updated_at: string
          user_id: string | null
          zodiac_sign_id: number | null
        }
        Insert: {
          activity_level_id?: number | null
          alcohol_id?: number | null
          bio?: string | null
          children_id?: number | null
          covid_vaccine_id?: number | null
          created_at?: string
          dob?: string | null
          education_level_id?: number | null
          family_plan_id?: number | null
          favorite_interest_id?: number | null
          first_name?: string | null
          gender_id?: number | null
          height_cm?: number | null
          id?: string
          job_title_id?: number | null
          last_name?: string | null
          latitude?: number | null
          location?: unknown | null
          longitude?: number | null
          looking_for_id?: number | null
          max_age?: number | null
          max_distance_km?: number | null
          min_age?: number | null
          neighborhood?: string | null
          phone?: string | null
          political_orientation_id?: number | null
          religion_id?: number | null
          sexuality_id?: number | null
          smoking_id?: number | null
          updated_at?: string
          user_id?: string | null
          zodiac_sign_id?: number | null
        }
        Update: {
          activity_level_id?: number | null
          alcohol_id?: number | null
          bio?: string | null
          children_id?: number | null
          covid_vaccine_id?: number | null
          created_at?: string
          dob?: string | null
          education_level_id?: number | null
          family_plan_id?: number | null
          favorite_interest_id?: number | null
          first_name?: string | null
          gender_id?: number | null
          height_cm?: number | null
          id?: string
          job_title_id?: number | null
          last_name?: string | null
          latitude?: number | null
          location?: unknown | null
          longitude?: number | null
          looking_for_id?: number | null
          max_age?: number | null
          max_distance_km?: number | null
          min_age?: number | null
          neighborhood?: string | null
          phone?: string | null
          political_orientation_id?: number | null
          religion_id?: number | null
          sexuality_id?: number | null
          smoking_id?: number | null
          updated_at?: string
          user_id?: string | null
          zodiac_sign_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_activity_level_id_fkey"
            columns: ["activity_level_id"]
            isOneToOne: false
            referencedRelation: "activity_levels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_alcohol_id_fkey"
            columns: ["alcohol_id"]
            isOneToOne: false
            referencedRelation: "alcohol"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_children_id_fkey"
            columns: ["children_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_covid_vaccine_id_fkey"
            columns: ["covid_vaccine_id"]
            isOneToOne: false
            referencedRelation: "covid_vaccine"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_education_level_id_fkey"
            columns: ["education_level_id"]
            isOneToOne: false
            referencedRelation: "education_levels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_family_plan_id_fkey"
            columns: ["family_plan_id"]
            isOneToOne: false
            referencedRelation: "family_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_favorite_interest_id_fkey"
            columns: ["favorite_interest_id"]
            isOneToOne: false
            referencedRelation: "interests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_gender_id_fkey"
            columns: ["gender_id"]
            isOneToOne: false
            referencedRelation: "genders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_job_title_id_fkey"
            columns: ["job_title_id"]
            isOneToOne: false
            referencedRelation: "job_titles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_looking_for_id_fkey"
            columns: ["looking_for_id"]
            isOneToOne: false
            referencedRelation: "looking_for"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_political_orientation_id_fkey"
            columns: ["political_orientation_id"]
            isOneToOne: false
            referencedRelation: "political_orientations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_religion_id_fkey"
            columns: ["religion_id"]
            isOneToOne: false
            referencedRelation: "religions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_sexuality_id_fkey"
            columns: ["sexuality_id"]
            isOneToOne: false
            referencedRelation: "sexualities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_smoking_id_fkey"
            columns: ["smoking_id"]
            isOneToOne: false
            referencedRelation: "smoking"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_zodiac_sign_id_fkey"
            columns: ["zodiac_sign_id"]
            isOneToOne: false
            referencedRelation: "zodiac_signs"
            referencedColumns: ["id"]
          },
        ]
      }
      prompts: {
        Row: {
          id: number
          question: string
        }
        Insert: {
          id?: number
          question: string
        }
        Update: {
          id?: number
          question?: string
        }
        Relationships: []
      }
      pronouns: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      qualities: {
        Row: {
          icon: string | null
          id: number
          name: string
        }
        Insert: {
          icon?: string | null
          id?: number
          name: string
        }
        Update: {
          icon?: string | null
          id?: number
          name?: string
        }
        Relationships: []
      }
      religions: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      sexualities: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      smoking: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      venue_types: {
        Row: {
          created_at: string
          emoji: string
          id: number
          is_active: boolean
          name: string
        }
        Insert: {
          created_at?: string
          emoji: string
          id?: number
          is_active?: boolean
          name: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: number
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      venues: {
        Row: {
          address: string | null
          city_id: number
          created_at: string | null
          description: string | null
          id: number
          image_url: string | null
          is_active: boolean | null
          name: string
          venue_type_id: number
        }
        Insert: {
          address?: string | null
          city_id: number
          created_at?: string | null
          description?: string | null
          id?: number
          image_url?: string | null
          is_active?: boolean | null
          name: string
          venue_type_id: number
        }
        Update: {
          address?: string | null
          city_id?: number
          created_at?: string | null
          description?: string | null
          id?: number
          image_url?: string | null
          is_active?: boolean | null
          name?: string
          venue_type_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "venues_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venues_venue_type_id_fkey"
            columns: ["venue_type_id"]
            isOneToOne: false
            referencedRelation: "venue_types"
            referencedColumns: ["id"]
          },
        ]
      }
      zodiac_signs: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_user_request_status: {
        Args: { p_date_id: string }
        Returns: Json
      }
      create_date: {
        Args: {
          p_date_time: string
          p_date_type_id: number
          p_description: string
          p_venue_id: number
          p_venue_type_id: number
        }
        Returns: string
      }
      get_available_dates: {
        Args: Record<PropertyKey, never>
        Returns: {
          city_name: string
          created_at: string
          creator_first_name: string
          creator_id: string
          current_participants: number
          date_time: string
          date_type_emoji: string
          date_type_id: number
          date_type_name: string
          description: string
          id: string
          max_participants: number
          request_status: string
          status: string
          updated_at: string
          venue_id: number
          venue_name: string
          venue_type_emoji: string
          venue_type_id: number
          venue_type_name: string
        }[]
      }
      get_date_details: {
        Args: { p_date_id: string }
        Returns: Json
      }
      get_date_requests: {
        Args: { p_date_id: string }
        Returns: Json
      }
      get_likes: {
        Args: Record<PropertyKey, never>
        Returns: {
          answer_text: string
          id: string
          photo_url: string
          profile: Json
          question: string
        }[]
      }
      get_matched_dates: {
        Args: Record<PropertyKey, never>
        Returns: {
          city_name: string
          created_at: string
          creator_first_name: string
          creator_id: string
          current_participants: number
          date_time: string
          date_type_emoji: string
          date_type_id: number
          date_type_name: string
          description: string
          id: string
          max_participants: number
          request_status: string
          status: string
          updated_at: string
          venue_id: number
          venue_name: string
          venue_type_emoji: string
          venue_type_id: number
          venue_type_name: string
        }[]
      }
      get_my_dates: {
        Args: Record<PropertyKey, never>
        Returns: {
          city_name: string
          created_at: string
          creator_first_name: string
          creator_id: string
          current_participants: number
          date_time: string
          date_type_emoji: string
          date_type_id: number
          date_type_name: string
          description: string
          id: string
          max_participants: number
          status: string
          updated_at: string
          venue_id: number
          venue_name: string
          venue_type_emoji: string
          venue_type_id: number
          venue_type_name: string
        }[]
      }
      get_profile: {
        Args: Record<PropertyKey, never>
        Returns: {
          activity_level: Json
          alcohol: Json
          answers: Json
          avatar_url: string
          bio: string
          causes: Json
          children: Json
          covid_vaccine: Json
          dob: string
          education_level: Json
          ethnicities: Json
          ethnicity_preferences: Json
          family_plan: Json
          favorite_interest: Json
          first_name: string
          gender: Json
          gender_preferences: Json
          height_cm: number
          id: string
          interests: Json
          job_title: Json
          last_name: string
          latitude: number
          longitude: number
          looking_for: Json
          max_age: number
          max_distance_km: number
          min_age: number
          neighborhood: string
          pets: Json
          phone: string
          photos: Json
          political_orientation: Json
          pronouns: Json
          qualities: Json
          religion: Json
          sexuality: Json
          smoking: Json
          zodiac_sign: Json
        }[]
      }
      get_profiles: {
        Args: { page_size: number }
        Returns: {
          age: number
          answers: Json
          children: string
          covid_vaccine: string
          ethnicities: string[]
          family_plan: string
          first_name: string
          gender: string
          height_cm: number
          id: string
          neighborhood: string
          pets: string[]
          photos: Json
          pronouns: string[]
          sexuality: string
          zodiac_sign: string
        }[]
      }
      like_profile: {
        Args: { answer?: string; photo?: string; profile: string }
        Returns: string
      }
      manage_date_request: {
        Args: { p_action: string; p_request_id: string }
        Returns: Json
      }
      match: {
        Args: { interaction: string }
        Returns: undefined
      }
      remove_like: {
        Args: { interaction: string }
        Returns: undefined
      }
      review_profiles: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      send_join_request: {
        Args: { p_date_id: string }
        Returns: Json
      }
      skip_profile: {
        Args: { profile: string }
        Returns: string
      }
      unmatch: {
        Args: { interaction: string }
        Returns: undefined
      }
      update_age_range: {
        Args: { max_age: number; min_age: number }
        Returns: undefined
      }
      update_distance: {
        Args: { distance: number }
        Returns: undefined
      }
      update_ethnicity_preferences: {
        Args: { ethnicity_preferences: number[] }
        Returns: undefined
      }
      update_gender_preferences: {
        Args: { gender_preferences: number[] }
        Returns: undefined
      }
      update_location: {
        Args: { latitude: number; longitude: number; neighborhood: string }
        Returns: undefined
      }
      update_profile: {
        Args: {
          activity_level?: number
          alcohol?: number
          answers?: Json
          bio?: string
          causes?: number[]
          children?: number
          covid_vaccine?: number
          dob?: string
          education_level?: number
          ethnicities?: number[]
          family_plan?: number
          favorite_interest?: number
          first_name?: string
          gender?: number
          gender_preferences?: number[]
          height_cm?: number
          interests?: number[]
          job_title?: number
          last_name?: string
          latitude?: number
          longitude?: number
          looking_for?: number
          neighborhood?: string
          pets?: number[]
          photos?: Json
          political_orientation?: number
          pronouns?: number[]
          qualities?: number[]
          religion?: number
          sexuality?: number
          smoking?: number
          zodiac_sign?: number
        }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const

