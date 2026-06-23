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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      admin_reviews: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          id: string
          notes: string | null
          report_id: string
        }
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          id?: string
          notes?: string | null
          report_id: string
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          report_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_reviews_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "intelligence_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      alerts: {
        Row: {
          confidence: number | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          region: string | null
          severity: string
          sources: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          confidence?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          region?: string | null
          severity?: string
          sources?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          confidence?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          region?: string | null
          severity?: string
          sources?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cross_border_alerts: {
        Row: {
          affected_countries: string[] | null
          case_count: number | null
          created_at: string
          created_by: string | null
          description: string | null
          disease: string | null
          fatality_count: number | null
          id: string
          is_active: boolean | null
          latitude: number | null
          longitude: number | null
          origin_country: string
          reported_date: string | null
          severity: string | null
          source: string | null
          title: string
          updated_at: string
        }
        Insert: {
          affected_countries?: string[] | null
          case_count?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          disease?: string | null
          fatality_count?: number | null
          id?: string
          is_active?: boolean | null
          latitude?: number | null
          longitude?: number | null
          origin_country: string
          reported_date?: string | null
          severity?: string | null
          source?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          affected_countries?: string[] | null
          case_count?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          disease?: string | null
          fatality_count?: number | null
          id?: string
          is_active?: boolean | null
          latitude?: number | null
          longitude?: number | null
          origin_country?: string
          reported_date?: string | null
          severity?: string | null
          source?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      dhis2_facility_data: {
        Row: {
          case_count: number | null
          confirmed_count: number | null
          county: string | null
          created_at: string
          data_element_id: string | null
          death_count: number | null
          dhis2_instance: string | null
          disease: string
          facility_code: string | null
          facility_name: string
          facility_type: string | null
          id: string
          last_synced: string | null
          latitude: number | null
          longitude: number | null
          org_unit_id: string | null
          period: string
          sub_county: string | null
          suspected_count: number | null
          updated_at: string
          ward: string | null
        }
        Insert: {
          case_count?: number | null
          confirmed_count?: number | null
          county?: string | null
          created_at?: string
          data_element_id?: string | null
          death_count?: number | null
          dhis2_instance?: string | null
          disease: string
          facility_code?: string | null
          facility_name: string
          facility_type?: string | null
          id?: string
          last_synced?: string | null
          latitude?: number | null
          longitude?: number | null
          org_unit_id?: string | null
          period: string
          sub_county?: string | null
          suspected_count?: number | null
          updated_at?: string
          ward?: string | null
        }
        Update: {
          case_count?: number | null
          confirmed_count?: number | null
          county?: string | null
          created_at?: string
          data_element_id?: string | null
          death_count?: number | null
          dhis2_instance?: string | null
          disease?: string
          facility_code?: string | null
          facility_name?: string
          facility_type?: string | null
          id?: string
          last_synced?: string | null
          latitude?: number | null
          longitude?: number | null
          org_unit_id?: string | null
          period?: string
          sub_county?: string | null
          suspected_count?: number | null
          updated_at?: string
          ward?: string | null
        }
        Relationships: []
      }
      external_data_sources: {
        Row: {
          auth_type: string
          created_at: string
          endpoint_url: string | null
          id: string
          is_active: boolean
          last_synced: string | null
          name: string
          records_count: number | null
          type: string
          updated_at: string
        }
        Insert: {
          auth_type?: string
          created_at?: string
          endpoint_url?: string | null
          id?: string
          is_active?: boolean
          last_synced?: string | null
          name: string
          records_count?: number | null
          type?: string
          updated_at?: string
        }
        Update: {
          auth_type?: string
          created_at?: string
          endpoint_url?: string | null
          id?: string
          is_active?: boolean
          last_synced?: string | null
          name?: string
          records_count?: number | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      external_sync_logs: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          records_processed: number | null
          source_id: string
          status: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          records_processed?: number | null
          source_id: string
          status?: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          records_processed?: number | null
          source_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "external_sync_logs_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "external_data_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      extracted_signals: {
        Row: {
          affected_location: string | null
          affected_population: string | null
          article_id: string | null
          cluster_id: string | null
          confidence_score: number | null
          created_at: string
          disease_or_syndrome: string | null
          event_date: string | null
          id: string
          is_official_source: boolean | null
          outbreak_title: string | null
          public_health_action: string | null
          severity_level: string | null
          signal_type: string | null
          symptoms_mentioned: string[] | null
        }
        Insert: {
          affected_location?: string | null
          affected_population?: string | null
          article_id?: string | null
          cluster_id?: string | null
          confidence_score?: number | null
          created_at?: string
          disease_or_syndrome?: string | null
          event_date?: string | null
          id?: string
          is_official_source?: boolean | null
          outbreak_title?: string | null
          public_health_action?: string | null
          severity_level?: string | null
          signal_type?: string | null
          symptoms_mentioned?: string[] | null
        }
        Update: {
          affected_location?: string | null
          affected_population?: string | null
          article_id?: string | null
          cluster_id?: string | null
          confidence_score?: number | null
          created_at?: string
          disease_or_syndrome?: string | null
          event_date?: string | null
          id?: string
          is_official_source?: boolean | null
          outbreak_title?: string | null
          public_health_action?: string | null
          severity_level?: string | null
          signal_type?: string | null
          symptoms_mentioned?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "extracted_signals_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "ingested_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "extracted_signals_cluster_id_fkey"
            columns: ["cluster_id"]
            isOneToOne: false
            referencedRelation: "incident_clusters"
            referencedColumns: ["id"]
          },
        ]
      }
      incident_clusters: {
        Row: {
          created_at: string
          disease: string | null
          earliest_date: string | null
          id: string
          latest_date: string | null
          location: string | null
          severity_level: string | null
          signal_count: number | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          disease?: string | null
          earliest_date?: string | null
          id?: string
          latest_date?: string | null
          location?: string | null
          severity_level?: string | null
          signal_count?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          disease?: string | null
          earliest_date?: string | null
          id?: string
          latest_date?: string | null
          location?: string | null
          severity_level?: string | null
          signal_count?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      infrastructure_assets: {
        Row: {
          created_at: string
          data_confidence: number | null
          external_id: string | null
          health_score: number | null
          id: string
          last_inspection: string | null
          latitude: number | null
          longitude: number | null
          name: string
          source_last_updated: string | null
          source_system: string | null
          status: string
          type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          data_confidence?: number | null
          external_id?: string | null
          health_score?: number | null
          id?: string
          last_inspection?: string | null
          latitude?: number | null
          longitude?: number | null
          name: string
          source_last_updated?: string | null
          source_system?: string | null
          status?: string
          type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_confidence?: number | null
          external_id?: string | null
          health_score?: number | null
          id?: string
          last_inspection?: string | null
          latitude?: number | null
          longitude?: number | null
          name?: string
          source_last_updated?: string | null
          source_system?: string | null
          status?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      ingested_articles: {
        Row: {
          created_at: string
          credibility_level: string | null
          disease_mentioned: string | null
          id: string
          location_mentioned: string | null
          processing_status: string
          publish_date: string | null
          raw_content: string | null
          source_id: string | null
          summary_text: string | null
          title: string | null
          url: string | null
        }
        Insert: {
          created_at?: string
          credibility_level?: string | null
          disease_mentioned?: string | null
          id?: string
          location_mentioned?: string | null
          processing_status?: string
          publish_date?: string | null
          raw_content?: string | null
          source_id?: string | null
          summary_text?: string | null
          title?: string | null
          url?: string | null
        }
        Update: {
          created_at?: string
          credibility_level?: string | null
          disease_mentioned?: string | null
          id?: string
          location_mentioned?: string | null
          processing_status?: string
          publish_date?: string | null
          raw_content?: string | null
          source_id?: string | null
          summary_text?: string | null
          title?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ingested_articles_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "intelligence_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      intelligence_reports: {
        Row: {
          admin_notes: string | null
          affected_location: string | null
          ai_summary: string | null
          audience: string
          cluster_id: string | null
          confidence_rating: string | null
          created_at: string
          disease_or_event: string | null
          id: string
          latitude: number | null
          longitude: number | null
          public_summary: string | null
          recommended_interpretation: string | null
          severity_level: string
          source_count: number | null
          sources_used: string[] | null
          status: string
          timeline: string | null
          title: string
          updated_at: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          admin_notes?: string | null
          affected_location?: string | null
          ai_summary?: string | null
          audience?: string
          cluster_id?: string | null
          confidence_rating?: string | null
          created_at?: string
          disease_or_event?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          public_summary?: string | null
          recommended_interpretation?: string | null
          severity_level?: string
          source_count?: number | null
          sources_used?: string[] | null
          status?: string
          timeline?: string | null
          title: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          admin_notes?: string | null
          affected_location?: string | null
          ai_summary?: string | null
          audience?: string
          cluster_id?: string | null
          confidence_rating?: string | null
          created_at?: string
          disease_or_event?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          public_summary?: string | null
          recommended_interpretation?: string | null
          severity_level?: string
          source_count?: number | null
          sources_used?: string[] | null
          status?: string
          timeline?: string | null
          title?: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "intelligence_reports_cluster_id_fkey"
            columns: ["cluster_id"]
            isOneToOne: false
            referencedRelation: "incident_clusters"
            referencedColumns: ["id"]
          },
        ]
      }
      intelligence_sources: {
        Row: {
          created_at: string
          fetch_frequency_hours: number
          id: string
          is_active: boolean
          last_fetched_at: string | null
          name: string
          source_type: string
          trust_level: string
          updated_at: string
          url: string
        }
        Insert: {
          created_at?: string
          fetch_frequency_hours?: number
          id?: string
          is_active?: boolean
          last_fetched_at?: string | null
          name: string
          source_type?: string
          trust_level?: string
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          fetch_frequency_hours?: number
          id?: string
          is_active?: boolean
          last_fetched_at?: string | null
          name?: string
          source_type?: string
          trust_level?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      report_status_history: {
        Row: {
          changed_by: string | null
          created_at: string
          id: string
          new_status: string
          previous_status: string | null
          report_id: string
        }
        Insert: {
          changed_by?: string | null
          created_at?: string
          id?: string
          new_status: string
          previous_status?: string | null
          report_id: string
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          id?: string
          new_status?: string
          previous_status?: string | null
          report_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_status_history_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "intelligence_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      social_media_signals: {
        Row: {
          confidence: number | null
          content_snippet: string | null
          created_at: string
          detected_disease: string | null
          detected_location: string | null
          id: string
          is_verified: boolean | null
          keywords_matched: string[] | null
          language: string | null
          platform: string
          severity_score: number | null
          signal_date: string | null
          source_url: string | null
          verified_by: string | null
        }
        Insert: {
          confidence?: number | null
          content_snippet?: string | null
          created_at?: string
          detected_disease?: string | null
          detected_location?: string | null
          id?: string
          is_verified?: boolean | null
          keywords_matched?: string[] | null
          language?: string | null
          platform?: string
          severity_score?: number | null
          signal_date?: string | null
          source_url?: string | null
          verified_by?: string | null
        }
        Update: {
          confidence?: number | null
          content_snippet?: string | null
          created_at?: string
          detected_disease?: string | null
          detected_location?: string | null
          id?: string
          is_verified?: boolean | null
          keywords_matched?: string[] | null
          language?: string | null
          platform?: string
          severity_score?: number | null
          signal_date?: string | null
          source_url?: string | null
          verified_by?: string | null
        }
        Relationships: []
      }
      supply_chain_items: {
        Row: {
          category: string
          cold_chain_required: boolean | null
          cold_chain_status: string | null
          country: string | null
          county: string | null
          created_at: string
          current_stock: number | null
          expires_at: string | null
          facility_name: string
          facility_type: string | null
          id: string
          item_name: string
          last_restocked: string | null
          latitude: number | null
          location: string | null
          longitude: number | null
          maximum_stock: number | null
          minimum_stock: number | null
          status: string | null
          unit: string | null
          updated_at: string
        }
        Insert: {
          category?: string
          cold_chain_required?: boolean | null
          cold_chain_status?: string | null
          country?: string | null
          county?: string | null
          created_at?: string
          current_stock?: number | null
          expires_at?: string | null
          facility_name: string
          facility_type?: string | null
          id?: string
          item_name: string
          last_restocked?: string | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          maximum_stock?: number | null
          minimum_stock?: number | null
          status?: string | null
          unit?: string | null
          updated_at?: string
        }
        Update: {
          category?: string
          cold_chain_required?: boolean | null
          cold_chain_status?: string | null
          country?: string | null
          county?: string | null
          created_at?: string
          current_stock?: number | null
          expires_at?: string | null
          facility_name?: string
          facility_type?: string | null
          id?: string
          item_name?: string
          last_restocked?: string | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          maximum_stock?: number | null
          minimum_stock?: number | null
          status?: string | null
          unit?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      symptom_reports: {
        Row: {
          age_range: string | null
          created_at: string
          id: string
          location: string | null
          notes: string | null
          severity: string
          status: string
          symptoms: string[]
          user_id: string | null
        }
        Insert: {
          age_range?: string | null
          created_at?: string
          id?: string
          location?: string | null
          notes?: string | null
          severity?: string
          status?: string
          symptoms?: string[]
          user_id?: string | null
        }
        Update: {
          age_range?: string | null
          created_at?: string
          id?: string
          location?: string | null
          notes?: string | null
          severity?: string
          status?: string
          symptoms?: string[]
          user_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      weather_data: {
        Row: {
          country: string
          created_at: string
          date: string
          disease_risk_score: number | null
          humidity_avg: number | null
          id: string
          latitude: number
          location: string
          longitude: number
          rainfall_mm: number | null
          risk_diseases: string[] | null
          temperature_avg: number | null
          temperature_max: number | null
          temperature_min: number | null
          wind_speed_avg: number | null
        }
        Insert: {
          country?: string
          created_at?: string
          date: string
          disease_risk_score?: number | null
          humidity_avg?: number | null
          id?: string
          latitude: number
          location: string
          longitude: number
          rainfall_mm?: number | null
          risk_diseases?: string[] | null
          temperature_avg?: number | null
          temperature_max?: number | null
          temperature_min?: number | null
          wind_speed_avg?: number | null
        }
        Update: {
          country?: string
          created_at?: string
          date?: string
          disease_risk_score?: number | null
          humidity_avg?: number | null
          id?: string
          latitude?: number
          location?: string
          longitude?: number
          rainfall_mm?: number | null
          risk_diseases?: string[] | null
          temperature_avg?: number | null
          temperature_max?: number | null
          temperature_min?: number | null
          wind_speed_avg?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
