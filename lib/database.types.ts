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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      announcements: {
        Row: {
          car_mileage: number | null
          car_name: string | null
          car_year: number | null
          category: string | null
          city: string | null
          content: string
          created_at: string | null
          details: Json | null
          end_date: string | null
          id: number
          listing_type: string | null
          price: number | null
          start_date: string | null
          status: string
          title: string
          type: string
          user_id: string | null
        }
        Insert: {
          car_mileage?: number | null
          car_name?: string | null
          car_year?: number | null
          category?: string | null
          city?: string | null
          content: string
          created_at?: string | null
          details?: Json | null
          end_date?: string | null
          id?: never
          listing_type?: string | null
          price?: number | null
          start_date?: string | null
          status?: string
          title: string
          type: string
          user_id?: string | null
        }
        Update: {
          car_mileage?: number | null
          car_name?: string | null
          car_year?: number | null
          category?: string | null
          city?: string | null
          content?: string
          created_at?: string | null
          details?: Json | null
          end_date?: string | null
          id?: never
          listing_type?: string | null
          price?: number | null
          start_date?: string | null
          status?: string
          title?: string
          type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "announcements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      articles: {
        Row: {
          author_id: string | null
          category: string
          content: string
          content_so: string | null
          created_at: string | null
          id: number
          image_url: string | null
          published_at: string | null
          source: string | null
          title: string
          title_so: string | null
          video_url: string | null
        }
        Insert: {
          author_id?: string | null
          category: string
          content: string
          content_so?: string | null
          created_at?: string | null
          id?: never
          image_url?: string | null
          published_at?: string | null
          source?: string | null
          title: string
          title_so?: string | null
          video_url?: string | null
        }
        Update: {
          author_id?: string | null
          category?: string
          content?: string
          content_so?: string | null
          created_at?: string | null
          id?: never
          image_url?: string | null
          published_at?: string | null
          source?: string | null
          title?: string
          title_so?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "articles_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      business_data: {
        Row: {
          category: string
          id: number
          name: string
          symbol: string
          updated_at: string | null
          value: number
        }
        Insert: {
          category: string
          id?: never
          name: string
          symbol: string
          updated_at?: string | null
          value: number
        }
        Update: {
          category?: string
          id?: never
          name?: string
          symbol?: string
          updated_at?: string | null
          value?: number
        }
        Relationships: []
      }
      car_listings: {
        Row: {
          announcement_id: number
          car_name: string
          city: string
          created_at: string | null
          id: number
          mileage_km: number
          model_year: number
          power_kw: number | null
          price: number
        }
        Insert: {
          announcement_id: number
          car_name: string
          city: string
          created_at?: string | null
          id?: number
          mileage_km: number
          model_year: number
          power_kw?: number | null
          price: number
        }
        Update: {
          announcement_id?: number
          car_name?: string
          city?: string
          created_at?: string | null
          id?: number
          mileage_km?: number
          model_year?: number
          power_kw?: number | null
          price?: number
        }
        Relationships: [
          {
            foreignKeyName: "car_listings_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          article_id: number | null
          content: string
          created_at: string | null
          id: number
          status: string
          user_id: string | null
        }
        Insert: {
          article_id?: number | null
          content: string
          created_at?: string | null
          id?: never
          status?: string
          user_id?: string | null
        }
        Update: {
          article_id?: number | null
          content?: string
          created_at?: string | null
          id?: never
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comments_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_seller_messages: {
        Row: {
          created_at: string
          id: number
          listing_id: number
          message_preview: string | null
          recipient_email: string
          sender_email: string | null
          sender_identity: string
        }
        Insert: {
          created_at?: string
          id?: never
          listing_id: number
          message_preview?: string | null
          recipient_email: string
          sender_email?: string | null
          sender_identity: string
        }
        Update: {
          created_at?: string
          id?: never
          listing_id?: number
          message_preview?: string | null
          recipient_email?: string
          sender_email?: string | null
          sender_identity?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_seller_messages_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      news_update_logs: {
        Row: {
          error_message: string | null
          id: number
          inserted_count: number
          job_name: string
          ran_at: string
          sport_fetched: number
          status: string
          world_fetched: number
        }
        Insert: {
          error_message?: string | null
          id?: never
          inserted_count?: number
          job_name?: string
          ran_at?: string
          sport_fetched?: number
          status: string
          world_fetched?: number
        }
        Update: {
          error_message?: string | null
          id?: never
          inserted_count?: number
          job_name?: string
          ran_at?: string
          sport_fetched?: number
          status?: string
          world_fetched?: number
        }
        Relationships: []
      }
      job_ads: {
        Row: {
          id: number
          user_id: string | null
          company_name: string
          contact_person: string
          email: string
          phone: string
          job_position: string
          required_skills: string
          required_experience: string
          work_location: string
          salary: string | null
          job_description: string
          logo_url: string | null
          created_at: string | null
          status: string | null
        }
        Insert: {
          id?: never
          user_id?: string | null
          company_name: string
          contact_person: string
          email: string
          phone: string
          job_position: string
          required_skills: string
          required_experience: string
          work_location: string
          salary?: string | null
          job_description: string
          logo_url?: string | null
          created_at?: string | null
          status?: string | null
        }
        Update: {
          id?: never
          user_id?: string | null
          company_name?: string
          contact_person?: string
          email?: string
          phone?: string
          job_position?: string
          required_skills?: string
          required_experience?: string
          work_location?: string
          salary?: string | null
          job_description?: string
          logo_url?: string | null
          created_at?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "job_ads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      job_seeker_ads: {
        Row: {
          id: number
          user_id: string | null
          full_name: string
          email: string
          job_title: string
          skills: string
          years_of_experience: string
          preferred_location: string
          additional_info: string
          photo_url: string | null
          created_at: string | null
          status: string | null
        }
        Insert: {
          id?: never
          user_id?: string | null
          full_name: string
          email: string
          job_title: string
          skills: string
          years_of_experience: string
          preferred_location: string
          additional_info: string
          photo_url?: string | null
          created_at?: string | null
          status?: string | null
        }
        Update: {
          id?: never
          user_id?: string | null
          full_name?: string
          email?: string
          job_title?: string
          skills?: string
          years_of_experience?: string
          preferred_location?: string
          additional_info?: string
          photo_url?: string | null
          created_at?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "job_seeker_ads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      profiles: {
        Row: {
          city: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          role: string
        }
        Insert: {
          city?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          role?: string
        }
        Update: {
          city?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          role?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_expired_announcements: { Args: never; Returns: undefined }
      is_admin: { Args: never; Returns: boolean }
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
  public: {
    Enums: {},
  },
} as const
