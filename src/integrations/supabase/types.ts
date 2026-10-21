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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      ai_history: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          tool_slug: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          tool_slug: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          tool_slug?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          language: string
          plan: Database["public"]["Enums"]["user_plan"]
          role: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id: string
          language?: string
          plan?: Database["public"]["Enums"]["user_plan"]
          role?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          language?: string
          plan?: Database["public"]["Enums"]["user_plan"]
          role?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      recent_tools: {
        Row: {
          id: string
          tool_slug: string
          used_at: string
          user_id: string
        }
        Insert: {
          id?: string
          tool_slug: string
          used_at?: string
          user_id: string
        }
        Update: {
          id?: string
          tool_slug?: string
          used_at?: string
          user_id?: string
        }
        Relationships: []
      }
      resource_categories: {
        Row: {
          created_at: string
          description_en: string | null
          description_zh: string | null
          icon: string | null
          id: string
          is_enabled: boolean
          name_en: string
          name_zh: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          description_en?: string | null
          description_zh?: string | null
          icon?: string | null
          id?: string
          is_enabled?: boolean
          name_en: string
          name_zh: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description_en?: string | null
          description_zh?: string | null
          icon?: string | null
          id?: string
          is_enabled?: boolean
          name_en?: string
          name_zh?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      resource_favorites: {
        Row: {
          created_at: string
          id: string
          resource_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          resource_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          resource_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_favorites_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_history: {
        Row: {
          id: string
          resource_id: string
          user_id: string
          visit_count: number
          visited_at: string
        }
        Insert: {
          id?: string
          resource_id: string
          user_id: string
          visit_count?: number
          visited_at?: string
        }
        Update: {
          id?: string
          resource_id?: string
          user_id?: string
          visit_count?: number
          visited_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_history_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      resources: {
        Row: {
          category_id: string | null
          created_at: string
          description_en: string | null
          description_zh: string | null
          icon_url: string | null
          id: string
          is_enabled: boolean
          is_featured: boolean
          name: string
          sort_order: number
          tags: string[]
          updated_at: string
          url: string
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          description_en?: string | null
          description_zh?: string | null
          icon_url?: string | null
          id?: string
          is_enabled?: boolean
          is_featured?: boolean
          name: string
          sort_order?: number
          tags?: string[]
          updated_at?: string
          url: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          description_en?: string | null
          description_zh?: string | null
          icon_url?: string | null
          id?: string
          is_enabled?: boolean
          is_featured?: boolean
          name?: string
          sort_order?: number
          tags?: string[]
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "resources_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "resource_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      templates: {
        Row: {
          category: string
          content: string
          created_at: string
          description: string | null
          enabled: boolean
          id: string
          sort_order: number
          title: string
        }
        Insert: {
          category: string
          content?: string
          created_at?: string
          description?: string | null
          enabled?: boolean
          id?: string
          sort_order?: number
          title: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          description?: string | null
          enabled?: boolean
          id?: string
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      tool_categories: {
        Row: {
          created_at: string
          description: string | null
          description_en: string | null
          description_zh: string | null
          enabled: boolean
          icon: string | null
          id: string
          name: string
          name_en: string | null
          name_zh: string | null
          slug: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          description_en?: string | null
          description_zh?: string | null
          enabled?: boolean
          icon?: string | null
          id?: string
          name: string
          name_en?: string | null
          name_zh?: string | null
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          description_en?: string | null
          description_zh?: string | null
          enabled?: boolean
          icon?: string | null
          id?: string
          name?: string
          name_en?: string | null
          name_zh?: string | null
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      tools: {
        Row: {
          category_id: string | null
          created_at: string
          description: string | null
          description_en: string | null
          description_zh: string | null
          enabled: boolean
          icon: string | null
          id: string
          is_pro: boolean
          name: string
          name_en: string | null
          name_zh: string | null
          route: string | null
          slug: string
          sort_order: number
          tool_type: string
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          description_en?: string | null
          description_zh?: string | null
          enabled?: boolean
          icon?: string | null
          id?: string
          is_pro?: boolean
          name: string
          name_en?: string | null
          name_zh?: string | null
          route?: string | null
          slug: string
          sort_order?: number
          tool_type?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          description_en?: string | null
          description_zh?: string | null
          enabled?: boolean
          icon?: string | null
          id?: string
          is_pro?: boolean
          name?: string
          name_en?: string | null
          name_zh?: string | null
          route?: string | null
          slug?: string
          sort_order?: number
          tool_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "tools_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "tool_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      user_data: {
        Row: {
          created_at: string
          fields: Json
          id: string
          kind: string
          notes: string | null
          subtitle: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          fields?: Json
          id?: string
          kind: string
          notes?: string | null
          subtitle?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          fields?: Json
          id?: string
          kind?: string
          notes?: string | null
          subtitle?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_quick_apps: {
        Row: {
          created_at: string
          icon: string | null
          id: string
          item_id: string | null
          item_type: string
          name: string
          name_zh: string | null
          sort_order: number
          updated_at: string
          url: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          icon?: string | null
          id?: string
          item_id?: string | null
          item_type: string
          name: string
          name_zh?: string | null
          sort_order?: number
          updated_at?: string
          url?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          icon?: string | null
          id?: string
          item_id?: string | null
          item_type?: string
          name?: string
          name_zh?: string | null
          sort_order?: number
          updated_at?: string
          url?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_resource_prefs: {
        Row: {
          created_at: string
          id: string
          is_hidden: boolean
          resource_id: string
          sort_order: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_hidden?: boolean
          resource_id: string
          sort_order?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_hidden?: boolean
          resource_id?: string
          sort_order?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_resource_prefs_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      user_resources: {
        Row: {
          category_id: string | null
          created_at: string
          description_en: string | null
          description_zh: string | null
          group_id: string | null
          icon_url: string | null
          id: string
          is_hidden: boolean
          name: string
          sort_order: number
          tags: string[]
          updated_at: string
          url: string
          user_id: string
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          description_en?: string | null
          description_zh?: string | null
          group_id?: string | null
          icon_url?: string | null
          id?: string
          is_hidden?: boolean
          name: string
          sort_order?: number
          tags?: string[]
          updated_at?: string
          url: string
          user_id: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          description_en?: string | null
          description_zh?: string | null
          group_id?: string | null
          icon_url?: string | null
          id?: string
          is_hidden?: boolean
          name?: string
          sort_order?: number
          tags?: string[]
          updated_at?: string
          url?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_resources_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "resource_categories"
            referencedColumns: ["id"]
          },
        ]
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
      user_templates: {
        Row: {
          category: string
          content: string
          created_at: string
          id: string
          title: string
          user_id: string
        }
        Insert: {
          category?: string
          content?: string
          created_at?: string
          id?: string
          title: string
          user_id: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          id?: string
          title?: string
          user_id?: string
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
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      is_super_admin: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "user" | "admin" | "super_admin"
      user_plan: "free" | "pro" | "business"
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
  public: {
    Enums: {
      app_role: ["user", "admin", "super_admin"],
      user_plan: ["free", "pro", "business"],
    },
  },
} as const
