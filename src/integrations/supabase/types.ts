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
    PostgrestVersion: "14.5"
  }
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
      leads: {
        Row: {
          created_at: string | null
          email: string
          event_name: string | null
          id: string
          name: string
          phone: string | null
          profile_id: string
        }
        Insert: {
          created_at?: string | null
          email: string
          event_name?: string | null
          id?: string
          name: string
          phone?: string | null
          profile_id: string
        }
        Update: {
          created_at?: string | null
          email?: string
          event_name?: string | null
          id?: string
          name?: string
          phone?: string | null
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      nfc_reservations: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string
          notes: string | null
          phone: string | null
          quantity: number
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
          quantity?: number
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
          quantity?: number
        }
        Relationships: []
      }
      organization_members: {
        Row: {
          created_at: string
          created_by: string
          employee_reference: string | null
          id: string
          invited_email: string | null
          job_title: string | null
          joined_at: string | null
          organization_id: string
          role: string
          status: string
          team_id: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          created_by: string
          employee_reference?: string | null
          id?: string
          invited_email?: string | null
          job_title?: string | null
          joined_at?: string | null
          organization_id: string
          role?: string
          status?: string
          team_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          employee_reference?: string | null
          id?: string
          invited_email?: string | null
          job_title?: string | null
          joined_at?: string | null
          organization_id?: string
          role?: string
          status?: string
          team_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organization_member_team_same_org"
            columns: ["team_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "organization_teams"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "organization_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_teams: {
        Row: {
          code: string | null
          created_at: string
          created_by: string
          id: string
          name: string
          organization_id: string
          parent_team_id: string | null
          status: string
          team_type: string
          updated_at: string
        }
        Insert: {
          code?: string | null
          created_at?: string
          created_by: string
          id?: string
          name: string
          organization_id: string
          parent_team_id?: string | null
          status?: string
          team_type?: string
          updated_at?: string
        }
        Update: {
          code?: string | null
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          organization_id?: string
          parent_team_id?: string | null
          status?: string
          team_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_team_parent_same_org"
            columns: ["parent_team_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "organization_teams"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "organization_teams_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          brand_accent: string | null
          brand_primary: string | null
          country_code: string
          created_at: string
          created_by: string
          id: string
          industry: string | null
          legal_name: string | null
          logo_url: string | null
          name: string
          slug: string
          status: string
          updated_at: string
          verification_status: string
          website: string | null
        }
        Insert: {
          brand_accent?: string | null
          brand_primary?: string | null
          country_code?: string
          created_at?: string
          created_by: string
          id?: string
          industry?: string | null
          legal_name?: string | null
          logo_url?: string | null
          name: string
          slug: string
          status?: string
          updated_at?: string
          verification_status?: string
          website?: string | null
        }
        Update: {
          brand_accent?: string | null
          brand_primary?: string | null
          country_code?: string
          created_at?: string
          created_by?: string
          id?: string
          industry?: string | null
          legal_name?: string | null
          logo_url?: string | null
          name?: string
          slug?: string
          status?: string
          updated_at?: string
          verification_status?: string
          website?: string | null
        }
        Relationships: []
      }
      phone_numbers: {
        Row: {
          country_code: string
          created_at: string | null
          id: string
          is_public: boolean | null
          label: string
          number: string
          profile_id: string
        }
        Insert: {
          country_code?: string
          created_at?: string | null
          id?: string
          is_public?: boolean | null
          label?: string
          number: string
          profile_id: string
        }
        Update: {
          country_code?: string
          created_at?: string | null
          id?: string
          is_public?: boolean | null
          label?: string
          number?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "phone_numbers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          bio: string | null
          bio_public: boolean | null
          brand_accent: string | null
          brand_primary: string | null
          company: string | null
          company_logo_url: string | null
          company_public: boolean | null
          created_at: string | null
          email: string | null
          email_public: boolean | null
          event_mode_enabled: boolean | null
          event_name: string | null
          facebook: string | null
          facebook_public: boolean | null
          id: string
          instagram: string | null
          instagram_public: boolean | null
          is_active: boolean | null
          is_primary: boolean | null
          lead_capture_enabled: boolean | null
          linkedin: string | null
          linkedin_public: boolean | null
          name: string | null
          name_public: boolean | null
          nfc_purchased: boolean | null
          profile_label: string | null
          profile_photo_public: boolean | null
          profile_photo_url: string | null
          snapchat: string | null
          snapchat_public: boolean | null
          telegram: string | null
          telegram_public: boolean | null
          threads: string | null
          threads_public: boolean | null
          tiktok: string | null
          tiktok_public: boolean | null
          title: string | null
          title_public: boolean | null
          twitter: string | null
          twitter_public: boolean | null
          updated_at: string | null
          user_id: string
          username: string
          website: string | null
          website_public: boolean | null
          youtube: string | null
          youtube_public: boolean | null
          youtube_video_url: string | null
          youtube_video_url_public: boolean | null
        }
        Insert: {
          bio?: string | null
          bio_public?: boolean | null
          brand_accent?: string | null
          brand_primary?: string | null
          company?: string | null
          company_logo_url?: string | null
          company_public?: boolean | null
          created_at?: string | null
          email?: string | null
          email_public?: boolean | null
          event_mode_enabled?: boolean | null
          event_name?: string | null
          facebook?: string | null
          facebook_public?: boolean | null
          id?: string
          instagram?: string | null
          instagram_public?: boolean | null
          is_active?: boolean | null
          is_primary?: boolean | null
          lead_capture_enabled?: boolean | null
          linkedin?: string | null
          linkedin_public?: boolean | null
          name?: string | null
          name_public?: boolean | null
          nfc_purchased?: boolean | null
          profile_label?: string | null
          profile_photo_public?: boolean | null
          profile_photo_url?: string | null
          snapchat?: string | null
          snapchat_public?: boolean | null
          telegram?: string | null
          telegram_public?: boolean | null
          threads?: string | null
          threads_public?: boolean | null
          tiktok?: string | null
          tiktok_public?: boolean | null
          title?: string | null
          title_public?: boolean | null
          twitter?: string | null
          twitter_public?: boolean | null
          updated_at?: string | null
          user_id: string
          username: string
          website?: string | null
          website_public?: boolean | null
          youtube?: string | null
          youtube_public?: boolean | null
          youtube_video_url?: string | null
          youtube_video_url_public?: boolean | null
        }
        Update: {
          bio?: string | null
          bio_public?: boolean | null
          brand_accent?: string | null
          brand_primary?: string | null
          company?: string | null
          company_logo_url?: string | null
          company_public?: boolean | null
          created_at?: string | null
          email?: string | null
          email_public?: boolean | null
          event_mode_enabled?: boolean | null
          event_name?: string | null
          facebook?: string | null
          facebook_public?: boolean | null
          id?: string
          instagram?: string | null
          instagram_public?: boolean | null
          is_active?: boolean | null
          is_primary?: boolean | null
          lead_capture_enabled?: boolean | null
          linkedin?: string | null
          linkedin_public?: boolean | null
          name?: string | null
          name_public?: boolean | null
          nfc_purchased?: boolean | null
          profile_label?: string | null
          profile_photo_public?: boolean | null
          profile_photo_url?: string | null
          snapchat?: string | null
          snapchat_public?: boolean | null
          telegram?: string | null
          telegram_public?: boolean | null
          threads?: string | null
          threads_public?: boolean | null
          tiktok?: string | null
          tiktok_public?: boolean | null
          title?: string | null
          title_public?: boolean | null
          twitter?: string | null
          twitter_public?: boolean | null
          updated_at?: string | null
          user_id?: string
          username?: string
          website?: string | null
          website_public?: boolean | null
          youtube?: string | null
          youtube_public?: boolean | null
          youtube_video_url?: string | null
          youtube_video_url_public?: boolean | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_set_nfc_purchased: {
        Args: { p_email: string; p_value: boolean }
        Returns: string
      }
      create_own_profile: {
        Args: { p_email: string; p_is_primary?: boolean; p_username: string }
        Returns: {
          bio: string | null
          bio_public: boolean | null
          brand_accent: string | null
          brand_primary: string | null
          company: string | null
          company_logo_url: string | null
          company_public: boolean | null
          created_at: string | null
          email: string | null
          email_public: boolean | null
          event_mode_enabled: boolean | null
          event_name: string | null
          facebook: string | null
          facebook_public: boolean | null
          id: string
          instagram: string | null
          instagram_public: boolean | null
          is_active: boolean | null
          is_primary: boolean | null
          lead_capture_enabled: boolean | null
          linkedin: string | null
          linkedin_public: boolean | null
          name: string | null
          name_public: boolean | null
          nfc_purchased: boolean | null
          profile_label: string | null
          profile_photo_public: boolean | null
          profile_photo_url: string | null
          snapchat: string | null
          snapchat_public: boolean | null
          telegram: string | null
          telegram_public: boolean | null
          threads: string | null
          threads_public: boolean | null
          tiktok: string | null
          tiktok_public: boolean | null
          title: string | null
          title_public: boolean | null
          twitter: string | null
          twitter_public: boolean | null
          updated_at: string | null
          user_id: string
          username: string
          website: string | null
          website_public: boolean | null
          youtube: string | null
          youtube_public: boolean | null
          youtube_video_url: string | null
          youtube_video_url_public: boolean | null
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_own_profiles: {
        Args: never
        Returns: {
          bio: string | null
          bio_public: boolean | null
          brand_accent: string | null
          brand_primary: string | null
          company: string | null
          company_logo_url: string | null
          company_public: boolean | null
          created_at: string | null
          email: string | null
          email_public: boolean | null
          event_mode_enabled: boolean | null
          event_name: string | null
          facebook: string | null
          facebook_public: boolean | null
          id: string
          instagram: string | null
          instagram_public: boolean | null
          is_active: boolean | null
          is_primary: boolean | null
          lead_capture_enabled: boolean | null
          linkedin: string | null
          linkedin_public: boolean | null
          name: string | null
          name_public: boolean | null
          nfc_purchased: boolean | null
          profile_label: string | null
          profile_photo_public: boolean | null
          profile_photo_url: string | null
          snapchat: string | null
          snapchat_public: boolean | null
          telegram: string | null
          telegram_public: boolean | null
          threads: string | null
          threads_public: boolean | null
          tiktok: string | null
          tiktok_public: boolean | null
          title: string | null
          title_public: boolean | null
          twitter: string | null
          twitter_public: boolean | null
          updated_at: string | null
          user_id: string
          username: string
          website: string | null
          website_public: boolean | null
          youtube: string | null
          youtube_public: boolean | null
          youtube_video_url: string | null
          youtube_video_url_public: boolean | null
        }[]
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_public_phones: {
        Args: { p_profile_id: string }
        Returns: {
          country_code: string
          label: string
          number: string
        }[]
      }
      get_public_profile: {
        Args: { p_username: string }
        Returns: {
          bio: string
          bio_public: boolean
          company: string
          company_public: boolean
          email: string
          email_public: boolean
          event_mode_enabled: boolean
          event_name: string
          facebook: string
          facebook_public: boolean
          id: string
          instagram: string
          instagram_public: boolean
          linkedin: string
          linkedin_public: boolean
          name: string
          name_public: boolean
          profile_photo_public: boolean
          profile_photo_url: string
          snapchat: string
          snapchat_public: boolean
          telegram: string
          telegram_public: boolean
          threads: string
          threads_public: boolean
          tiktok: string
          tiktok_public: boolean
          title: string
          title_public: boolean
          twitter: string
          twitter_public: boolean
          username: string
          website: string
          website_public: boolean
          youtube: string
          youtube_public: boolean
          youtube_video_url: string
          youtube_video_url_public: boolean
        }[]
      }
      has_org_role: {
        Args: { p_organization_id: string; p_roles: string[] }
        Returns: boolean
      }
      is_active_org_member: {
        Args: { p_organization_id: string }
        Returns: boolean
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
