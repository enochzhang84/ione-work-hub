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
      ai_conversations: {
        Row: {
          created_at: string
          generation_started_at: string | null
          generation_token: string | null
          id: string
          model: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          generation_started_at?: string | null
          generation_token?: string | null
          id?: string
          model?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          generation_started_at?: string | null
          generation_token?: string | null
          id?: string
          model?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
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
      ai_messages: {
        Row: {
          conversation_id: string
          created_at: string
          id: string
          parts: Json
          role: string
          sdk_id: string
          status: string
          usage: Json | null
          user_id: string
        }
        Insert: {
          conversation_id: string
          created_at?: string
          id?: string
          parts?: Json
          role: string
          sdk_id: string
          status?: string
          usage?: Json | null
          user_id: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          id?: string
          parts?: Json
          role?: string
          sdk_id?: string
          status?: string
          usage?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_messages_conversation_id_user_id_fkey"
            columns: ["conversation_id", "user_id"]
            isOneToOne: false
            referencedRelation: "ai_conversations"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      ai_service_state: {
        Row: {
          error_type: string | null
          http_status: number | null
          id: string
          reason: string | null
          status: string
          updated_at: string
        }
        Insert: {
          error_type?: string | null
          http_status?: number | null
          id: string
          reason?: string | null
          status: string
          updated_at?: string
        }
        Update: {
          error_type?: string | null
          http_status?: number | null
          id?: string
          reason?: string | null
          status?: string
          updated_at?: string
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
      mytools_import_batches: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          record_counts: Json
          source_archive_sha256: string
          status: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id: string
          record_counts?: Json
          source_archive_sha256: string
          status?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          record_counts?: Json
          source_archive_sha256?: string
          status?: string
        }
        Relationships: []
      }
      mytools_question_bank_nodes: {
        Row: {
          created_at: string
          description: string | null
          icon: string | null
          id: string
          import_batch_id: string | null
          include_in_exam: boolean
          is_active: boolean
          legacy_category: string | null
          metadata: Json
          name: string
          name_en: string | null
          node_type: string
          notes: string | null
          parent_id: string | null
          slug: string
          sort_order: number
          source: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          import_batch_id?: string | null
          include_in_exam?: boolean
          is_active?: boolean
          legacy_category?: string | null
          metadata?: Json
          name: string
          name_en?: string | null
          node_type: string
          notes?: string | null
          parent_id?: string | null
          slug: string
          sort_order?: number
          source?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          import_batch_id?: string | null
          include_in_exam?: boolean
          is_active?: boolean
          legacy_category?: string | null
          metadata?: Json
          name?: string
          name_en?: string | null
          node_type?: string
          notes?: string | null
          parent_id?: string | null
          slug?: string
          sort_order?: number
          source?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mytools_question_bank_nodes_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "mytools_import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mytools_question_bank_nodes_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "mytools_question_bank_nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      mytools_quiz_exams: {
        Row: {
          back_href: string | null
          back_label: string | null
          bilingual: boolean
          category: string
          created_at: string
          id: string
          import_batch_id: string | null
          is_active: boolean
          pass_count: number
          sort_order: number
          subtitle: string | null
          time_seconds: number
          title: string
          total_questions: number
          updated_at: string
        }
        Insert: {
          back_href?: string | null
          back_label?: string | null
          bilingual?: boolean
          category: string
          created_at?: string
          id?: string
          import_batch_id?: string | null
          is_active?: boolean
          pass_count?: number
          sort_order?: number
          subtitle?: string | null
          time_seconds?: number
          title: string
          total_questions?: number
          updated_at?: string
        }
        Update: {
          back_href?: string | null
          back_label?: string | null
          bilingual?: boolean
          category?: string
          created_at?: string
          id?: string
          import_batch_id?: string | null
          is_active?: boolean
          pass_count?: number
          sort_order?: number
          subtitle?: string | null
          time_seconds?: number
          title?: string
          total_questions?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mytools_quiz_exams_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "mytools_import_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      mytools_quiz_questions: {
        Row: {
          category: string
          correct_answer: string
          created_at: string
          difficulty: string | null
          explanation: string | null
          explanation_en: string | null
          google_keywords: string | null
          id: string
          image_url: string | null
          import_batch_id: string | null
          is_active: boolean
          manual_chapter: string | null
          manual_name: string | null
          manual_page: string | null
          manual_url: string | null
          official_source: string | null
          option_a: string
          option_a_en: string | null
          option_b: string
          option_b_en: string | null
          option_c: string | null
          option_c_en: string | null
          option_d: string | null
          option_d_en: string | null
          question: string
          question_bank_id: string | null
          question_en: string | null
          question_type: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          category?: string
          correct_answer: string
          created_at?: string
          difficulty?: string | null
          explanation?: string | null
          explanation_en?: string | null
          google_keywords?: string | null
          id?: string
          image_url?: string | null
          import_batch_id?: string | null
          is_active?: boolean
          manual_chapter?: string | null
          manual_name?: string | null
          manual_page?: string | null
          manual_url?: string | null
          official_source?: string | null
          option_a: string
          option_a_en?: string | null
          option_b: string
          option_b_en?: string | null
          option_c?: string | null
          option_c_en?: string | null
          option_d?: string | null
          option_d_en?: string | null
          question: string
          question_bank_id?: string | null
          question_en?: string | null
          question_type?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category?: string
          correct_answer?: string
          created_at?: string
          difficulty?: string | null
          explanation?: string | null
          explanation_en?: string | null
          google_keywords?: string | null
          id?: string
          image_url?: string | null
          import_batch_id?: string | null
          is_active?: boolean
          manual_chapter?: string | null
          manual_name?: string | null
          manual_page?: string | null
          manual_url?: string | null
          official_source?: string | null
          option_a?: string
          option_a_en?: string | null
          option_b?: string
          option_b_en?: string | null
          option_c?: string | null
          option_c_en?: string | null
          option_d?: string | null
          option_d_en?: string | null
          question?: string
          question_bank_id?: string | null
          question_en?: string | null
          question_type?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mytools_quiz_questions_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "mytools_import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mytools_quiz_questions_question_bank_id_fkey"
            columns: ["question_bank_id"]
            isOneToOne: false
            referencedRelation: "mytools_question_bank_nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      mytools_sb_brands: {
        Row: {
          brand_code: string
          country: string | null
          created_at: string
          description: string | null
          id: string
          import_batch_id: string | null
          is_active: boolean
          logo_url: string | null
          name: string
          name_en: string | null
          name_zh: string | null
          sort_order: number
          updated_at: string
          website_url: string | null
        }
        Insert: {
          brand_code: string
          country?: string | null
          created_at?: string
          description?: string | null
          id?: string
          import_batch_id?: string | null
          is_active?: boolean
          logo_url?: string | null
          name: string
          name_en?: string | null
          name_zh?: string | null
          sort_order?: number
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          brand_code?: string
          country?: string | null
          created_at?: string
          description?: string | null
          id?: string
          import_batch_id?: string | null
          is_active?: boolean
          logo_url?: string | null
          name?: string
          name_en?: string | null
          name_zh?: string | null
          sort_order?: number
          updated_at?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mytools_sb_brands_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "mytools_import_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      mytools_sb_categories: {
        Row: {
          builder_type: string
          code: string
          created_at: string
          description: string | null
          icon: string | null
          id: string
          import_batch_id: string | null
          is_active: boolean
          name_en: string
          name_zh: string
          parent_code: string | null
          sort_order: number
          updated_at: string
        }
        Insert: {
          builder_type: string
          code: string
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          import_batch_id?: string | null
          is_active?: boolean
          name_en: string
          name_zh: string
          parent_code?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          builder_type?: string
          code?: string
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          import_batch_id?: string | null
          is_active?: boolean
          name_en?: string
          name_zh?: string
          parent_code?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mytools_sb_categories_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "mytools_import_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      mytools_sb_products: {
        Row: {
          annual_fee: number
          architecture: string | null
          brand: string | null
          brand_id: string | null
          builder_types: string[]
          category: string
          category_id: string | null
          codename: string | null
          compat: Json
          cost_price: number | null
          created_at: string
          currency: string
          data_completeness: string
          deleted_at: string | null
          description_en: string | null
          description_zh: string | null
          gallery_urls: string[]
          generation: string | null
          id: string
          image_url: string | null
          import_batch_id: string | null
          install_fee: number
          internal_notes: string | null
          is_sample: boolean
          is_visible: boolean
          launch_date: string | null
          launch_year: number | null
          lead_time_days: number | null
          list_price: number
          manufacturer_url: string | null
          model: string | null
          monthly_fee: number
          name_en: string
          name_zh: string
          performance_scores: Json
          price_updated_at: string
          product_code: string | null
          series: string | null
          short_description_en: string | null
          short_description_zh: string | null
          sku: string | null
          slug: string
          sort_order: number
          specification_pdf_url: string | null
          specs: Json
          stock_quantity: number | null
          stock_status: string
          subcategory: string | null
          updated_at: string
          usage_tags: string[]
          warranty_months: number | null
        }
        Insert: {
          annual_fee?: number
          architecture?: string | null
          brand?: string | null
          brand_id?: string | null
          builder_types?: string[]
          category: string
          category_id?: string | null
          codename?: string | null
          compat?: Json
          cost_price?: number | null
          created_at?: string
          currency?: string
          data_completeness?: string
          deleted_at?: string | null
          description_en?: string | null
          description_zh?: string | null
          gallery_urls?: string[]
          generation?: string | null
          id?: string
          image_url?: string | null
          import_batch_id?: string | null
          install_fee?: number
          internal_notes?: string | null
          is_sample?: boolean
          is_visible?: boolean
          launch_date?: string | null
          launch_year?: number | null
          lead_time_days?: number | null
          list_price?: number
          manufacturer_url?: string | null
          model?: string | null
          monthly_fee?: number
          name_en: string
          name_zh: string
          performance_scores?: Json
          price_updated_at?: string
          product_code?: string | null
          series?: string | null
          short_description_en?: string | null
          short_description_zh?: string | null
          sku?: string | null
          slug: string
          sort_order?: number
          specification_pdf_url?: string | null
          specs?: Json
          stock_quantity?: number | null
          stock_status?: string
          subcategory?: string | null
          updated_at?: string
          usage_tags?: string[]
          warranty_months?: number | null
        }
        Update: {
          annual_fee?: number
          architecture?: string | null
          brand?: string | null
          brand_id?: string | null
          builder_types?: string[]
          category?: string
          category_id?: string | null
          codename?: string | null
          compat?: Json
          cost_price?: number | null
          created_at?: string
          currency?: string
          data_completeness?: string
          deleted_at?: string | null
          description_en?: string | null
          description_zh?: string | null
          gallery_urls?: string[]
          generation?: string | null
          id?: string
          image_url?: string | null
          import_batch_id?: string | null
          install_fee?: number
          internal_notes?: string | null
          is_sample?: boolean
          is_visible?: boolean
          launch_date?: string | null
          launch_year?: number | null
          lead_time_days?: number | null
          list_price?: number
          manufacturer_url?: string | null
          model?: string | null
          monthly_fee?: number
          name_en?: string
          name_zh?: string
          performance_scores?: Json
          price_updated_at?: string
          product_code?: string | null
          series?: string | null
          short_description_en?: string | null
          short_description_zh?: string | null
          sku?: string | null
          slug?: string
          sort_order?: number
          specification_pdf_url?: string | null
          specs?: Json
          stock_quantity?: number | null
          stock_status?: string
          subcategory?: string | null
          updated_at?: string
          usage_tags?: string[]
          warranty_months?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "mytools_sb_products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "mytools_sb_brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mytools_sb_products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "mytools_sb_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mytools_sb_products_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "mytools_import_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      mytools_sb_rules: {
        Row: {
          created_at: string
          id: string
          import_batch_id: string | null
          is_active: boolean
          message_en: string | null
          message_zh: string | null
          params: Json
          rule_code: string
          rule_type: string
          severity: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          import_batch_id?: string | null
          is_active?: boolean
          message_en?: string | null
          message_zh?: string | null
          params?: Json
          rule_code: string
          rule_type: string
          severity?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          import_batch_id?: string | null
          is_active?: boolean
          message_en?: string | null
          message_zh?: string | null
          params?: Json
          rule_code?: string
          rule_type?: string
          severity?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mytools_sb_rules_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "mytools_import_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      mytools_sb_settings: {
        Row: {
          contact_email: string | null
          contact_phone: string | null
          currency: string
          default_service_fee: number
          disclaimer_en: string
          disclaimer_zh: string
          discount_rate: number
          id: number
          import_batch_id: string | null
          margin_rate: number
          proposal_validity_days: number
          tax_rate: number
          updated_at: string
        }
        Insert: {
          contact_email?: string | null
          contact_phone?: string | null
          currency?: string
          default_service_fee?: number
          disclaimer_en?: string
          disclaimer_zh?: string
          discount_rate?: number
          id?: number
          import_batch_id?: string | null
          margin_rate?: number
          proposal_validity_days?: number
          tax_rate?: number
          updated_at?: string
        }
        Update: {
          contact_email?: string | null
          contact_phone?: string | null
          currency?: string
          default_service_fee?: number
          disclaimer_en?: string
          disclaimer_zh?: string
          discount_rate?: number
          id?: number
          import_batch_id?: string | null
          margin_rate?: number
          proposal_validity_days?: number
          tax_rate?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mytools_sb_settings_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "mytools_import_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      mytools_sb_vendors: {
        Row: {
          country: string | null
          created_at: string
          id: string
          import_batch_id: string | null
          is_active: boolean
          name: string
          name_zh: string | null
          sort_order: number
          updated_at: string
          vendor_code: string
          vendor_type: string | null
          website_url: string | null
        }
        Insert: {
          country?: string | null
          created_at?: string
          id?: string
          import_batch_id?: string | null
          is_active?: boolean
          name: string
          name_zh?: string | null
          sort_order?: number
          updated_at?: string
          vendor_code: string
          vendor_type?: string | null
          website_url?: string | null
        }
        Update: {
          country?: string | null
          created_at?: string
          id?: string
          import_batch_id?: string | null
          is_active?: boolean
          name?: string
          name_zh?: string | null
          sort_order?: number
          updated_at?: string
          vendor_code?: string
          vendor_type?: string | null
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mytools_sb_vendors_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "mytools_import_batches"
            referencedColumns: ["id"]
          },
        ]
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
      change_ai_conversation: {
        Args: { p_action: string; p_conversation: string; p_title?: string }
        Returns: boolean
      }
      claim_ai_generation: {
        Args: { p_conversation: string; p_token: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      is_super_admin: { Args: { _user_id: string }; Returns: boolean }
      release_ai_generation: {
        Args: { p_conversation: string; p_token: string }
        Returns: boolean
      }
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
