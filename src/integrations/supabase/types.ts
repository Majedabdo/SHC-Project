export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      applications: {
        Row: {
          created_at: string | null
          id: string
          job_id: string
          job_seeker_id: string
          notes: string | null
          notes_internal: string | null
          status: Database["public"]["Enums"]["application_status"]
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          job_id: string
          job_seeker_id: string
          notes?: string | null
          notes_internal?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          job_id?: string
          job_seeker_id?: string
          notes?: string | null
          notes_internal?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_job_seeker_id_fkey"
            columns: ["job_seeker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      facilities: {
        Row: {
          address: string | null
          city: string
          created_at: string | null
          facility_name: string
          facility_type: Database["public"]["Enums"]["facility_type"]
          hr_manager_email: string | null
          hr_manager_name: string | null
          hr_manager_phone: string | null
          id: string
          logo_url: string | null
          region: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          address?: string | null
          city: string
          created_at?: string | null
          facility_name: string
          facility_type?: Database["public"]["Enums"]["facility_type"]
          hr_manager_email?: string | null
          hr_manager_name?: string | null
          hr_manager_phone?: string | null
          id?: string
          logo_url?: string | null
          region?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          address?: string | null
          city?: string
          created_at?: string | null
          facility_name?: string
          facility_type?: Database["public"]["Enums"]["facility_type"]
          hr_manager_email?: string | null
          hr_manager_name?: string | null
          hr_manager_phone?: string | null
          id?: string
          logo_url?: string | null
          region?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "facilities_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          benefits: string | null
          city: string
          closes_at: string | null
          created_at: string | null
          description: string | null
          experience_required: string | null
          facility_id: string
          id: string
          is_active: boolean | null
          job_type: Database["public"]["Enums"]["job_type"]
          requirements: string | null
          salary_max: number | null
          salary_min: number | null
          sector: Database["public"]["Enums"]["sector_type"]
          shift_type: Database["public"]["Enums"]["shift_type"] | null
          specialty: string
          title: string
          updated_at: string | null
          working_hours: string | null
        }
        Insert: {
          benefits?: string | null
          city: string
          closes_at?: string | null
          created_at?: string | null
          description?: string | null
          experience_required?: string | null
          facility_id: string
          id?: string
          is_active?: boolean | null
          job_type?: Database["public"]["Enums"]["job_type"]
          requirements?: string | null
          salary_max?: number | null
          salary_min?: number | null
          sector?: Database["public"]["Enums"]["sector_type"]
          shift_type?: Database["public"]["Enums"]["shift_type"] | null
          specialty: string
          title: string
          updated_at?: string | null
          working_hours?: string | null
        }
        Update: {
          benefits?: string | null
          city?: string
          closes_at?: string | null
          created_at?: string | null
          description?: string | null
          experience_required?: string | null
          facility_id?: string
          id?: string
          is_active?: boolean | null
          job_type?: Database["public"]["Enums"]["job_type"]
          requirements?: string | null
          salary_max?: number | null
          salary_min?: number | null
          sector?: Database["public"]["Enums"]["sector_type"]
          shift_type?: Database["public"]["Enums"]["shift_type"] | null
          specialty?: string
          title?: string
          updated_at?: string | null
          working_hours?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "jobs_facility_id_fkey"
            columns: ["facility_id"]
            isOneToOne: false
            referencedRelation: "facilities"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string | null
          id: string
          is_read: boolean | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          cv_url: string | null
          email: string
          id: string
          is_phone_verified: boolean | null
          language: Database["public"]["Enums"]["language_pref"] | null
          name: string
          phone: string | null
          preferred_city: string | null
          preferred_job_type: Database["public"]["Enums"]["job_type"] | null
          qualification: string | null
          role: Database["public"]["Enums"]["user_role"]
          specialty: string | null
          updated_at: string | null
          years_of_experience: number | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          cv_url?: string | null
          email: string
          id: string
          is_phone_verified?: boolean | null
          language?: Database["public"]["Enums"]["language_pref"] | null
          name: string
          phone?: string | null
          preferred_city?: string | null
          preferred_job_type?: Database["public"]["Enums"]["job_type"] | null
          qualification?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          specialty?: string | null
          updated_at?: string | null
          years_of_experience?: number | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          cv_url?: string | null
          email?: string
          id?: string
          is_phone_verified?: boolean | null
          language?: Database["public"]["Enums"]["language_pref"] | null
          name?: string
          phone?: string | null
          preferred_city?: string | null
          preferred_job_type?: Database["public"]["Enums"]["job_type"] | null
          qualification?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          specialty?: string | null
          updated_at?: string | null
          years_of_experience?: number | null
        }
        Relationships: []
      }
      saved_jobs: {
        Row: {
          created_at: string | null
          id: string
          job_id: string
          job_seeker_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          job_id: string
          job_seeker_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          job_id?: string
          job_seeker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_jobs_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_jobs_job_seeker_id_fkey"
            columns: ["job_seeker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      application_status:
        | "submitted"
        | "under_review"
        | "interview"
        | "accepted"
        | "rejected"
      facility_type: "hospital" | "clinic" | "lab" | "center"
      job_type: "full_time" | "part_time" | "locum"
      language_pref: "ar" | "en"
      sector_type: "government" | "private"
      shift_type: "morning" | "evening" | "rotation"
      user_role: "job_seeker" | "facility"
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
  public: {
    Enums: {
      application_status: [
        "submitted",
        "under_review",
        "interview",
        "accepted",
        "rejected",
      ],
      facility_type: ["hospital", "clinic", "lab", "center"],
      job_type: ["full_time", "part_time", "locum"],
      language_pref: ["ar", "en"],
      sector_type: ["government", "private"],
      shift_type: ["morning", "evening", "rotation"],
      user_role: ["job_seeker", "facility"],
    },
  },
} as const
