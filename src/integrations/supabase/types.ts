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
  public: {
    Tables: {
      action_items: {
        Row: {
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          approved_by_id: string | null
          asana_assignee_gid: string | null
          asana_assignee_name: string | null
          asana_completed_at: string | null
          asana_due_on: string | null
          asana_last_synced_at: string | null
          asana_modified_at: string | null
          asana_task_gid: string | null
          asana_task_status: string | null
          asana_task_url: string | null
          assignee: string | null
          assignee_id: string | null
          auto_approve_rule: string | null
          auto_approved: boolean
          bar_id: string
          completed_at: string | null
          completed_by: string | null
          completion_notes: string | null
          created_at: string
          created_at_manual: string | null
          created_by_id: string | null
          day_id: string | null
          depends_on: string | null
          detail: string | null
          due_date: string | null
          effort_level: string | null
          employee_id: string | null
          estimated_minutes: number | null
          facts: string | null
          feedback: Database["public"]["Enums"]["feedback_vote"] | null
          feedback_note: string | null
          id: string
          insight_id: string | null
          insight_summary: string | null
          insight_title: string | null
          is_manual: boolean
          job_id: string | null
          last_synced_at: string | null
          mention_gids: string[]
          method_id: string | null
          outcome_rating: number | null
          output_url: string | null
          owner_kind: string | null
          pillar: string | null
          priority: string | null
          problem_detail: string | null
          rejected_at: string | null
          rejected_by_id: string | null
          rejection_reason: string | null
          snoozed_until: string | null
          source: string
          source_insight_id: string | null
          status: string
          step_order: number | null
          suggested_assignee: string | null
          synced_to_asana_at: string | null
          title: string
          venue_id: string | null
          week_id: string | null
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          approved_by_id?: string | null
          asana_assignee_gid?: string | null
          asana_assignee_name?: string | null
          asana_completed_at?: string | null
          asana_due_on?: string | null
          asana_last_synced_at?: string | null
          asana_modified_at?: string | null
          asana_task_gid?: string | null
          asana_task_status?: string | null
          asana_task_url?: string | null
          assignee?: string | null
          assignee_id?: string | null
          auto_approve_rule?: string | null
          auto_approved?: boolean
          bar_id: string
          completed_at?: string | null
          completed_by?: string | null
          completion_notes?: string | null
          created_at?: string
          created_at_manual?: string | null
          created_by_id?: string | null
          day_id?: string | null
          depends_on?: string | null
          detail?: string | null
          due_date?: string | null
          effort_level?: string | null
          employee_id?: string | null
          estimated_minutes?: number | null
          facts?: string | null
          feedback?: Database["public"]["Enums"]["feedback_vote"] | null
          feedback_note?: string | null
          id?: string
          insight_id?: string | null
          insight_summary?: string | null
          insight_title?: string | null
          is_manual?: boolean
          job_id?: string | null
          last_synced_at?: string | null
          mention_gids?: string[]
          method_id?: string | null
          outcome_rating?: number | null
          output_url?: string | null
          owner_kind?: string | null
          pillar?: string | null
          priority?: string | null
          problem_detail?: string | null
          rejected_at?: string | null
          rejected_by_id?: string | null
          rejection_reason?: string | null
          snoozed_until?: string | null
          source?: string
          source_insight_id?: string | null
          status?: string
          step_order?: number | null
          suggested_assignee?: string | null
          synced_to_asana_at?: string | null
          title: string
          venue_id?: string | null
          week_id?: string | null
        }
        Update: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          approved_by_id?: string | null
          asana_assignee_gid?: string | null
          asana_assignee_name?: string | null
          asana_completed_at?: string | null
          asana_due_on?: string | null
          asana_last_synced_at?: string | null
          asana_modified_at?: string | null
          asana_task_gid?: string | null
          asana_task_status?: string | null
          asana_task_url?: string | null
          assignee?: string | null
          assignee_id?: string | null
          auto_approve_rule?: string | null
          auto_approved?: boolean
          bar_id?: string
          completed_at?: string | null
          completed_by?: string | null
          completion_notes?: string | null
          created_at?: string
          created_at_manual?: string | null
          created_by_id?: string | null
          day_id?: string | null
          depends_on?: string | null
          detail?: string | null
          due_date?: string | null
          effort_level?: string | null
          employee_id?: string | null
          estimated_minutes?: number | null
          facts?: string | null
          feedback?: Database["public"]["Enums"]["feedback_vote"] | null
          feedback_note?: string | null
          id?: string
          insight_id?: string | null
          insight_summary?: string | null
          insight_title?: string | null
          is_manual?: boolean
          job_id?: string | null
          last_synced_at?: string | null
          mention_gids?: string[]
          method_id?: string | null
          outcome_rating?: number | null
          output_url?: string | null
          owner_kind?: string | null
          pillar?: string | null
          priority?: string | null
          problem_detail?: string | null
          rejected_at?: string | null
          rejected_by_id?: string | null
          rejection_reason?: string | null
          snoozed_until?: string | null
          source?: string
          source_insight_id?: string | null
          status?: string
          step_order?: number | null
          suggested_assignee?: string | null
          synced_to_asana_at?: string | null
          title?: string
          venue_id?: string | null
          week_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "action_items_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "action_items_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "action_items_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_items_depends_on_fkey"
            columns: ["depends_on"]
            isOneToOne: false
            referencedRelation: "action_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_items_insight_id_fkey"
            columns: ["insight_id"]
            isOneToOne: false
            referencedRelation: "insights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_items_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "production_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_items_method_id_fkey"
            columns: ["method_id"]
            isOneToOne: false
            referencedRelation: "knowledge_base"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_items_rejected_by_id_fkey"
            columns: ["rejected_by_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_items_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "action_items_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_programs: {
        Row: {
          commission_detail: string | null
          commission_type: string | null
          created_at: string
          created_by: string | null
          id: string
          link: string | null
          name: string
          niche: string | null
          notes: string | null
          status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          commission_detail?: string | null
          commission_type?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          link?: string | null
          name: string
          niche?: string | null
          notes?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          commission_detail?: string | null
          commission_type?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          link?: string | null
          name?: string
          niche?: string | null
          notes?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      agent_handoffs: {
        Row: {
          action_item_id: string | null
          attempts: number
          brand_ids: string[]
          claimed_at: string | null
          completed_at: string | null
          content_item_id: string | null
          created_at: string
          due_at: string | null
          fallback_agent: string | null
          from_agent: string
          id: string
          kind: string
          last_run_at: string | null
          notes: string | null
          owner_question: string | null
          parent_id: string | null
          result: Json | null
          result_links: NonNullable<Json>
          schedule: string | null
          spec: NonNullable<Json>
          status: string
          studio_claim_token: string | null
          studio_claimed_by: string | null
          studio_lease_expires_at: string | null
          title: string
          to_agent: string
          updated_at: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_item_id?: string | null
          attempts?: number
          brand_ids?: string[]
          claimed_at?: string | null
          completed_at?: string | null
          content_item_id?: string | null
          created_at?: string
          due_at?: string | null
          fallback_agent?: string | null
          from_agent: string
          id?: string
          kind?: string
          last_run_at?: string | null
          notes?: string | null
          owner_question?: string | null
          parent_id?: string | null
          result?: Json | null
          result_links?: NonNullable<Json>
          schedule?: string | null
          spec?: NonNullable<Json>
          status?: string
          studio_claim_token?: string | null
          studio_claimed_by?: string | null
          studio_lease_expires_at?: string | null
          title: string
          to_agent: string
          updated_at?: string
          venue_id?: string | null
        }
        Update: {
          action_item_id?: string | null
          attempts?: number
          brand_ids?: string[]
          claimed_at?: string | null
          completed_at?: string | null
          content_item_id?: string | null
          created_at?: string
          due_at?: string | null
          fallback_agent?: string | null
          from_agent?: string
          id?: string
          kind?: string
          last_run_at?: string | null
          notes?: string | null
          owner_question?: string | null
          parent_id?: string | null
          result?: Json | null
          result_links?: NonNullable<Json>
          schedule?: string | null
          spec?: NonNullable<Json>
          status?: string
          studio_claim_token?: string | null
          studio_claimed_by?: string | null
          studio_lease_expires_at?: string | null
          title?: string
          to_agent?: string
          updated_at?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_handoffs_action_item_id_fkey"
            columns: ["action_item_id"]
            isOneToOne: false
            referencedRelation: "action_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_handoffs_content_item_id_fkey"
            columns: ["content_item_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_handoffs_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "agent_handoffs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_handoffs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "agent_handoffs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "agent_handoffs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_call_log: {
        Row: {
          cost_usd: number | null
          created_at: string
          error_message: string | null
          error_state: string
          function_name: string
          id: string
          input_tokens: number | null
          latency_ms: number | null
          model_id: string
          output_tokens: number | null
          prompt_version: string
          provider: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          cost_usd?: number | null
          created_at?: string
          error_message?: string | null
          error_state?: string
          function_name: string
          id?: string
          input_tokens?: number | null
          latency_ms?: number | null
          model_id: string
          output_tokens?: number | null
          prompt_version?: string
          provider: string
          venue_id?: string | null
        }
        Update: {
          cost_usd?: number | null
          created_at?: string
          error_message?: string | null
          error_state?: string
          function_name?: string
          id?: string
          input_tokens?: number | null
          latency_ms?: number | null
          model_id?: string
          output_tokens?: number | null
          prompt_version?: string
          provider?: string
          venue_id?: string | null
        }
        Relationships: []
      }
      ai_search_queries: {
        Row: {
          consecutive_failures: number
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          last_checked_at: string | null
          priority: string
          query: string
          source_keyword_id: string | null
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          consecutive_failures?: number
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          last_checked_at?: string | null
          priority?: string
          query: string
          source_keyword_id?: string | null
          updated_at?: string
          venue_id: string
        }
        Update: {
          consecutive_failures?: number
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          last_checked_at?: string | null
          priority?: string
          query?: string
          source_keyword_id?: string | null
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_search_queries_source_keyword_id_fkey"
            columns: ["source_keyword_id"]
            isOneToOne: false
            referencedRelation: "map_pack_keywords"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_search_queries_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "ai_search_queries_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "ai_search_queries_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_search_run_log: {
        Row: {
          errors: NonNullable<Json>
          finished_at: string | null
          id: string
          mentions_found: number
          queries_tested: number
          started_at: string
          trigger_source: string
          venues_processed: number
        }
        ComputedFields: never
        Insert: {
          errors?: NonNullable<Json>
          finished_at?: string | null
          id?: string
          mentions_found?: number
          queries_tested?: number
          started_at?: string
          trigger_source?: string
          venues_processed?: number
        }
        Update: {
          errors?: NonNullable<Json>
          finished_at?: string | null
          id?: string
          mentions_found?: number
          queries_tested?: number
          started_at?: string
          trigger_source?: string
          venues_processed?: number
        }
        Relationships: []
      }
      ai_search_snapshots: {
        Row: {
          checked_at: string
          detection_method: string | null
          engine: string
          id: string
          mentioned: boolean | null
          model: string | null
          position: number | null
          query: string
          query_error: string | null
          query_id: string | null
          response_excerpt: string | null
          top_competitors: NonNullable<Json>
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          detection_method?: string | null
          engine: string
          id?: string
          mentioned?: boolean | null
          model?: string | null
          position?: number | null
          query: string
          query_error?: string | null
          query_id?: string | null
          response_excerpt?: string | null
          top_competitors?: NonNullable<Json>
          venue_id: string
        }
        Update: {
          checked_at?: string
          detection_method?: string | null
          engine?: string
          id?: string
          mentioned?: boolean | null
          model?: string | null
          position?: number | null
          query?: string
          query_error?: string | null
          query_id?: string | null
          response_excerpt?: string | null
          top_competitors?: NonNullable<Json>
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_search_snapshots_query_id_fkey"
            columns: ["query_id"]
            isOneToOne: false
            referencedRelation: "ai_search_queries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_search_snapshots_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "ai_search_snapshots_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "ai_search_snapshots_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_search_trigger_log: {
        Row: {
          last_triggered_at: string
          triggered_by: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          last_triggered_at?: string
          triggered_by?: string | null
          venue_id: string
        }
        Update: {
          last_triggered_at?: string
          triggered_by?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_search_trigger_log_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "ai_search_trigger_log_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "ai_search_trigger_log_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_seat_availability: {
        Row: {
          created_at: string
          id: string
          note: string
          page_id: string
          procedures: NonNullable<Json>
          sort_order: number
          status: string
          town: string
          town_slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          note?: string
          page_id: string
          procedures?: NonNullable<Json>
          sort_order?: number
          status?: string
          town: string
          town_slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string
          page_id?: string
          procedures?: NonNullable<Json>
          sort_order?: number
          status?: string
          town?: string
          town_slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_seat_availability_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "ai_seat_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_seat_pages: {
        Row: {
          angles: NonNullable<Json>
          answer_listings: NonNullable<Json>
          category: string
          created_at: string
          faq_title: string
          faqs: NonNullable<Json>
          form_body: string
          form_title: string
          headline: string
          id: string
          included: NonNullable<Json>
          install: string
          labels: NonNullable<Json>
          market_facts: NonNullable<Json>
          meaning_body: string
          meaning_title: string
          meta_description: string
          meta_title: string
          monthly: string
          ninety_days: NonNullable<Json>
          ninety_days_title: string
          offer: string
          price_note: string | null
          price_title: string
          question: string
          requirements: NonNullable<Json>
          seats_body: string
          seats_title: string
          share_image_url: string | null
          slug: string
          status: string
          term: string
          trust_body: string
          trust_title: string
          updated_at: string
          video_url: string | null
          why_points: NonNullable<Json>
          why_title: string
        }
        ComputedFields: never
        Insert: {
          angles?: NonNullable<Json>
          answer_listings?: NonNullable<Json>
          category: string
          created_at?: string
          faq_title?: string
          faqs?: NonNullable<Json>
          form_body?: string
          form_title?: string
          headline?: string
          id?: string
          included?: NonNullable<Json>
          install?: string
          labels?: NonNullable<Json>
          market_facts?: NonNullable<Json>
          meaning_body?: string
          meaning_title?: string
          meta_description?: string
          meta_title?: string
          monthly?: string
          ninety_days?: NonNullable<Json>
          ninety_days_title?: string
          offer?: string
          price_note?: string | null
          price_title?: string
          question?: string
          requirements?: NonNullable<Json>
          seats_body?: string
          seats_title?: string
          share_image_url?: string | null
          slug: string
          status?: string
          term?: string
          trust_body?: string
          trust_title?: string
          updated_at?: string
          video_url?: string | null
          why_points?: NonNullable<Json>
          why_title?: string
        }
        Update: {
          angles?: NonNullable<Json>
          answer_listings?: NonNullable<Json>
          category?: string
          created_at?: string
          faq_title?: string
          faqs?: NonNullable<Json>
          form_body?: string
          form_title?: string
          headline?: string
          id?: string
          included?: NonNullable<Json>
          install?: string
          labels?: NonNullable<Json>
          market_facts?: NonNullable<Json>
          meaning_body?: string
          meaning_title?: string
          meta_description?: string
          meta_title?: string
          monthly?: string
          ninety_days?: NonNullable<Json>
          ninety_days_title?: string
          offer?: string
          price_note?: string | null
          price_title?: string
          question?: string
          requirements?: NonNullable<Json>
          seats_body?: string
          seats_title?: string
          share_image_url?: string | null
          slug?: string
          status?: string
          term?: string
          trust_body?: string
          trust_title?: string
          updated_at?: string
          video_url?: string | null
          why_points?: NonNullable<Json>
          why_title?: string
        }
        Relationships: []
      }
      app_config: {
        Row: {
          id: string
          key: string
          updated_at: string | null
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id?: string
          key: string
          updated_at?: string | null
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "app_config_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      asana_gm_tasks: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at_asana: string | null
          due_on: string | null
          gm_asana_gid: string
          id: string
          modified_at_asana: string | null
          name: string | null
          notes: string | null
          permalink_url: string | null
          synced_at: string
          task_gid: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at_asana?: string | null
          due_on?: string | null
          gm_asana_gid: string
          id?: string
          modified_at_asana?: string | null
          name?: string | null
          notes?: string | null
          permalink_url?: string | null
          synced_at?: string
          task_gid: string
          venue_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at_asana?: string | null
          due_on?: string | null
          gm_asana_gid?: string
          id?: string
          modified_at_asana?: string | null
          name?: string | null
          notes?: string | null
          permalink_url?: string | null
          synced_at?: string
          task_gid?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "asana_gm_tasks_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "asana_gm_tasks_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "asana_gm_tasks_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      asana_sync_cursor: {
        Row: {
          bar_id: string
          created_at: string
          id: string
          last_comment_gid: string | null
          last_synced_at: string | null
          log_type: string
          task_gid: string | null
        }
        ComputedFields: never
        Insert: {
          bar_id: string
          created_at?: string
          id?: string
          last_comment_gid?: string | null
          last_synced_at?: string | null
          log_type: string
          task_gid?: string | null
        }
        Update: {
          bar_id?: string
          created_at?: string
          id?: string
          last_comment_gid?: string | null
          last_synced_at?: string | null
          log_type?: string
          task_gid?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asana_sync_cursor_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "asana_sync_cursor_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "asana_sync_cursor_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_types: {
        Row: {
          grp: string
          key: string
          label: string
          lane_keys: string[]
          method_keys: string[]
          niche_groups: string[]
          niche_keys: string[]
          notes: string | null
          platforms: string[]
          playbook_key: string | null
          priority: number
          profiles: string[]
          setup_minutes: number | null
          unlocks: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          grp: string
          key: string
          label: string
          lane_keys?: string[]
          method_keys?: string[]
          niche_groups?: string[]
          niche_keys?: string[]
          notes?: string | null
          platforms?: string[]
          playbook_key?: string | null
          priority?: number
          profiles?: string[]
          setup_minutes?: number | null
          unlocks: string
          updated_at?: string
        }
        Update: {
          grp?: string
          key?: string
          label?: string
          lane_keys?: string[]
          method_keys?: string[]
          niche_groups?: string[]
          niche_keys?: string[]
          notes?: string | null
          platforms?: string[]
          playbook_key?: string | null
          priority?: number
          profiles?: string[]
          setup_minutes?: number | null
          unlocks?: string
          updated_at?: string
        }
        Relationships: []
      }
      audience_pains: {
        Row: {
          answered_by: string[]
          created_at: string
          first_seen: string | null
          gap: number | null
          id: string
          intensity: number | null
          intensity_reasons: string[]
          last_seen: string | null
          notes: string | null
          pain_score: number | null
          pain_text: string
          pillar: string | null
          product_flag: boolean
          project_id: string
          search_presence: number | null
          source_count: number
          source_links: string[]
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answered_by?: string[]
          created_at?: string
          first_seen?: string | null
          gap?: number | null
          id?: string
          intensity?: number | null
          intensity_reasons?: string[]
          last_seen?: string | null
          notes?: string | null
          pain_score?: number | null
          pain_text: string
          pillar?: string | null
          product_flag?: boolean
          project_id: string
          search_presence?: number | null
          source_count?: number
          source_links?: string[]
          status?: string
          updated_at?: string
        }
        Update: {
          answered_by?: string[]
          created_at?: string
          first_seen?: string | null
          gap?: number | null
          id?: string
          intensity?: number | null
          intensity_reasons?: string[]
          last_seen?: string | null
          notes?: string | null
          pain_score?: number | null
          pain_text?: string
          pillar?: string | null
          product_flag?: boolean
          project_id?: string
          search_presence?: number | null
          source_count?: number
          source_links?: string[]
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "audience_pains_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "audience_pains_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "audience_pains_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      auto_approve_log: {
        Row: {
          action_item_id: string
          action_title: string
          bar_id: string
          created_at: string
          id: string
          pillar: string
          revoked_at: string | null
          rule_triggered: string
          status: string
        }
        ComputedFields: never
        Insert: {
          action_item_id: string
          action_title: string
          bar_id: string
          created_at?: string
          id?: string
          pillar: string
          revoked_at?: string | null
          rule_triggered: string
          status?: string
        }
        Update: {
          action_item_id?: string
          action_title?: string
          bar_id?: string
          created_at?: string
          id?: string
          pillar?: string
          revoked_at?: string | null
          rule_triggered?: string
          status?: string
        }
        Relationships: []
      }
      automation_bundle_items: {
        Row: {
          automation_key: string
          bundle_id: string
          created_at: string
          default_config: NonNullable<Json>
          id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          automation_key: string
          bundle_id: string
          created_at?: string
          default_config?: NonNullable<Json>
          id?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          automation_key?: string
          bundle_id?: string
          created_at?: string
          default_config?: NonNullable<Json>
          id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "automation_bundle_items_bundle_id_fkey"
            columns: ["bundle_id"]
            isOneToOne: false
            referencedRelation: "automation_bundles"
            referencedColumns: ["id"]
          },
        ]
      }
      automation_bundles: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          project_type: string | null
          sort_order: number
          tier: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          project_type?: string | null
          sort_order?: number
          tier?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          project_type?: string | null
          sort_order?: number
          tier?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      automation_delivery_events: {
        Row: {
          delivery_status: string
          event_id: string
          event_type: string
          occurred_at: string
          provider_message_id: string
          received_at: string
        }
        ComputedFields: never
        Insert: {
          delivery_status: string
          event_id: string
          event_type: string
          occurred_at: string
          provider_message_id: string
          received_at?: string
        }
        Update: {
          delivery_status?: string
          event_id?: string
          event_type?: string
          occurred_at?: string
          provider_message_id?: string
          received_at?: string
        }
        Relationships: []
      }
      automation_message_queue: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          automation_key: Database["public"]["Enums"]["automation_key"]
          body: string
          channel: Database["public"]["Enums"]["automation_channel"]
          created_at: string
          created_by: string | null
          dedupe_key: string | null
          delivery_status: string
          edited_body: string | null
          flagged_for_operator: boolean
          id: string
          metadata: NonNullable<Json>
          model: string | null
          project_id: string
          recipient_contact_id: string | null
          recipient_snapshot: NonNullable<Json>
          reject_reason: string | null
          scheduled_for: string | null
          send_attempted_at: string | null
          send_result: Json | null
          source_run_id: string | null
          status: Database["public"]["Enums"]["automation_queue_status"]
          subject: string | null
          subject_id: string | null
          subject_type: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          automation_key: Database["public"]["Enums"]["automation_key"]
          body: string
          channel: Database["public"]["Enums"]["automation_channel"]
          created_at?: string
          created_by?: string | null
          dedupe_key?: string | null
          delivery_status?: string
          edited_body?: string | null
          flagged_for_operator?: boolean
          id?: string
          metadata?: NonNullable<Json>
          model?: string | null
          project_id: string
          recipient_contact_id?: string | null
          recipient_snapshot?: NonNullable<Json>
          reject_reason?: string | null
          scheduled_for?: string | null
          send_attempted_at?: string | null
          send_result?: Json | null
          source_run_id?: string | null
          status?: Database["public"]["Enums"]["automation_queue_status"]
          subject?: string | null
          subject_id?: string | null
          subject_type?: string | null
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          automation_key?: Database["public"]["Enums"]["automation_key"]
          body?: string
          channel?: Database["public"]["Enums"]["automation_channel"]
          created_at?: string
          created_by?: string | null
          dedupe_key?: string | null
          delivery_status?: string
          edited_body?: string | null
          flagged_for_operator?: boolean
          id?: string
          metadata?: NonNullable<Json>
          model?: string | null
          project_id?: string
          recipient_contact_id?: string | null
          recipient_snapshot?: NonNullable<Json>
          reject_reason?: string | null
          scheduled_for?: string | null
          send_attempted_at?: string | null
          send_result?: Json | null
          source_run_id?: string | null
          status?: Database["public"]["Enums"]["automation_queue_status"]
          subject?: string | null
          subject_id?: string | null
          subject_type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "automation_message_queue_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "automation_message_queue_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "automation_message_queue_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      automation_send_log: {
        Row: {
          adapter: string
          automation_key: Database["public"]["Enums"]["automation_key"]
          body: string | null
          channel: Database["public"]["Enums"]["automation_channel"]
          created_at: string
          dedupe_key: string | null
          error: string | null
          id: string
          ok: boolean
          project_id: string
          provider_message_id: string | null
          queue_id: string | null
          raw: Json | null
          subject: string | null
          subject_id: string | null
          subject_type: string | null
          to_address: string | null
        }
        ComputedFields: never
        Insert: {
          adapter: string
          automation_key: Database["public"]["Enums"]["automation_key"]
          body?: string | null
          channel: Database["public"]["Enums"]["automation_channel"]
          created_at?: string
          dedupe_key?: string | null
          error?: string | null
          id?: string
          ok: boolean
          project_id: string
          provider_message_id?: string | null
          queue_id?: string | null
          raw?: Json | null
          subject?: string | null
          subject_id?: string | null
          subject_type?: string | null
          to_address?: string | null
        }
        Update: {
          adapter?: string
          automation_key?: Database["public"]["Enums"]["automation_key"]
          body?: string | null
          channel?: Database["public"]["Enums"]["automation_channel"]
          created_at?: string
          dedupe_key?: string | null
          error?: string | null
          id?: string
          ok?: boolean
          project_id?: string
          provider_message_id?: string | null
          queue_id?: string | null
          raw?: Json | null
          subject?: string | null
          subject_id?: string | null
          subject_type?: string | null
          to_address?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "automation_send_log_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "automation_send_log_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "automation_send_log_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "automation_send_log_queue_id_fkey"
            columns: ["queue_id"]
            isOneToOne: false
            referencedRelation: "automation_message_queue"
            referencedColumns: ["id"]
          },
        ]
      }
      bar_targets: {
        Row: {
          bar_id: string
          comps_pct_target: number | null
          id: string
          labor_pct_target: number | null
          splh_target: number | null
          tips_pct_target: number | null
          updated_at: string | null
          updated_by: string | null
          venue_id: string | null
          voids_pct_target: number | null
          weekly_revenue_target: number | null
        }
        ComputedFields: never
        Insert: {
          bar_id: string
          comps_pct_target?: number | null
          id?: string
          labor_pct_target?: number | null
          splh_target?: number | null
          tips_pct_target?: number | null
          updated_at?: string | null
          updated_by?: string | null
          venue_id?: string | null
          voids_pct_target?: number | null
          weekly_revenue_target?: number | null
        }
        Update: {
          bar_id?: string
          comps_pct_target?: number | null
          id?: string
          labor_pct_target?: number | null
          splh_target?: number | null
          tips_pct_target?: number | null
          updated_at?: string | null
          updated_by?: string | null
          venue_id?: string | null
          voids_pct_target?: number | null
          weekly_revenue_target?: number | null
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author: string
          body: string
          category: string | null
          cover_alt: string | null
          cover_image: string | null
          created_at: string
          excerpt: string
          id: string
          meta_description: string | null
          meta_title: string | null
          published: boolean
          published_at: string | null
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          body: string
          category?: string | null
          cover_alt?: string | null
          cover_image?: string | null
          created_at?: string
          excerpt: string
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          published?: boolean
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          author?: string
          body?: string
          category?: string | null
          cover_alt?: string | null
          cover_image?: string | null
          created_at?: string
          excerpt?: string
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          published?: boolean
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      brand_asset_decisions: {
        Row: {
          asset_key: string
          decided_at: string
          decision: string
          reason: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          asset_key: string
          decided_at?: string
          decision: string
          reason?: string | null
          venue_id: string
        }
        Update: {
          asset_key?: string
          decided_at?: string
          decision?: string
          reason?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_asset_decisions_asset_key_fkey"
            columns: ["asset_key"]
            isOneToOne: false
            referencedRelation: "asset_types"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "brand_asset_decisions_asset_key_fkey"
            columns: ["asset_key"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["asset_key"]
          },
          {
            foreignKeyName: "brand_asset_decisions_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "brand_asset_decisions_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "brand_asset_decisions_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_channels: {
        Row: {
          account_label: string | null
          cadence_target: number | null
          content_level: number
          created_at: string
          destination_method_id: string | null
          follower_date: string | null
          followers: number | null
          handle: string | null
          id: string
          last_post_at: string | null
          notes: string | null
          platform: string
          project_id: string
          scheduler: string | null
          status: string
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          account_label?: string | null
          cadence_target?: number | null
          content_level?: number
          created_at?: string
          destination_method_id?: string | null
          follower_date?: string | null
          followers?: number | null
          handle?: string | null
          id?: string
          last_post_at?: string | null
          notes?: string | null
          platform: string
          project_id: string
          scheduler?: string | null
          status?: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          account_label?: string | null
          cadence_target?: number | null
          content_level?: number
          created_at?: string
          destination_method_id?: string | null
          follower_date?: string | null
          followers?: number | null
          handle?: string | null
          id?: string
          last_post_at?: string | null
          notes?: string | null
          platform?: string
          project_id?: string
          scheduler?: string | null
          status?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "brand_channels_destination_method_id_fkey"
            columns: ["destination_method_id"]
            isOneToOne: false
            referencedRelation: "knowledge_base"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brand_channels_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "brand_channels_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "brand_channels_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_kit_assets: {
        Row: {
          asset_type: string | null
          content_hash: string | null
          created_at: string
          description: string | null
          duration_seconds: number | null
          file_name: string
          file_size: number | null
          focal_region: Json | null
          generation_details: Json | null
          id: string
          is_clean_master: boolean
          kit_id: string
          mime_type: string | null
          original_height: number | null
          original_width: number | null
          permitted_project_ids: string[] | null
          permitted_uses: string[] | null
          provenance: string | null
          search_tsv: unknown
          source_id: string | null
          storage_path: string
          tags: string[] | null
          transcript: string | null
          updated_at: string
          uploaded_at: string
          uploaded_by: string | null
          usage_log: Json | null
          variants: Json | null
        }
        ComputedFields: never
        Insert: {
          asset_type?: string | null
          content_hash?: string | null
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          file_name: string
          file_size?: number | null
          focal_region?: Json | null
          generation_details?: Json | null
          id?: string
          is_clean_master?: boolean
          kit_id: string
          mime_type?: string | null
          original_height?: number | null
          original_width?: number | null
          permitted_project_ids?: string[] | null
          permitted_uses?: string[] | null
          provenance?: string | null
          search_tsv?: unknown
          source_id?: string | null
          storage_path: string
          tags?: string[] | null
          transcript?: string | null
          updated_at?: string
          uploaded_at?: string
          uploaded_by?: string | null
          usage_log?: Json | null
          variants?: Json | null
        }
        Update: {
          asset_type?: string | null
          content_hash?: string | null
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          file_name?: string
          file_size?: number | null
          focal_region?: Json | null
          generation_details?: Json | null
          id?: string
          is_clean_master?: boolean
          kit_id?: string
          mime_type?: string | null
          original_height?: number | null
          original_width?: number | null
          permitted_project_ids?: string[] | null
          permitted_uses?: string[] | null
          provenance?: string | null
          search_tsv?: unknown
          source_id?: string | null
          storage_path?: string
          tags?: string[] | null
          transcript?: string | null
          updated_at?: string
          uploaded_at?: string
          uploaded_by?: string | null
          usage_log?: Json | null
          variants?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "brand_kit_assets_kit_id_fkey"
            columns: ["kit_id"]
            isOneToOne: false
            referencedRelation: "brand_kits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brand_kit_assets_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "content_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_kit_colors: {
        Row: {
          created_at: string
          hex: string
          id: string
          kit_id: string
          label: string | null
          role: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hex: string
          id?: string
          kit_id: string
          label?: string | null
          role?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          hex?: string
          id?: string
          kit_id?: string
          label?: string | null
          role?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_kit_colors_kit_id_fkey"
            columns: ["kit_id"]
            isOneToOne: false
            referencedRelation: "brand_kits"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_kit_hashtags: {
        Row: {
          created_at: string
          group_label: string | null
          id: string
          kit_id: string
          sort_order: number
          tag: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_label?: string | null
          id?: string
          kit_id: string
          sort_order?: number
          tag: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          group_label?: string | null
          id?: string
          kit_id?: string
          sort_order?: number
          tag?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_kit_hashtags_kit_id_fkey"
            columns: ["kit_id"]
            isOneToOne: false
            referencedRelation: "brand_kits"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_kit_links: {
        Row: {
          category: string | null
          created_at: string
          id: string
          kit_id: string
          label: string | null
          sort_order: number
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          kit_id: string
          label?: string | null
          sort_order?: number
          updated_at?: string
          url: string
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          kit_id?: string
          label?: string | null
          sort_order?: number
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_kit_links_kit_id_fkey"
            columns: ["kit_id"]
            isOneToOne: false
            referencedRelation: "brand_kits"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_kit_taglines: {
        Row: {
          context: string | null
          created_at: string
          id: string
          kit_id: string
          sort_order: number
          text: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          context?: string | null
          created_at?: string
          id?: string
          kit_id: string
          sort_order?: number
          text: string
          updated_at?: string
        }
        Update: {
          context?: string | null
          created_at?: string
          id?: string
          kit_id?: string
          sort_order?: number
          text?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_kit_taglines_kit_id_fkey"
            columns: ["kit_id"]
            isOneToOne: false
            referencedRelation: "brand_kits"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_kits: {
        Row: {
          archive_reason: string | null
          archived: boolean
          archived_at: string | null
          bio_long: string | null
          bio_short: string | null
          brand_voice: string | null
          content_mode: string
          content_pillars: string[]
          created_at: string
          created_by: string | null
          do_notes: string | null
          dont_notes: string | null
          drive_folder_id: string | null
          id: string
          mix_targets: Json | null
          primary_font: string | null
          project_id: string
          secondary_font: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archive_reason?: string | null
          archived?: boolean
          archived_at?: string | null
          bio_long?: string | null
          bio_short?: string | null
          brand_voice?: string | null
          content_mode?: string
          content_pillars?: string[]
          created_at?: string
          created_by?: string | null
          do_notes?: string | null
          dont_notes?: string | null
          drive_folder_id?: string | null
          id?: string
          mix_targets?: Json | null
          primary_font?: string | null
          project_id: string
          secondary_font?: string | null
          updated_at?: string
        }
        Update: {
          archive_reason?: string | null
          archived?: boolean
          archived_at?: string | null
          bio_long?: string | null
          bio_short?: string | null
          brand_voice?: string | null
          content_mode?: string
          content_pillars?: string[]
          created_at?: string
          created_by?: string | null
          do_notes?: string | null
          dont_notes?: string | null
          drive_folder_id?: string | null
          id?: string
          mix_targets?: Json | null
          primary_font?: string | null
          project_id?: string
          secondary_font?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_kits_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "brand_kits_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "brand_kits_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_path_settings: {
        Row: {
          business_types: string[]
          created_at: string
          hours_per_week: number | null
          money_goal: string | null
          updated_at: string
          updated_by: string | null
          venue_id: string
          visible_to_managers: boolean
        }
        ComputedFields: never
        Insert: {
          business_types?: string[]
          created_at?: string
          hours_per_week?: number | null
          money_goal?: string | null
          updated_at?: string
          updated_by?: string | null
          venue_id: string
          visible_to_managers?: boolean
        }
        Update: {
          business_types?: string[]
          created_at?: string
          hours_per_week?: number | null
          money_goal?: string | null
          updated_at?: string
          updated_by?: string | null
          venue_id?: string
          visible_to_managers?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "brand_path_settings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "brand_path_settings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "brand_path_settings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_path_step_status: {
        Row: {
          created_at: string
          evidence_url: string | null
          id: string
          note: string | null
          status: string
          step_key: string
          updated_at: string
          updated_by: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          evidence_url?: string | null
          id?: string
          note?: string | null
          status?: string
          step_key: string
          updated_at?: string
          updated_by?: string | null
          venue_id: string
        }
        Update: {
          created_at?: string
          evidence_url?: string | null
          id?: string
          note?: string | null
          status?: string
          step_key?: string
          updated_at?: string
          updated_by?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_path_step_status_step_key_fkey"
            columns: ["step_key"]
            isOneToOne: false
            referencedRelation: "business_path_steps"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "brand_path_step_status_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "brand_path_step_status_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "brand_path_step_status_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_profiles: {
        Row: {
          notes: string | null
          profiles: string[]
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          notes?: string | null
          profiles?: string[]
          updated_at?: string
          venue_id: string
        }
        Update: {
          notes?: string | null
          profiles?: string[]
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_profiles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "brand_profiles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "brand_profiles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      business_path_stages: {
        Row: {
          created_at: string
          done_when: string
          is_active: boolean
          key: string
          name: string
          sort_order: number
          summary: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          done_when: string
          is_active?: boolean
          key: string
          name: string
          sort_order: number
          summary?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          done_when?: string
          is_active?: boolean
          key?: string
          name?: string
          sort_order?: number
          summary?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      business_path_steps: {
        Row: {
          auto_check: string | null
          business_types: string[]
          created_at: string
          guide_key: string | null
          instructions: string
          is_active: boolean
          key: string
          proof: string | null
          sort_order: number
          stage_key: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_check?: string | null
          business_types?: string[]
          created_at?: string
          guide_key?: string | null
          instructions: string
          is_active?: boolean
          key: string
          proof?: string | null
          sort_order: number
          stage_key: string
          title: string
          updated_at?: string
        }
        Update: {
          auto_check?: string | null
          business_types?: string[]
          created_at?: string
          guide_key?: string | null
          instructions?: string
          is_active?: boolean
          key?: string
          proof?: string | null
          sort_order?: number
          stage_key?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_path_steps_stage_key_fkey"
            columns: ["stage_key"]
            isOneToOne: false
            referencedRelation: "business_path_stages"
            referencedColumns: ["key"]
          },
        ]
      }
      capture_items: {
        Row: {
          ai_reasoning: string | null
          ai_suggestion_status: Database["public"]["Enums"]["capture_ai_status"]
          created_at: string
          created_by: string
          id: string
          raw_text: string
          routed_at: string | null
          routed_project_id: string | null
          routed_record_id: string | null
          routed_table: string | null
          routed_type: Database["public"]["Enums"]["capture_routed_type"] | null
          status: Database["public"]["Enums"]["capture_item_status"]
          suggested_project_id: string | null
          suggested_type:
            | Database["public"]["Enums"]["capture_routed_type"]
            | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_reasoning?: string | null
          ai_suggestion_status?: Database["public"]["Enums"]["capture_ai_status"]
          created_at?: string
          created_by?: string
          id?: string
          raw_text: string
          routed_at?: string | null
          routed_project_id?: string | null
          routed_record_id?: string | null
          routed_table?: string | null
          routed_type?:
            | Database["public"]["Enums"]["capture_routed_type"]
            | null
          status?: Database["public"]["Enums"]["capture_item_status"]
          suggested_project_id?: string | null
          suggested_type?:
            | Database["public"]["Enums"]["capture_routed_type"]
            | null
          updated_at?: string
        }
        Update: {
          ai_reasoning?: string | null
          ai_suggestion_status?: Database["public"]["Enums"]["capture_ai_status"]
          created_at?: string
          created_by?: string
          id?: string
          raw_text?: string
          routed_at?: string | null
          routed_project_id?: string | null
          routed_record_id?: string | null
          routed_table?: string | null
          routed_type?:
            | Database["public"]["Enums"]["capture_routed_type"]
            | null
          status?: Database["public"]["Enums"]["capture_item_status"]
          suggested_project_id?: string | null
          suggested_type?:
            | Database["public"]["Enums"]["capture_routed_type"]
            | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "capture_items_routed_project_id_fkey"
            columns: ["routed_project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "capture_items_routed_project_id_fkey"
            columns: ["routed_project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "capture_items_routed_project_id_fkey"
            columns: ["routed_project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "capture_items_suggested_project_id_fkey"
            columns: ["suggested_project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "capture_items_suggested_project_id_fkey"
            columns: ["suggested_project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "capture_items_suggested_project_id_fkey"
            columns: ["suggested_project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      channel_product_channels: {
        Row: {
          created_at: string
          product_id: string
          project_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          product_id: string
          project_id: string
        }
        Update: {
          created_at?: string
          product_id?: string
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "channel_product_channels_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "channel_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "channel_product_channels_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "channel_product_channels_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "channel_product_channels_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      channel_products: {
        Row: {
          created_at: string
          created_by: string | null
          funnel_stage: string | null
          id: string
          lead_magnet: string | null
          monthly_sales: number | null
          name: string
          notes: string | null
          price: number | null
          sales_page_url: string | null
          status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          funnel_stage?: string | null
          id?: string
          lead_magnet?: string | null
          monthly_sales?: number | null
          name: string
          notes?: string | null
          price?: number | null
          sales_page_url?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          funnel_stage?: string | null
          id?: string
          lead_magnet?: string | null
          monthly_sales?: number | null
          name?: string
          notes?: string | null
          price?: number | null
          sales_page_url?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      channel_revenue: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          entry_source: string | null
          evidence_url: string | null
          id: string
          lane_item_key: string | null
          period_month: string
          product_id: string | null
          project_id: string
          revenue_type: string
          source_note: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          created_by?: string | null
          entry_source?: string | null
          evidence_url?: string | null
          id?: string
          lane_item_key?: string | null
          period_month: string
          product_id?: string | null
          project_id: string
          revenue_type: string
          source_note?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          entry_source?: string | null
          evidence_url?: string | null
          id?: string
          lane_item_key?: string | null
          period_month?: string
          product_id?: string | null
          project_id?: string
          revenue_type?: string
          source_note?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "channel_revenue_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "channel_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "channel_revenue_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "channel_revenue_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "channel_revenue_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      channel_stats: {
        Row: {
          captured_on: string
          channel_id: string
          created_at: string
          followers: number | null
          following: number | null
          id: string
          likes: number | null
          notes: string | null
          posts: number | null
          source: string
          source_ref: string | null
          videos: number | null
          views: number | null
        }
        ComputedFields: never
        Insert: {
          captured_on?: string
          channel_id: string
          created_at?: string
          followers?: number | null
          following?: number | null
          id?: string
          likes?: number | null
          notes?: string | null
          posts?: number | null
          source?: string
          source_ref?: string | null
          videos?: number | null
          views?: number | null
        }
        Update: {
          captured_on?: string
          channel_id?: string
          created_at?: string
          followers?: number | null
          following?: number | null
          id?: string
          likes?: number | null
          notes?: string | null
          posts?: number | null
          source?: string
          source_ref?: string | null
          videos?: number | null
          views?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "channel_stats_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "brand_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "channel_stats_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["channel_id"]
          },
        ]
      }
      chat_channel_members: {
        Row: {
          channel_id: string
          id: string
          joined_at: string
          last_read_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel_id: string
          id?: string
          joined_at?: string
          last_read_at?: string
          user_id: string
        }
        Update: {
          channel_id?: string
          id?: string
          joined_at?: string
          last_read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_channel_members_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "chat_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_channel_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_channels: {
        Row: {
          bar_id: string | null
          created_at: string
          created_by: string | null
          id: string
          name: string
          topic: string | null
          type: Database["public"]["Enums"]["chat_channel_type"]
          updated_at: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          bar_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          topic?: string | null
          type?: Database["public"]["Enums"]["chat_channel_type"]
          updated_at?: string
          venue_id?: string | null
        }
        Update: {
          bar_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          topic?: string | null
          type?: Database["public"]["Enums"]["chat_channel_type"]
          updated_at?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_channels_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          channel_id: string
          content: string
          created_at: string
          id: string
          is_edited: boolean
          mentions: Json | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel_id: string
          content: string
          created_at?: string
          id?: string
          is_edited?: boolean
          mentions?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          channel_id?: string
          content?: string
          created_at?: string
          id?: string
          is_edited?: boolean
          mentions?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "chat_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      city_pages: {
        Row: {
          checkup_city: string
          created_at: string
          eyebrow: string | null
          headline: string
          headline_accent: string | null
          id: string
          industries: NonNullable<Json>
          intro: string
          is_coastal: boolean
          meta_description: string | null
          meta_title: string | null
          name: string
          nearby: NonNullable<Json>
          published: boolean
          region: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          checkup_city: string
          created_at?: string
          eyebrow?: string | null
          headline: string
          headline_accent?: string | null
          id?: string
          industries?: NonNullable<Json>
          intro: string
          is_coastal?: boolean
          meta_description?: string | null
          meta_title?: string | null
          name: string
          nearby?: NonNullable<Json>
          published?: boolean
          region: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          checkup_city?: string
          created_at?: string
          eyebrow?: string | null
          headline?: string
          headline_accent?: string | null
          id?: string
          industries?: NonNullable<Json>
          intro?: string
          is_coastal?: boolean
          meta_description?: string | null
          meta_title?: string | null
          name?: string
          nearby?: NonNullable<Json>
          published?: boolean
          region?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      contact_points: {
        Row: {
          created_at: string
          id: string
          is_wrong: boolean | null
          kind: string
          opt_out_channel: string | null
          opted_out: boolean
          opted_out_at: string | null
          prospect_id: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_wrong?: boolean | null
          kind: string
          opt_out_channel?: string | null
          opted_out?: boolean
          opted_out_at?: string | null
          prospect_id: string
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          is_wrong?: boolean | null
          kind?: string
          opt_out_channel?: string | null
          opted_out?: boolean
          opted_out_at?: string | null
          prospect_id?: string
          updated_at?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_points_prospect_id_fkey"
            columns: ["prospect_id"]
            isOneToOne: false
            referencedRelation: "prospects"
            referencedColumns: ["id"]
          },
        ]
      }
      content_automation_runs: {
        Row: {
          content_item_id: string
          created_at: string
          error: string | null
          id: string
          project_id: string
          rule_key: string
          status: string
          task_ids: string[]
          tasks_created: number
          triggered_by: string | null
          undone_at: string | null
        }
        ComputedFields: never
        Insert: {
          content_item_id: string
          created_at?: string
          error?: string | null
          id?: string
          project_id: string
          rule_key?: string
          status?: string
          task_ids?: string[]
          tasks_created?: number
          triggered_by?: string | null
          undone_at?: string | null
        }
        Update: {
          content_item_id?: string
          created_at?: string
          error?: string | null
          id?: string
          project_id?: string
          rule_key?: string
          status?: string
          task_ids?: string[]
          tasks_created?: number
          triggered_by?: string | null
          undone_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_automation_runs_content_item_id_fkey"
            columns: ["content_item_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_automation_runs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "content_automation_runs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "content_automation_runs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      content_families: {
        Row: {
          created_at: string
          id: string
          project_id: string
          purpose: string | null
          source_id: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          project_id: string
          purpose?: string | null
          source_id?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          project_id?: string
          purpose?: string | null
          source_id?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_families_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "content_families_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "content_families_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_families_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "content_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      content_items: {
        Row: {
          affiliate_link: string | null
          approved_at: string | null
          approved_by: string | null
          approved_version: number | null
          automation_fired_at: string | null
          brief: Json | null
          created_at: string
          created_by: string | null
          cta: string | null
          due_date: string | null
          family_id: string | null
          format: string | null
          founder_minutes: number | null
          generation_prompt: Json | null
          hook: string | null
          id: string
          idea_evidence: Json | null
          idea_score: number | null
          is_monetized: boolean
          is_repurposed: boolean
          performance: Json | null
          primary_keyword: string | null
          product_id: string | null
          project_id: string
          published_at: string | null
          purpose: string | null
          purpose_type: string | null
          quality_fails: string[]
          quality_notes: string | null
          quality_score: number | null
          recipe_version: string | null
          scheduled_at: string | null
          stage: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          affiliate_link?: string | null
          approved_at?: string | null
          approved_by?: string | null
          approved_version?: number | null
          automation_fired_at?: string | null
          brief?: Json | null
          created_at?: string
          created_by?: string | null
          cta?: string | null
          due_date?: string | null
          family_id?: string | null
          format?: string | null
          founder_minutes?: number | null
          generation_prompt?: Json | null
          hook?: string | null
          id?: string
          idea_evidence?: Json | null
          idea_score?: number | null
          is_monetized?: boolean
          is_repurposed?: boolean
          performance?: Json | null
          primary_keyword?: string | null
          product_id?: string | null
          project_id: string
          published_at?: string | null
          purpose?: string | null
          purpose_type?: string | null
          quality_fails?: string[]
          quality_notes?: string | null
          quality_score?: number | null
          recipe_version?: string | null
          scheduled_at?: string | null
          stage?: string
          title: string
          updated_at?: string
        }
        Update: {
          affiliate_link?: string | null
          approved_at?: string | null
          approved_by?: string | null
          approved_version?: number | null
          automation_fired_at?: string | null
          brief?: Json | null
          created_at?: string
          created_by?: string | null
          cta?: string | null
          due_date?: string | null
          family_id?: string | null
          format?: string | null
          founder_minutes?: number | null
          generation_prompt?: Json | null
          hook?: string | null
          id?: string
          idea_evidence?: Json | null
          idea_score?: number | null
          is_monetized?: boolean
          is_repurposed?: boolean
          performance?: Json | null
          primary_keyword?: string | null
          product_id?: string | null
          project_id?: string
          published_at?: string | null
          purpose?: string | null
          purpose_type?: string | null
          quality_fails?: string[]
          quality_notes?: string | null
          quality_score?: number | null
          recipe_version?: string | null
          scheduled_at?: string | null
          stage?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_items_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "content_families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "channel_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "content_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "content_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      content_placements: {
        Row: {
          account_label: string | null
          channel: string
          content_item_id: string
          created_at: string
          failure_reason: string | null
          id: string
          idempotency_key: string | null
          live_url: string | null
          platform_post_id: string | null
          project_id: string
          receipt: Json | null
          scheduled_for: string | null
          status: string
          updated_at: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          account_label?: string | null
          channel?: string
          content_item_id: string
          created_at?: string
          failure_reason?: string | null
          id?: string
          idempotency_key?: string | null
          live_url?: string | null
          platform_post_id?: string | null
          project_id: string
          receipt?: Json | null
          scheduled_for?: string | null
          status?: string
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          account_label?: string | null
          channel?: string
          content_item_id?: string
          created_at?: string
          failure_reason?: string | null
          id?: string
          idempotency_key?: string | null
          live_url?: string | null
          platform_post_id?: string | null
          project_id?: string
          receipt?: Json | null
          scheduled_for?: string | null
          status?: string
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_placements_content_item_id_fkey"
            columns: ["content_item_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_placements_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "content_placements_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "content_placements_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      content_slot_settings: {
        Row: {
          backup_agent: string | null
          created_at: string
          days: number[]
          id: string
          kind: string
          maker: string
          per_week: number
          project_id: string
          source: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          backup_agent?: string | null
          created_at?: string
          days?: number[]
          id?: string
          kind: string
          maker?: string
          per_week?: number
          project_id: string
          source?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          backup_agent?: string | null
          created_at?: string
          days?: number[]
          id?: string
          kind?: string
          maker?: string
          per_week?: number
          project_id?: string
          source?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      content_slots: {
        Row: {
          backup_agent: string | null
          choice: string | null
          chosen_at: string | null
          chosen_by: string | null
          chosen_piece_id: string | null
          created_at: string
          drive_brief: Json | null
          drive_brief_status: string | null
          exception: string | null
          history: NonNullable<Json>
          id: string
          job_id: string | null
          kind: string
          lock_at: string
          locked_at: string | null
          maker: string | null
          options: NonNullable<Json>
          planned_at: string | null
          planned_by: string | null
          post_date: string
          project_id: string
          recommended_piece_id: string | null
          slot_no: number
          state: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          backup_agent?: string | null
          choice?: string | null
          chosen_at?: string | null
          chosen_by?: string | null
          chosen_piece_id?: string | null
          created_at?: string
          drive_brief?: Json | null
          drive_brief_status?: string | null
          exception?: string | null
          history?: NonNullable<Json>
          id?: string
          job_id?: string | null
          kind: string
          lock_at: string
          locked_at?: string | null
          maker?: string | null
          options?: NonNullable<Json>
          planned_at?: string | null
          planned_by?: string | null
          post_date: string
          project_id: string
          recommended_piece_id?: string | null
          slot_no?: number
          state?: string
          updated_at?: string
        }
        Update: {
          backup_agent?: string | null
          choice?: string | null
          chosen_at?: string | null
          chosen_by?: string | null
          chosen_piece_id?: string | null
          created_at?: string
          drive_brief?: Json | null
          drive_brief_status?: string | null
          exception?: string | null
          history?: NonNullable<Json>
          id?: string
          job_id?: string | null
          kind?: string
          lock_at?: string
          locked_at?: string | null
          maker?: string | null
          options?: NonNullable<Json>
          planned_at?: string | null
          planned_by?: string | null
          post_date?: string
          project_id?: string
          recommended_piece_id?: string | null
          slot_no?: number
          state?: string
          updated_at?: string
        }
        Relationships: []
      }
      content_sources: {
        Row: {
          created_at: string
          id: string
          parent_source_id: string | null
          project_id: string
          source_type: string
          status: string
          summary: string | null
          title: string
          updated_at: string
          url: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          parent_source_id?: string | null
          project_id: string
          source_type?: string
          status?: string
          summary?: string | null
          title: string
          updated_at?: string
          url?: string | null
          version?: number
        }
        Update: {
          created_at?: string
          id?: string
          parent_source_id?: string | null
          project_id?: string
          source_type?: string
          status?: string
          summary?: string | null
          title?: string
          updated_at?: string
          url?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "content_sources_parent_source_id_fkey"
            columns: ["parent_source_id"]
            isOneToOne: false
            referencedRelation: "content_sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_sources_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "content_sources_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "content_sources_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      content_templates: {
        Row: {
          created_at: string
          created_by: string | null
          default_tier: string
          description: string
          id: string
          project_id: string | null
          recipe: NonNullable<Json>
          slug: string
          status: string
          title: string
          updated_at: string
          validation_evidence: NonNullable<Json>
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          default_tier?: string
          description?: string
          id?: string
          project_id?: string | null
          recipe?: NonNullable<Json>
          slug: string
          status?: string
          title: string
          updated_at?: string
          validation_evidence?: NonNullable<Json>
          version?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          default_tier?: string
          description?: string
          id?: string
          project_id?: string | null
          recipe?: NonNullable<Json>
          slug?: string
          status?: string
          title?: string
          updated_at?: string
          validation_evidence?: NonNullable<Json>
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "content_templates_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "content_templates_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "content_templates_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      content360_webhook_events: {
        Row: {
          account_name: string | null
          body: Json | null
          body_sha256: string
          content360_post_id: string | null
          dedupe_key: string
          delivery_count: number
          error_text: string | null
          event: string | null
          headers: NonNullable<Json>
          id: string
          last_received_at: string
          platform: string | null
          post_url: string | null
          published_at: string | null
          raw_body: string | null
          raw_body_base64: string | null
          received_at: string
          scheduled_at: string | null
          signature_valid: boolean | null
        }
        ComputedFields: never
        Insert: {
          account_name?: string | null
          body?: Json | null
          body_sha256: string
          content360_post_id?: string | null
          dedupe_key: string
          delivery_count?: number
          error_text?: string | null
          event?: string | null
          headers?: NonNullable<Json>
          id?: string
          last_received_at?: string
          platform?: string | null
          post_url?: string | null
          published_at?: string | null
          raw_body?: string | null
          raw_body_base64?: string | null
          received_at?: string
          scheduled_at?: string | null
          signature_valid?: boolean | null
        }
        Update: {
          account_name?: string | null
          body?: Json | null
          body_sha256?: string
          content360_post_id?: string | null
          dedupe_key?: string
          delivery_count?: number
          error_text?: string | null
          event?: string | null
          headers?: NonNullable<Json>
          id?: string
          last_received_at?: string
          platform?: string | null
          post_url?: string | null
          published_at?: string | null
          raw_body?: string | null
          raw_body_base64?: string | null
          received_at?: string
          scheduled_at?: string | null
          signature_valid?: boolean | null
        }
        Relationships: []
      }
      context_calendar_entries: {
        Row: {
          category: string
          created_at: string
          fixed_date: string | null
          historical_relevance_score: number
          id: string
          is_active: boolean
          name: string
          notes: string | null
          recurrence_rule: string | null
          relevance_categories: string[]
          slug: string
          updated_at: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          fixed_date?: string | null
          historical_relevance_score?: number
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          recurrence_rule?: string | null
          relevance_categories?: string[]
          slug: string
          updated_at?: string
          venue_id?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          fixed_date?: string | null
          historical_relevance_score?: number
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          recurrence_rule?: string | null
          relevance_categories?: string[]
          slug?: string
          updated_at?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "context_calendar_entries_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "context_calendar_entries_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "context_calendar_entries_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      context_items: {
        Row: {
          created_at: string
          event_date: string
          id: string
          payload: NonNullable<Json>
          relevance_rationale: string | null
          relevance_score: number | null
          source_ref: string
          source_type: string
          updated_at: string
          valid_until: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_date: string
          id?: string
          payload?: NonNullable<Json>
          relevance_rationale?: string | null
          relevance_score?: number | null
          source_ref: string
          source_type: string
          updated_at?: string
          valid_until?: string | null
          venue_id: string
        }
        Update: {
          created_at?: string
          event_date?: string
          id?: string
          payload?: NonNullable<Json>
          relevance_rationale?: string | null
          relevance_score?: number | null
          source_ref?: string
          source_type?: string
          updated_at?: string
          valid_until?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "context_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "context_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "context_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      context_source_runs: {
        Row: {
          completed_at: string | null
          error_text: string | null
          id: string
          items_fetched: number
          source_type: string
          started_at: string
          status: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          error_text?: string | null
          id?: string
          items_fetched?: number
          source_type: string
          started_at?: string
          status?: string
          venue_id?: string | null
        }
        Update: {
          completed_at?: string | null
          error_text?: string | null
          id?: string
          items_fetched?: number
          source_type?: string
          started_at?: string
          status?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "context_source_runs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "context_source_runs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "context_source_runs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      crew_http_calls: {
        Row: {
          crew_key: string
          error: string | null
          request_id: number
          requested_at: string
          resolved_at: string | null
          status_code: number | null
          timed_out: boolean | null
        }
        ComputedFields: never
        Insert: {
          crew_key: string
          error?: string | null
          request_id: number
          requested_at?: string
          resolved_at?: string | null
          status_code?: number | null
          timed_out?: boolean | null
        }
        Update: {
          crew_key?: string
          error?: string | null
          request_id?: number
          requested_at?: string
          resolved_at?: string | null
          status_code?: number | null
          timed_out?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "crew_http_calls_crew_key_fkey"
            columns: ["crew_key"]
            isOneToOne: false
            referencedRelation: "crews"
            referencedColumns: ["key"]
          },
        ]
      }
      crew_runs: {
        Row: {
          created_at: string
          crew_key: string
          details: NonNullable<Json>
          done: string | null
          finished_at: string
          flagged: string | null
          id: string
          started_at: string | null
          status: string
          tried: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          crew_key: string
          details?: NonNullable<Json>
          done?: string | null
          finished_at?: string
          flagged?: string | null
          id?: string
          started_at?: string | null
          status: string
          tried?: string | null
        }
        Update: {
          created_at?: string
          crew_key?: string
          details?: NonNullable<Json>
          done?: string | null
          finished_at?: string
          flagged?: string | null
          id?: string
          started_at?: string | null
          status?: string
          tried?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crew_runs_crew_key_fkey"
            columns: ["crew_key"]
            isOneToOne: false
            referencedRelation: "crews"
            referencedColumns: ["key"]
          },
        ]
      }
      crews: {
        Row: {
          active: boolean
          calls_function: string | null
          created_at: string
          cron_jobname: string | null
          default_brand_ids: string[] | null
          key: string
          kind: string
          max_gap: string
          name: string
          report_to: string | null
          schedule_text: string
          sort_order: number
          trigger_id: string | null
          updated_at: string
          what_it_does: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          calls_function?: string | null
          created_at?: string
          cron_jobname?: string | null
          default_brand_ids?: string[] | null
          key: string
          kind: string
          max_gap: string
          name: string
          report_to?: string | null
          schedule_text: string
          sort_order?: number
          trigger_id?: string | null
          updated_at?: string
          what_it_does?: string | null
        }
        Update: {
          active?: boolean
          calls_function?: string | null
          created_at?: string
          cron_jobname?: string | null
          default_brand_ids?: string[] | null
          key?: string
          kind?: string
          max_gap?: string
          name?: string
          report_to?: string | null
          schedule_text?: string
          sort_order?: number
          trigger_id?: string | null
          updated_at?: string
          what_it_does?: string | null
        }
        Relationships: []
      }
      crm_companies: {
        Row: {
          archive_reason: string | null
          archived: boolean
          archived_at: string | null
          created_at: string
          created_by: string
          id: string
          industry: string | null
          linked_project_id: string | null
          name: string
          notes: string | null
          status: Database["public"]["Enums"]["crm_company_status"]
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          archive_reason?: string | null
          archived?: boolean
          archived_at?: string | null
          created_at?: string
          created_by?: string
          id?: string
          industry?: string | null
          linked_project_id?: string | null
          name: string
          notes?: string | null
          status?: Database["public"]["Enums"]["crm_company_status"]
          updated_at?: string
          website?: string | null
        }
        Update: {
          archive_reason?: string | null
          archived?: boolean
          archived_at?: string | null
          created_at?: string
          created_by?: string
          id?: string
          industry?: string | null
          linked_project_id?: string | null
          name?: string
          notes?: string | null
          status?: Database["public"]["Enums"]["crm_company_status"]
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_companies_linked_project_id_fkey"
            columns: ["linked_project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "crm_companies_linked_project_id_fkey"
            columns: ["linked_project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "crm_companies_linked_project_id_fkey"
            columns: ["linked_project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_contacts: {
        Row: {
          archive_reason: string | null
          archived: boolean
          archived_at: string | null
          company_id: string | null
          created_at: string
          created_by: string
          email: string | null
          first_name: string | null
          id: string
          is_primary: boolean
          last_name: string | null
          notes: string | null
          phone: string | null
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archive_reason?: string | null
          archived?: boolean
          archived_at?: string | null
          company_id?: string | null
          created_at?: string
          created_by?: string
          email?: string | null
          first_name?: string | null
          id?: string
          is_primary?: boolean
          last_name?: string | null
          notes?: string | null
          phone?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          archive_reason?: string | null
          archived?: boolean
          archived_at?: string | null
          company_id?: string | null
          created_at?: string
          created_by?: string
          email?: string | null
          first_name?: string | null
          id?: string
          is_primary?: boolean
          last_name?: string | null
          notes?: string | null
          phone?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_contacts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_deals: {
        Row: {
          archive_reason: string | null
          archived: boolean
          archived_at: string | null
          company_id: string
          created_at: string
          created_by: string
          currency: string
          expected_close: string | null
          id: string
          lost_at: string | null
          notes: string | null
          package_id: string | null
          sort_order: number
          stage: Database["public"]["Enums"]["crm_deal_stage"]
          title: string
          updated_at: string
          value: number | null
          won_at: string | null
        }
        ComputedFields: never
        Insert: {
          archive_reason?: string | null
          archived?: boolean
          archived_at?: string | null
          company_id: string
          created_at?: string
          created_by?: string
          currency?: string
          expected_close?: string | null
          id?: string
          lost_at?: string | null
          notes?: string | null
          package_id?: string | null
          sort_order?: number
          stage?: Database["public"]["Enums"]["crm_deal_stage"]
          title: string
          updated_at?: string
          value?: number | null
          won_at?: string | null
        }
        Update: {
          archive_reason?: string | null
          archived?: boolean
          archived_at?: string | null
          company_id?: string
          created_at?: string
          created_by?: string
          currency?: string
          expected_close?: string | null
          id?: string
          lost_at?: string | null
          notes?: string | null
          package_id?: string | null
          sort_order?: number
          stage?: Database["public"]["Enums"]["crm_deal_stage"]
          title?: string
          updated_at?: string
          value?: number | null
          won_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_deals_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_deals_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "service_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_interactions: {
        Row: {
          company_id: string
          contact_id: string | null
          created_at: string
          created_by: string
          deal_id: string | null
          follow_up_completed_at: string | null
          follow_up_date: string | null
          id: string
          occurred_at: string
          summary: string | null
          type: Database["public"]["Enums"]["crm_interaction_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          contact_id?: string | null
          created_at?: string
          created_by?: string
          deal_id?: string | null
          follow_up_completed_at?: string | null
          follow_up_date?: string | null
          id?: string
          occurred_at?: string
          summary?: string | null
          type?: Database["public"]["Enums"]["crm_interaction_type"]
          updated_at?: string
        }
        Update: {
          company_id?: string
          contact_id?: string | null
          created_at?: string
          created_by?: string
          deal_id?: string | null
          follow_up_completed_at?: string | null
          follow_up_date?: string | null
          id?: string
          occurred_at?: string
          summary?: string | null
          type?: Database["public"]["Enums"]["crm_interaction_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_interactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_interactions_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_interactions_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "crm_deals"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_lead_analyses: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          deal_id: string | null
          fetched_content: string | null
          id: string
          model: string | null
          priority: string | null
          recommendation_reason: string | null
          recommended_offer_id: string | null
          source_kind: string
          source_text: string | null
          source_url: string | null
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          created_by?: string | null
          deal_id?: string | null
          fetched_content?: string | null
          id?: string
          model?: string | null
          priority?: string | null
          recommendation_reason?: string | null
          recommended_offer_id?: string | null
          source_kind: string
          source_text?: string | null
          source_url?: string | null
          summary?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          deal_id?: string | null
          fetched_content?: string | null
          id?: string
          model?: string | null
          priority?: string | null
          recommendation_reason?: string | null
          recommended_offer_id?: string | null
          source_kind?: string
          source_text?: string | null
          source_url?: string | null
          summary?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_lead_analyses_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_lead_analyses_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "crm_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_lead_analyses_recommended_offer_id_fkey"
            columns: ["recommended_offer_id"]
            isOneToOne: false
            referencedRelation: "service_offers"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_outreach_drafts: {
        Row: {
          analysis_id: string
          channel: string
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          model: string | null
          offer_id: string | null
          opener: string | null
          sequence: NonNullable<Json>
          tone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          analysis_id: string
          channel: string
          company_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          model?: string | null
          offer_id?: string | null
          opener?: string | null
          sequence?: NonNullable<Json>
          tone?: string | null
          updated_at?: string
        }
        Update: {
          analysis_id?: string
          channel?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          model?: string | null
          offer_id?: string | null
          opener?: string | null
          sequence?: NonNullable<Json>
          tone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_outreach_drafts_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "crm_lead_analyses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_outreach_drafts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_outreach_drafts_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "service_offers"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_metrics: {
        Row: {
          airtable_synced: boolean | null
          avg_check: number | null
          avg_kds_time_mins: number | null
          avg_turn_time_mins: number | null
          bar_id: string
          bev_sales: number | null
          boh_hours: number | null
          comps: number | null
          comps_amount: number | null
          comps_pct: number | null
          date: string
          day_id: string | null
          discounts: number | null
          discounts_amount: number | null
          discounts_pct: number | null
          foh_hours: number | null
          food_sales: number | null
          gross_sales: number | null
          guests: number | null
          id: string
          kds_over_25_pct: number | null
          kds_over_25_tickets: number | null
          kds_total_tickets: number | null
          labor_cost: number | null
          labor_cost_total: number | null
          labor_hours: number | null
          labor_hours_total: number | null
          labor_pct: number | null
          labor_pct_actual: number | null
          last_synced_at: string | null
          net_sales: number | null
          orders_count: number | null
          overtime_hours: number | null
          overtime_pct: number | null
          refund_pct: number | null
          refunds: number | null
          refunds_amount: number | null
          refunds_count: number | null
          schedule_variance_hours: number | null
          scheduled_cost: number | null
          scheduled_hours: number | null
          source: string | null
          source_import_run_id: string | null
          source_toast_report_date: string | null
          splh: number | null
          synced_at: string | null
          ticket_time_avg_minutes: number | null
          ticket_time_over_20_pct: number | null
          tickets_count: number | null
          tip_data_missing: boolean
          tip_pct: number | null
          tips: number | null
          tips_amount: number | null
          transactions: number | null
          unpaid_amount: number | null
          unpaid_checks_count: number | null
          venue_id: string | null
          void_pct: number | null
          voids: number | null
          voids_amount: number | null
          voids_count: number | null
          worked_hours: number | null
        }
        ComputedFields: never
        Insert: {
          airtable_synced?: boolean | null
          avg_check?: number | null
          avg_kds_time_mins?: number | null
          avg_turn_time_mins?: number | null
          bar_id: string
          bev_sales?: number | null
          boh_hours?: number | null
          comps?: number | null
          comps_amount?: number | null
          comps_pct?: number | null
          date: string
          day_id?: string | null
          discounts?: number | null
          discounts_amount?: number | null
          discounts_pct?: number | null
          foh_hours?: number | null
          food_sales?: number | null
          gross_sales?: number | null
          guests?: number | null
          id?: string
          kds_over_25_pct?: number | null
          kds_over_25_tickets?: number | null
          kds_total_tickets?: number | null
          labor_cost?: number | null
          labor_cost_total?: number | null
          labor_hours?: number | null
          labor_hours_total?: number | null
          labor_pct?: number | null
          labor_pct_actual?: number | null
          last_synced_at?: string | null
          net_sales?: number | null
          orders_count?: number | null
          overtime_hours?: number | null
          overtime_pct?: number | null
          refund_pct?: number | null
          refunds?: number | null
          refunds_amount?: number | null
          refunds_count?: number | null
          schedule_variance_hours?: number | null
          scheduled_cost?: number | null
          scheduled_hours?: number | null
          source?: string | null
          source_import_run_id?: string | null
          source_toast_report_date?: string | null
          splh?: number | null
          synced_at?: string | null
          ticket_time_avg_minutes?: number | null
          ticket_time_over_20_pct?: number | null
          tickets_count?: number | null
          tip_data_missing?: boolean
          tip_pct?: number | null
          tips?: number | null
          tips_amount?: number | null
          transactions?: number | null
          unpaid_amount?: number | null
          unpaid_checks_count?: number | null
          venue_id?: string | null
          void_pct?: number | null
          voids?: number | null
          voids_amount?: number | null
          voids_count?: number | null
          worked_hours?: number | null
        }
        Update: {
          airtable_synced?: boolean | null
          avg_check?: number | null
          avg_kds_time_mins?: number | null
          avg_turn_time_mins?: number | null
          bar_id?: string
          bev_sales?: number | null
          boh_hours?: number | null
          comps?: number | null
          comps_amount?: number | null
          comps_pct?: number | null
          date?: string
          day_id?: string | null
          discounts?: number | null
          discounts_amount?: number | null
          discounts_pct?: number | null
          foh_hours?: number | null
          food_sales?: number | null
          gross_sales?: number | null
          guests?: number | null
          id?: string
          kds_over_25_pct?: number | null
          kds_over_25_tickets?: number | null
          kds_total_tickets?: number | null
          labor_cost?: number | null
          labor_cost_total?: number | null
          labor_hours?: number | null
          labor_hours_total?: number | null
          labor_pct?: number | null
          labor_pct_actual?: number | null
          last_synced_at?: string | null
          net_sales?: number | null
          orders_count?: number | null
          overtime_hours?: number | null
          overtime_pct?: number | null
          refund_pct?: number | null
          refunds?: number | null
          refunds_amount?: number | null
          refunds_count?: number | null
          schedule_variance_hours?: number | null
          scheduled_cost?: number | null
          scheduled_hours?: number | null
          source?: string | null
          source_import_run_id?: string | null
          source_toast_report_date?: string | null
          splh?: number | null
          synced_at?: string | null
          ticket_time_avg_minutes?: number | null
          ticket_time_over_20_pct?: number | null
          tickets_count?: number | null
          tip_data_missing?: boolean
          tip_pct?: number | null
          tips?: number | null
          tips_amount?: number | null
          transactions?: number | null
          unpaid_amount?: number | null
          unpaid_checks_count?: number | null
          venue_id?: string | null
          void_pct?: number | null
          voids?: number | null
          voids_amount?: number | null
          voids_count?: number | null
          worked_hours?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_metrics_day_id_fkey"
            columns: ["day_id"]
            isOneToOne: true
            referencedRelation: "days"
            referencedColumns: ["id"]
          },
        ]
      }
      days: {
        Row: {
          bar_id: string
          date: string
          day_id: string
          day_of_week: number
          holiday_name: string | null
          id: string
          is_holiday: boolean | null
          week_id: string
        }
        ComputedFields: never
        Insert: {
          bar_id: string
          date: string
          day_id: string
          day_of_week: number
          holiday_name?: string | null
          id?: string
          is_holiday?: boolean | null
          week_id: string
        }
        Update: {
          bar_id?: string
          date?: string
          day_id?: string
          day_of_week?: number
          holiday_name?: string | null
          id?: string
          is_holiday?: boolean | null
          week_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "days_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "days_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "days_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "days_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "days_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      doc_acknowledgements: {
        Row: {
          acknowledged: boolean
          acknowledged_at: string | null
          assigned_at: string
          assigned_by: string
          document_id: string
          due_date: string | null
          employee_id: string
          id: string
          notes: string | null
        }
        ComputedFields: never
        Insert: {
          acknowledged?: boolean
          acknowledged_at?: string | null
          assigned_at?: string
          assigned_by: string
          document_id: string
          due_date?: string | null
          employee_id: string
          id?: string
          notes?: string | null
        }
        Update: {
          acknowledged?: boolean
          acknowledged_at?: string | null
          assigned_at?: string
          assigned_by?: string
          document_id?: string
          due_date?: string | null
          employee_id?: string
          id?: string
          notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "doc_acknowledgements_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "knowledge_base"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "doc_acknowledgements_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      drink_mix_items: {
        Row: {
          comp_pour_cost_pct: number | null
          comp_price: number | null
          comp_qty: number | null
          comp_theoretical_profit: number | null
          comp_total_profit: number | null
          cost: number | null
          id: string
          period_end: string
          period_start: string
          plu: string
          qty_sold: number | null
          raw_header_hash: string | null
          recipe_name: string | null
          regular_pour_cost_pct: number | null
          regular_price: number | null
          regular_theoretical_profit: number | null
          regular_total_profit: number | null
          sales_2_pour_cost_pct: number | null
          sales_2_price: number | null
          sales_2_qty: number | null
          sales_2_theoretical_profit: number | null
          sales_2_total_profit: number | null
          source_file: string | null
          source_report_type: string
          spill_pour_cost_pct: number | null
          spill_price: number | null
          spill_qty: number | null
          spill_theoretical_profit: number | null
          spill_total_profit: number | null
          tax_discount_pct: number | null
          uploaded_at: string
          uploaded_by: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          comp_pour_cost_pct?: number | null
          comp_price?: number | null
          comp_qty?: number | null
          comp_theoretical_profit?: number | null
          comp_total_profit?: number | null
          cost?: number | null
          id?: string
          period_end: string
          period_start: string
          plu: string
          qty_sold?: number | null
          raw_header_hash?: string | null
          recipe_name?: string | null
          regular_pour_cost_pct?: number | null
          regular_price?: number | null
          regular_theoretical_profit?: number | null
          regular_total_profit?: number | null
          sales_2_pour_cost_pct?: number | null
          sales_2_price?: number | null
          sales_2_qty?: number | null
          sales_2_theoretical_profit?: number | null
          sales_2_total_profit?: number | null
          source_file?: string | null
          source_report_type?: string
          spill_pour_cost_pct?: number | null
          spill_price?: number | null
          spill_qty?: number | null
          spill_theoretical_profit?: number | null
          spill_total_profit?: number | null
          tax_discount_pct?: number | null
          uploaded_at?: string
          uploaded_by?: string | null
          venue_id: string
        }
        Update: {
          comp_pour_cost_pct?: number | null
          comp_price?: number | null
          comp_qty?: number | null
          comp_theoretical_profit?: number | null
          comp_total_profit?: number | null
          cost?: number | null
          id?: string
          period_end?: string
          period_start?: string
          plu?: string
          qty_sold?: number | null
          raw_header_hash?: string | null
          recipe_name?: string | null
          regular_pour_cost_pct?: number | null
          regular_price?: number | null
          regular_theoretical_profit?: number | null
          regular_total_profit?: number | null
          sales_2_pour_cost_pct?: number | null
          sales_2_price?: number | null
          sales_2_qty?: number | null
          sales_2_theoretical_profit?: number | null
          sales_2_total_profit?: number | null
          source_file?: string | null
          source_report_type?: string
          spill_pour_cost_pct?: number | null
          spill_price?: number | null
          spill_qty?: number | null
          spill_theoretical_profit?: number | null
          spill_total_profit?: number | null
          tax_discount_pct?: number | null
          uploaded_at?: string
          uploaded_by?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "drink_mix_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "drink_mix_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "drink_mix_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      email_suppressions: {
        Row: {
          created_at: string
          created_by: string | null
          email: string
          id: string
          project_id: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          email: string
          id?: string
          project_id: string
          reason?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          email?: string
          id?: string
          project_id?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_suppressions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "email_suppressions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "email_suppressions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_certifications: {
        Row: {
          cert_document_url: string | null
          cert_name: string | null
          cert_number: string | null
          cert_type: string | null
          created_at: string
          employee_id: string
          expiration_date: string | null
          id: string
          issue_date: string | null
          issuing_authority: string | null
          notes: string | null
          renewal_reminder_date: string | null
          renewal_reminder_sent: boolean | null
          verified: boolean | null
          verified_by: string | null
          verified_date: string | null
        }
        ComputedFields: never
        Insert: {
          cert_document_url?: string | null
          cert_name?: string | null
          cert_number?: string | null
          cert_type?: string | null
          created_at?: string
          employee_id: string
          expiration_date?: string | null
          id?: string
          issue_date?: string | null
          issuing_authority?: string | null
          notes?: string | null
          renewal_reminder_date?: string | null
          renewal_reminder_sent?: boolean | null
          verified?: boolean | null
          verified_by?: string | null
          verified_date?: string | null
        }
        Update: {
          cert_document_url?: string | null
          cert_name?: string | null
          cert_number?: string | null
          cert_type?: string | null
          created_at?: string
          employee_id?: string
          expiration_date?: string | null
          id?: string
          issue_date?: string | null
          issuing_authority?: string | null
          notes?: string | null
          renewal_reminder_date?: string | null
          renewal_reminder_sent?: boolean | null
          verified?: boolean | null
          verified_by?: string | null
          verified_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_certifications_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_incidents: {
        Row: {
          action_by: string | null
          action_taken: string | null
          action_type: Database["public"]["Enums"]["action_taken_type"] | null
          ai_action_recommendation: string | null
          ai_incident_summary: string | null
          ai_sentiment_analysis: string | null
          ai_severity_recommendation: string | null
          created_at: string
          description: string
          employee_id: string
          follow_up_date: string | null
          follow_up_needed: boolean | null
          guests_involved: boolean | null
          id: string
          incident_date: string
          incident_time: string | null
          incident_type: Database["public"]["Enums"]["incident_type"]
          outcome: string | null
          related_incident_id: string | null
          reported_by: string
          resolved: boolean | null
          severity: Database["public"]["Enums"]["severity_level"]
          updated_at: string
          venue_id: string
          week_id: string | null
          witnesses: string | null
        }
        ComputedFields: never
        Insert: {
          action_by?: string | null
          action_taken?: string | null
          action_type?: Database["public"]["Enums"]["action_taken_type"] | null
          ai_action_recommendation?: string | null
          ai_incident_summary?: string | null
          ai_sentiment_analysis?: string | null
          ai_severity_recommendation?: string | null
          created_at?: string
          description: string
          employee_id: string
          follow_up_date?: string | null
          follow_up_needed?: boolean | null
          guests_involved?: boolean | null
          id?: string
          incident_date: string
          incident_time?: string | null
          incident_type: Database["public"]["Enums"]["incident_type"]
          outcome?: string | null
          related_incident_id?: string | null
          reported_by: string
          resolved?: boolean | null
          severity: Database["public"]["Enums"]["severity_level"]
          updated_at?: string
          venue_id: string
          week_id?: string | null
          witnesses?: string | null
        }
        Update: {
          action_by?: string | null
          action_taken?: string | null
          action_type?: Database["public"]["Enums"]["action_taken_type"] | null
          ai_action_recommendation?: string | null
          ai_incident_summary?: string | null
          ai_sentiment_analysis?: string | null
          ai_severity_recommendation?: string | null
          created_at?: string
          description?: string
          employee_id?: string
          follow_up_date?: string | null
          follow_up_needed?: boolean | null
          guests_involved?: boolean | null
          id?: string
          incident_date?: string
          incident_time?: string | null
          incident_type?: Database["public"]["Enums"]["incident_type"]
          outcome?: string | null
          related_incident_id?: string | null
          reported_by?: string
          resolved?: boolean | null
          severity?: Database["public"]["Enums"]["severity_level"]
          updated_at?: string
          venue_id?: string
          week_id?: string | null
          witnesses?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_incidents_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_incidents_related_incident_id_fkey"
            columns: ["related_incident_id"]
            isOneToOne: false
            referencedRelation: "employee_incidents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_incidents_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "employee_incidents_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "employee_incidents_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_incidents_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "employee_incidents_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_performance_briefs: {
        Row: {
          bar_id: string
          generated_at: string
          is_quiet: boolean
          long_brief: string | null
          short_brief: string | null
          week_id: string
        }
        ComputedFields: never
        Insert: {
          bar_id: string
          generated_at?: string
          is_quiet?: boolean
          long_brief?: string | null
          short_brief?: string | null
          week_id: string
        }
        Update: {
          bar_id?: string
          generated_at?: string
          is_quiet?: boolean
          long_brief?: string | null
          short_brief?: string | null
          week_id?: string
        }
        Relationships: []
      }
      employee_profiles: {
        Row: {
          additional_venues: string[] | null
          can_approve_comps: boolean
          can_approve_voids: boolean
          created_at: string
          email: string | null
          employee_name: string
          employment_status: Database["public"]["Enums"]["employment_status"]
          employment_type: Database["public"]["Enums"]["employment_type"] | null
          exempt_reason: string | null
          first_name: string | null
          hire_date: string | null
          hourly_wage: number | null
          id: string
          is_active: boolean
          is_exempt: boolean
          is_manager: boolean
          is_vendor_account: boolean
          last_incident_date: string | null
          last_name: string | null
          last_shift_date: string | null
          last_synced_at: string | null
          match_method: string | null
          match_reviewed_at: string | null
          match_reviewed_by: string | null
          match_status: string | null
          notes: string | null
          phone: string | null
          preferred_name: string | null
          rehire_eligible: boolean | null
          role_primary: string | null
          role_secondary: string | null
          seven_shifts_department_ids: number[] | null
          seven_shifts_location_ids: number[] | null
          seven_shifts_role_ids: number[] | null
          sevenshifts_employee_id: string | null
          sevenshifts_punch_id: string | null
          sevenshifts_user_id_int: number | null
          source_systems: string[] | null
          termination_date: string | null
          termination_notes: string | null
          termination_reason:
            | Database["public"]["Enums"]["termination_reason"]
            | null
          toast_employee_guid: string | null
          toast_employee_id: string | null
          toast_external_employee_id: string | null
          toast_job_references: Json | null
          updated_at: string
          user_id: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          additional_venues?: string[] | null
          can_approve_comps?: boolean
          can_approve_voids?: boolean
          created_at?: string
          email?: string | null
          employee_name: string
          employment_status?: Database["public"]["Enums"]["employment_status"]
          employment_type?:
            | Database["public"]["Enums"]["employment_type"]
            | null
          exempt_reason?: string | null
          first_name?: string | null
          hire_date?: string | null
          hourly_wage?: number | null
          id?: string
          is_active?: boolean
          is_exempt?: boolean
          is_manager?: boolean
          is_vendor_account?: boolean
          last_incident_date?: string | null
          last_name?: string | null
          last_shift_date?: string | null
          last_synced_at?: string | null
          match_method?: string | null
          match_reviewed_at?: string | null
          match_reviewed_by?: string | null
          match_status?: string | null
          notes?: string | null
          phone?: string | null
          preferred_name?: string | null
          rehire_eligible?: boolean | null
          role_primary?: string | null
          role_secondary?: string | null
          seven_shifts_department_ids?: number[] | null
          seven_shifts_location_ids?: number[] | null
          seven_shifts_role_ids?: number[] | null
          sevenshifts_employee_id?: string | null
          sevenshifts_punch_id?: string | null
          sevenshifts_user_id_int?: number | null
          source_systems?: string[] | null
          termination_date?: string | null
          termination_notes?: string | null
          termination_reason?:
            | Database["public"]["Enums"]["termination_reason"]
            | null
          toast_employee_guid?: string | null
          toast_employee_id?: string | null
          toast_external_employee_id?: string | null
          toast_job_references?: Json | null
          updated_at?: string
          user_id?: string | null
          venue_id: string
        }
        Update: {
          additional_venues?: string[] | null
          can_approve_comps?: boolean
          can_approve_voids?: boolean
          created_at?: string
          email?: string | null
          employee_name?: string
          employment_status?: Database["public"]["Enums"]["employment_status"]
          employment_type?:
            | Database["public"]["Enums"]["employment_type"]
            | null
          exempt_reason?: string | null
          first_name?: string | null
          hire_date?: string | null
          hourly_wage?: number | null
          id?: string
          is_active?: boolean
          is_exempt?: boolean
          is_manager?: boolean
          is_vendor_account?: boolean
          last_incident_date?: string | null
          last_name?: string | null
          last_shift_date?: string | null
          last_synced_at?: string | null
          match_method?: string | null
          match_reviewed_at?: string | null
          match_reviewed_by?: string | null
          match_status?: string | null
          notes?: string | null
          phone?: string | null
          preferred_name?: string | null
          rehire_eligible?: boolean | null
          role_primary?: string | null
          role_secondary?: string | null
          seven_shifts_department_ids?: number[] | null
          seven_shifts_location_ids?: number[] | null
          seven_shifts_role_ids?: number[] | null
          sevenshifts_employee_id?: string | null
          sevenshifts_punch_id?: string | null
          sevenshifts_user_id_int?: number | null
          source_systems?: string[] | null
          termination_date?: string | null
          termination_notes?: string | null
          termination_reason?:
            | Database["public"]["Enums"]["termination_reason"]
            | null
          toast_employee_guid?: string | null
          toast_employee_id?: string | null
          toast_external_employee_id?: string | null
          toast_job_references?: Json | null
          updated_at?: string
          user_id?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_profiles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "employee_profiles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "employee_profiles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_reviews: {
        Row: {
          ai_development_recommendations: string | null
          ai_performance_risk_level: string | null
          ai_review_sentiment: string | null
          ai_summary: string | null
          areas_for_improvement: string | null
          created_at: string
          employee_id: string
          goals_for_next_period: string | null
          id: string
          overall_rating:
            | Database["public"]["Enums"]["performance_rating"]
            | null
          period_end: string | null
          period_start: string | null
          pip_required: boolean | null
          promotion_recommended: boolean | null
          raise_recommended: boolean | null
          review_date: string
          review_type: Database["public"]["Enums"]["review_type"]
          reviewer_id: string
          score_adaptability: number | null
          score_attendance: number | null
          score_communication: number | null
          score_customer_service: number | null
          score_initiative: number | null
          score_job_knowledge: number | null
          score_productivity: number | null
          score_punctuality: number | null
          score_quality_of_work: number | null
          score_teamwork: number | null
          strengths: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          ai_development_recommendations?: string | null
          ai_performance_risk_level?: string | null
          ai_review_sentiment?: string | null
          ai_summary?: string | null
          areas_for_improvement?: string | null
          created_at?: string
          employee_id: string
          goals_for_next_period?: string | null
          id?: string
          overall_rating?:
            | Database["public"]["Enums"]["performance_rating"]
            | null
          period_end?: string | null
          period_start?: string | null
          pip_required?: boolean | null
          promotion_recommended?: boolean | null
          raise_recommended?: boolean | null
          review_date: string
          review_type: Database["public"]["Enums"]["review_type"]
          reviewer_id: string
          score_adaptability?: number | null
          score_attendance?: number | null
          score_communication?: number | null
          score_customer_service?: number | null
          score_initiative?: number | null
          score_job_knowledge?: number | null
          score_productivity?: number | null
          score_punctuality?: number | null
          score_quality_of_work?: number | null
          score_teamwork?: number | null
          strengths?: string | null
          venue_id: string
        }
        Update: {
          ai_development_recommendations?: string | null
          ai_performance_risk_level?: string | null
          ai_review_sentiment?: string | null
          ai_summary?: string | null
          areas_for_improvement?: string | null
          created_at?: string
          employee_id?: string
          goals_for_next_period?: string | null
          id?: string
          overall_rating?:
            | Database["public"]["Enums"]["performance_rating"]
            | null
          period_end?: string | null
          period_start?: string | null
          pip_required?: boolean | null
          promotion_recommended?: boolean | null
          raise_recommended?: boolean | null
          review_date?: string
          review_type?: Database["public"]["Enums"]["review_type"]
          reviewer_id?: string
          score_adaptability?: number | null
          score_attendance?: number | null
          score_communication?: number | null
          score_customer_service?: number | null
          score_initiative?: number | null
          score_job_knowledge?: number | null
          score_productivity?: number | null
          score_punctuality?: number | null
          score_quality_of_work?: number | null
          score_teamwork?: number | null
          strengths?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_reviews_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_reviews_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "employee_reviews_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "employee_reviews_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_weekly_metrics: {
        Row: {
          break_violations: number | null
          callouts: number | null
          coaching_count: number | null
          comps_amount: number | null
          comps_count: number | null
          created_at: string
          employee_id: string
          guest_complaints: number | null
          guest_compliments: number | null
          hours_scheduled: number | null
          hours_worked: number | null
          id: string
          late_arrivals: number | null
          late_minutes_total: number | null
          net_sales: number | null
          no_shows: number | null
          overtime_hours: number | null
          recognition_count: number | null
          secret_shop_mention: boolean | null
          secret_shop_notes: string | null
          secret_shop_score: number | null
          shifts_scheduled: number | null
          shifts_worked: number | null
          tips_total: number | null
          transactions: number | null
          venue_id: string
          voids_amount: number | null
          voids_count: number | null
          week_id: string
        }
        ComputedFields: never
        Insert: {
          break_violations?: number | null
          callouts?: number | null
          coaching_count?: number | null
          comps_amount?: number | null
          comps_count?: number | null
          created_at?: string
          employee_id: string
          guest_complaints?: number | null
          guest_compliments?: number | null
          hours_scheduled?: number | null
          hours_worked?: number | null
          id?: string
          late_arrivals?: number | null
          late_minutes_total?: number | null
          net_sales?: number | null
          no_shows?: number | null
          overtime_hours?: number | null
          recognition_count?: number | null
          secret_shop_mention?: boolean | null
          secret_shop_notes?: string | null
          secret_shop_score?: number | null
          shifts_scheduled?: number | null
          shifts_worked?: number | null
          tips_total?: number | null
          transactions?: number | null
          venue_id: string
          voids_amount?: number | null
          voids_count?: number | null
          week_id: string
        }
        Update: {
          break_violations?: number | null
          callouts?: number | null
          coaching_count?: number | null
          comps_amount?: number | null
          comps_count?: number | null
          created_at?: string
          employee_id?: string
          guest_complaints?: number | null
          guest_compliments?: number | null
          hours_scheduled?: number | null
          hours_worked?: number | null
          id?: string
          late_arrivals?: number | null
          late_minutes_total?: number | null
          net_sales?: number | null
          no_shows?: number | null
          overtime_hours?: number | null
          recognition_count?: number | null
          secret_shop_mention?: boolean | null
          secret_shop_notes?: string | null
          secret_shop_score?: number | null
          shifts_scheduled?: number | null
          shifts_worked?: number | null
          tips_total?: number | null
          transactions?: number | null
          venue_id?: string
          voids_amount?: number | null
          voids_count?: number | null
          week_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_weekly_metrics_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_weekly_metrics_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "employee_weekly_metrics_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "employee_weekly_metrics_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_weekly_metrics_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "employee_weekly_metrics_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      finding_campaign_links: {
        Row: {
          attribution_tier: number
          campaign_id: string
          confidence: string
          created_at: string
          finding_id: string
          finding_type: string | null
          id: string
          notes: string | null
          outcome: string
          score_delta: number | null
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          attribution_tier: number
          campaign_id: string
          confidence: string
          created_at?: string
          finding_id: string
          finding_type?: string | null
          id?: string
          notes?: string | null
          outcome: string
          score_delta?: number | null
          updated_at?: string
          venue_id: string
        }
        Update: {
          attribution_tier?: number
          campaign_id?: string
          confidence?: string
          created_at?: string
          finding_id?: string
          finding_type?: string | null
          id?: string
          notes?: string | null
          outcome?: string
          score_delta?: number | null
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "finding_campaign_links_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "marketing_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finding_campaign_links_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "finding_campaign_links_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "finding_campaign_links_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      followup_sequence_runs: {
        Row: {
          created_at: string
          ended_at: string | null
          enrollment_snapshot: NonNullable<Json>
          fired_at: string
          id: string
          lead_id: string | null
          project_id: string
          queued_message_ids: string[]
          started_at: string
          status: string
          stop_reason: string | null
          subject_id: string
          subject_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ended_at?: string | null
          enrollment_snapshot?: NonNullable<Json>
          fired_at?: string
          id?: string
          lead_id?: string | null
          project_id: string
          queued_message_ids?: string[]
          started_at?: string
          status?: string
          stop_reason?: string | null
          subject_id: string
          subject_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          ended_at?: string | null
          enrollment_snapshot?: NonNullable<Json>
          fired_at?: string
          id?: string
          lead_id?: string | null
          project_id?: string
          queued_message_ids?: string[]
          started_at?: string
          status?: string
          stop_reason?: string | null
          subject_id?: string
          subject_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "followup_sequence_runs_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "inbound_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "followup_sequence_runs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "followup_sequence_runs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "followup_sequence_runs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      form_fields: {
        Row: {
          created_at: string
          field_type: Database["public"]["Enums"]["field_type"]
          id: string
          key: string
          label: string
          options_json: Json | null
          voice_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          field_type: Database["public"]["Enums"]["field_type"]
          id?: string
          key: string
          label: string
          options_json?: Json | null
          voice_enabled?: boolean
        }
        Update: {
          created_at?: string
          field_type?: Database["public"]["Enums"]["field_type"]
          id?: string
          key?: string
          label?: string
          options_json?: Json | null
          voice_enabled?: boolean
        }
        Relationships: []
      }
      foundation_audit_runs: {
        Row: {
          completed_at: string | null
          created_at: string
          duration_ms: number | null
          errors: number
          id: string
          inserted: number
          notes: string | null
          resolved: number
          skipped: number
          status: string
          summary: Json | null
          triggered_at: string
          triggered_by: string | null
          updated: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          duration_ms?: number | null
          errors?: number
          id?: string
          inserted?: number
          notes?: string | null
          resolved?: number
          skipped?: number
          status?: string
          summary?: Json | null
          triggered_at?: string
          triggered_by?: string | null
          updated?: number
          venue_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          duration_ms?: number | null
          errors?: number
          id?: string
          inserted?: number
          notes?: string | null
          resolved?: number
          skipped?: number
          status?: string
          summary?: Json | null
          triggered_at?: string
          triggered_by?: string | null
          updated?: number
          venue_id?: string
        }
        Relationships: []
      }
      foundation_category_templates: {
        Row: {
          category_key: string
          created_at: string
          description: string | null
          id: string
          label: string
          project_type: string
          sort_order: number
          updated_at: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          category_key: string
          created_at?: string
          description?: string | null
          id?: string
          label: string
          project_type: string
          sort_order?: number
          updated_at?: string
          weight?: number
        }
        Update: {
          category_key?: string
          created_at?: string
          description?: string | null
          id?: string
          label?: string
          project_type?: string
          sort_order?: number
          updated_at?: string
          weight?: number
        }
        Relationships: []
      }
      foundation_item_templates: {
        Row: {
          category_key: string
          confidence: number | null
          created_at: string
          description: string | null
          detection_signal: string
          est_dollars_90d: number | null
          est_hours: number | null
          id: string
          is_manual_only: boolean
          item_key: string
          label: string
          leverage: number | null
          project_type: string
          recommended_fix: string | null
          severity: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_key: string
          confidence?: number | null
          created_at?: string
          description?: string | null
          detection_signal?: string
          est_dollars_90d?: number | null
          est_hours?: number | null
          id?: string
          is_manual_only?: boolean
          item_key: string
          label: string
          leverage?: number | null
          project_type: string
          recommended_fix?: string | null
          severity?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category_key?: string
          confidence?: number | null
          created_at?: string
          description?: string | null
          detection_signal?: string
          est_dollars_90d?: number | null
          est_hours?: number | null
          id?: string
          is_manual_only?: boolean
          item_key?: string
          label?: string
          leverage?: number | null
          project_type?: string
          recommended_fix?: string | null
          severity?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      gbp_place_mappings: {
        Row: {
          consecutive_fetch_failures: number
          created_at: string
          last_resolve_error: string | null
          last_resolved_at: string | null
          manual_only: boolean
          place_id: string | null
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          consecutive_fetch_failures?: number
          created_at?: string
          last_resolve_error?: string | null
          last_resolved_at?: string | null
          manual_only?: boolean
          place_id?: string | null
          updated_at?: string
          venue_id: string
        }
        Update: {
          consecutive_fetch_failures?: number
          created_at?: string
          last_resolve_error?: string | null
          last_resolved_at?: string | null
          manual_only?: boolean
          place_id?: string | null
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gbp_place_mappings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "gbp_place_mappings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "gbp_place_mappings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      gbp_snapshots: {
        Row: {
          attributes: Json | null
          captured_at: string
          created_at: string
          created_by: string | null
          description: string | null
          fetch_error: string | null
          gbp_address: string | null
          gbp_name: string | null
          gbp_phone: string | null
          holiday_hours_set: boolean | null
          hours_complete: boolean | null
          id: string
          last_photo_at: string | null
          last_post_at: string | null
          last_qa_answered_at: string | null
          last_review_response_at: string | null
          nap_match_address: boolean | null
          nap_match_name: boolean | null
          nap_match_phone: boolean | null
          photo_count: number | null
          post_count: number | null
          primary_category: string | null
          qa_total: number | null
          qa_unanswered: number | null
          raw: Json | null
          review_response_rate_30d: number | null
          scope: string
          secondary_categories: string[] | null
          service_area_set: boolean | null
          service_options: Json | null
          source: string
          source_kind: string | null
          venue_id: string
          verified: boolean | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          attributes?: Json | null
          captured_at?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          fetch_error?: string | null
          gbp_address?: string | null
          gbp_name?: string | null
          gbp_phone?: string | null
          holiday_hours_set?: boolean | null
          hours_complete?: boolean | null
          id?: string
          last_photo_at?: string | null
          last_post_at?: string | null
          last_qa_answered_at?: string | null
          last_review_response_at?: string | null
          nap_match_address?: boolean | null
          nap_match_name?: boolean | null
          nap_match_phone?: boolean | null
          photo_count?: number | null
          post_count?: number | null
          primary_category?: string | null
          qa_total?: number | null
          qa_unanswered?: number | null
          raw?: Json | null
          review_response_rate_30d?: number | null
          scope: string
          secondary_categories?: string[] | null
          service_area_set?: boolean | null
          service_options?: Json | null
          source: string
          source_kind?: string | null
          venue_id: string
          verified?: boolean | null
          website?: string | null
        }
        Update: {
          attributes?: Json | null
          captured_at?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          fetch_error?: string | null
          gbp_address?: string | null
          gbp_name?: string | null
          gbp_phone?: string | null
          holiday_hours_set?: boolean | null
          hours_complete?: boolean | null
          id?: string
          last_photo_at?: string | null
          last_post_at?: string | null
          last_qa_answered_at?: string | null
          last_review_response_at?: string | null
          nap_match_address?: boolean | null
          nap_match_name?: boolean | null
          nap_match_phone?: boolean | null
          photo_count?: number | null
          post_count?: number | null
          primary_category?: string | null
          qa_total?: number | null
          qa_unanswered?: number | null
          raw?: Json | null
          review_response_rate_30d?: number | null
          scope?: string
          secondary_categories?: string[] | null
          service_area_set?: boolean | null
          service_options?: Json | null
          source?: string
          source_kind?: string | null
          venue_id?: string
          verified?: boolean | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gbp_snapshots_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "gbp_snapshots_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "gbp_snapshots_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      ghl_sync: {
        Row: {
          ghl_contact_id: string | null
          ghl_location_id: string
          ghl_opportunity_id: string | null
          id: string
          note: string | null
          source: string
          source_id: string
          status: string
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          ghl_contact_id?: string | null
          ghl_location_id: string
          ghl_opportunity_id?: string | null
          id?: string
          note?: string | null
          source: string
          source_id: string
          status?: string
          synced_at?: string
        }
        Update: {
          ghl_contact_id?: string | null
          ghl_location_id?: string
          ghl_opportunity_id?: string | null
          id?: string
          note?: string | null
          source?: string
          source_id?: string
          status?: string
          synced_at?: string
        }
        Relationships: []
      }
      gm_logs: {
        Row: {
          asana_comment_gid: string | null
          asana_source_id: string | null
          asana_source_label: string | null
          asana_task_gid: string | null
          author_name: string | null
          bar_id: string
          broken_items: Json | null
          cash_handling_notes: string | null
          challenges_and_concerns: string | null
          cleanliness_notes: string | null
          closing_manager: string | null
          coaching_corrections: Json | null
          coaching_given: string | null
          comment_created_at: string | null
          content_captured: boolean | null
          content_notes: string | null
          created_at: string
          date: string
          day_id: string | null
          day_rating: number | null
          expected_close_time: string | null
          for_chad: string | null
          gm_on_duty: string | null
          guest_complaints: Json | null
          guest_compliments: Json | null
          guest_vibe: string | null
          id: string
          incidents: string | null
          inventory_issues: string | null
          is_draft: boolean
          is_parsed: boolean
          items_86d: Json | null
          low_stock_watchlist: Json | null
          maintenance_completed: string | null
          maintenance_pending: string | null
          marketing_activities: string | null
          new_problems: Json | null
          notable_guest_interactions: string | null
          opening_manager: string | null
          orders_placed: string | null
          overall_shift_summary: string | null
          pacing: string | null
          parse_error: string | null
          parsed_at: string | null
          prep_issues: string | null
          raw_text: string | null
          recognition_given: string | null
          review_responses: string | null
          safety_concerns: Json | null
          schedule_changes: string | null
          security_incidents: string | null
          staff_highlights: Json | null
          staff_performance_notes: string | null
          staffing_issues: string | null
          submitted_by: string | null
          summary_notes: string | null
          team_energy: string | null
          tomorrow_events: string | null
          tomorrow_focus: string | null
          tomorrow_staffing_notes: string | null
          training_needs: Json | null
          updated_at: string
          vendor_visits: string | null
          venue_id: string | null
          vip_visits: string | null
          vips_regulars: Json | null
          waste_comps: string | null
          waste_notes: string | null
          week_id: string | null
          week_rating_enum: string | null
          wins: string | null
        }
        ComputedFields: never
        Insert: {
          asana_comment_gid?: string | null
          asana_source_id?: string | null
          asana_source_label?: string | null
          asana_task_gid?: string | null
          author_name?: string | null
          bar_id: string
          broken_items?: Json | null
          cash_handling_notes?: string | null
          challenges_and_concerns?: string | null
          cleanliness_notes?: string | null
          closing_manager?: string | null
          coaching_corrections?: Json | null
          coaching_given?: string | null
          comment_created_at?: string | null
          content_captured?: boolean | null
          content_notes?: string | null
          created_at?: string
          date: string
          day_id?: string | null
          day_rating?: number | null
          expected_close_time?: string | null
          for_chad?: string | null
          gm_on_duty?: string | null
          guest_complaints?: Json | null
          guest_compliments?: Json | null
          guest_vibe?: string | null
          id?: string
          incidents?: string | null
          inventory_issues?: string | null
          is_draft?: boolean
          is_parsed?: boolean
          items_86d?: Json | null
          low_stock_watchlist?: Json | null
          maintenance_completed?: string | null
          maintenance_pending?: string | null
          marketing_activities?: string | null
          new_problems?: Json | null
          notable_guest_interactions?: string | null
          opening_manager?: string | null
          orders_placed?: string | null
          overall_shift_summary?: string | null
          pacing?: string | null
          parse_error?: string | null
          parsed_at?: string | null
          prep_issues?: string | null
          raw_text?: string | null
          recognition_given?: string | null
          review_responses?: string | null
          safety_concerns?: Json | null
          schedule_changes?: string | null
          security_incidents?: string | null
          staff_highlights?: Json | null
          staff_performance_notes?: string | null
          staffing_issues?: string | null
          submitted_by?: string | null
          summary_notes?: string | null
          team_energy?: string | null
          tomorrow_events?: string | null
          tomorrow_focus?: string | null
          tomorrow_staffing_notes?: string | null
          training_needs?: Json | null
          updated_at?: string
          vendor_visits?: string | null
          venue_id?: string | null
          vip_visits?: string | null
          vips_regulars?: Json | null
          waste_comps?: string | null
          waste_notes?: string | null
          week_id?: string | null
          week_rating_enum?: string | null
          wins?: string | null
        }
        Update: {
          asana_comment_gid?: string | null
          asana_source_id?: string | null
          asana_source_label?: string | null
          asana_task_gid?: string | null
          author_name?: string | null
          bar_id?: string
          broken_items?: Json | null
          cash_handling_notes?: string | null
          challenges_and_concerns?: string | null
          cleanliness_notes?: string | null
          closing_manager?: string | null
          coaching_corrections?: Json | null
          coaching_given?: string | null
          comment_created_at?: string | null
          content_captured?: boolean | null
          content_notes?: string | null
          created_at?: string
          date?: string
          day_id?: string | null
          day_rating?: number | null
          expected_close_time?: string | null
          for_chad?: string | null
          gm_on_duty?: string | null
          guest_complaints?: Json | null
          guest_compliments?: Json | null
          guest_vibe?: string | null
          id?: string
          incidents?: string | null
          inventory_issues?: string | null
          is_draft?: boolean
          is_parsed?: boolean
          items_86d?: Json | null
          low_stock_watchlist?: Json | null
          maintenance_completed?: string | null
          maintenance_pending?: string | null
          marketing_activities?: string | null
          new_problems?: Json | null
          notable_guest_interactions?: string | null
          opening_manager?: string | null
          orders_placed?: string | null
          overall_shift_summary?: string | null
          pacing?: string | null
          parse_error?: string | null
          parsed_at?: string | null
          prep_issues?: string | null
          raw_text?: string | null
          recognition_given?: string | null
          review_responses?: string | null
          safety_concerns?: Json | null
          schedule_changes?: string | null
          security_incidents?: string | null
          staff_highlights?: Json | null
          staff_performance_notes?: string | null
          staffing_issues?: string | null
          submitted_by?: string | null
          summary_notes?: string | null
          team_energy?: string | null
          tomorrow_events?: string | null
          tomorrow_focus?: string | null
          tomorrow_staffing_notes?: string | null
          training_needs?: Json | null
          updated_at?: string
          vendor_visits?: string | null
          venue_id?: string | null
          vip_visits?: string | null
          vips_regulars?: Json | null
          waste_comps?: string | null
          waste_notes?: string | null
          week_id?: string | null
          week_rating_enum?: string | null
          wins?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gm_logs_asana_source_id_fkey"
            columns: ["asana_source_id"]
            isOneToOne: false
            referencedRelation: "venue_asana_log_sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gm_logs_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "gm_logs_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "gm_logs_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gm_logs_day_id_fkey"
            columns: ["day_id"]
            isOneToOne: false
            referencedRelation: "days"
            referencedColumns: ["id"]
          },
        ]
      }
      google_reviews: {
        Row: {
          author_name: string | null
          bar_id: string
          created_at: string | null
          id: string
          publish_time: string | null
          rating: number
          review_hash: string
          review_text: string | null
          snapshot_date: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string | null
          bar_id: string
          created_at?: string | null
          id?: string
          publish_time?: string | null
          rating: number
          review_hash: string
          review_text?: string | null
          snapshot_date: string
        }
        Update: {
          author_name?: string | null
          bar_id?: string
          created_at?: string | null
          id?: string
          publish_time?: string | null
          rating?: number
          review_hash?: string
          review_text?: string | null
          snapshot_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "google_reviews_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "google_reviews_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "google_reviews_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_action_pack_assets: {
        Row: {
          approval: string
          approval_assignee_id: string | null
          approval_due_date: string | null
          approval_notes: string | null
          body: string
          created_at: string
          edited_at: string | null
          edited_by: string | null
          finding_id: string
          finding_type: string
          id: string
          kind: string
          linked_campaign_id: string | null
          meta: NonNullable<Json>
          pack_id: string
          regeneration_count: number
          status: string
          title: string
          variant: number | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          approval?: string
          approval_assignee_id?: string | null
          approval_due_date?: string | null
          approval_notes?: string | null
          body?: string
          created_at?: string
          edited_at?: string | null
          edited_by?: string | null
          finding_id: string
          finding_type: string
          id?: string
          kind: string
          linked_campaign_id?: string | null
          meta?: NonNullable<Json>
          pack_id: string
          regeneration_count?: number
          status?: string
          title: string
          variant?: number | null
          venue_id: string
        }
        Update: {
          approval?: string
          approval_assignee_id?: string | null
          approval_due_date?: string | null
          approval_notes?: string | null
          body?: string
          created_at?: string
          edited_at?: string | null
          edited_by?: string | null
          finding_id?: string
          finding_type?: string
          id?: string
          kind?: string
          linked_campaign_id?: string | null
          meta?: NonNullable<Json>
          pack_id?: string
          regeneration_count?: number
          status?: string
          title?: string
          variant?: number | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_action_pack_assets_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "growth_action_packs"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_action_pack_audit: {
        Row: {
          actor_service: string | null
          actor_user_id: string | null
          asset_id: string | null
          created_at: string
          event: string
          id: string
          new_value: Json | null
          pack_id: string | null
          previous_value: Json | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          actor_service?: string | null
          actor_user_id?: string | null
          asset_id?: string | null
          created_at?: string
          event: string
          id?: string
          new_value?: Json | null
          pack_id?: string | null
          previous_value?: Json | null
          venue_id: string
        }
        Update: {
          actor_service?: string | null
          actor_user_id?: string | null
          asset_id?: string | null
          created_at?: string
          event?: string
          id?: string
          new_value?: Json | null
          pack_id?: string | null
          previous_value?: Json | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_action_pack_audit_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "growth_action_pack_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "growth_action_pack_audit_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "growth_action_packs"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_action_packs: {
        Row: {
          ad_hoc_brief: string | null
          ad_hoc_category: string | null
          brand_voice: string
          campaign_id: string | null
          context_kind: string
          created_at: string
          engine_model: string | null
          finding_id: string | null
          generated_at: string
          generated_by: string | null
          id: string
          metadata: NonNullable<Json>
          source: string
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          ad_hoc_brief?: string | null
          ad_hoc_category?: string | null
          brand_voice?: string
          campaign_id?: string | null
          context_kind: string
          created_at?: string
          engine_model?: string | null
          finding_id?: string | null
          generated_at?: string
          generated_by?: string | null
          id?: string
          metadata?: NonNullable<Json>
          source?: string
          updated_at?: string
          venue_id: string
        }
        Update: {
          ad_hoc_brief?: string | null
          ad_hoc_category?: string | null
          brand_voice?: string
          campaign_id?: string | null
          context_kind?: string
          created_at?: string
          engine_model?: string | null
          finding_id?: string | null
          generated_at?: string
          generated_by?: string | null
          id?: string
          metadata?: NonNullable<Json>
          source?: string
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_action_packs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "growth_action_packs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "growth_action_packs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_audit_runs: {
        Row: {
          completed_at: string | null
          duration_ms: number | null
          id: string
          notes: string | null
          status: string
          summary: NonNullable<Json>
          triggered_at: string
          triggered_by: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          duration_ms?: number | null
          id?: string
          notes?: string | null
          status?: string
          summary?: NonNullable<Json>
          triggered_at?: string
          triggered_by?: string | null
          venue_id: string
        }
        Update: {
          completed_at?: string | null
          duration_ms?: number | null
          id?: string
          notes?: string | null
          status?: string
          summary?: NonNullable<Json>
          triggered_at?: string
          triggered_by?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_audit_runs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "growth_audit_runs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "growth_audit_runs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_finding_status_audit: {
        Row: {
          actor_service: string | null
          actor_user_id: string | null
          created_at: string
          finding_id: string
          id: string
          new_status: string
          previous_status: string | null
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          actor_service?: string | null
          actor_user_id?: string | null
          created_at?: string
          finding_id: string
          id?: string
          new_status: string
          previous_status?: string | null
          reason?: string | null
        }
        Update: {
          actor_service?: string | null
          actor_user_id?: string | null
          created_at?: string
          finding_id?: string
          id?: string
          new_status?: string
          previous_status?: string | null
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "growth_finding_status_audit_finding_id_fkey"
            columns: ["finding_id"]
            isOneToOne: false
            referencedRelation: "growth_findings"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_finding_types: {
        Row: {
          action_pack_blueprint: NonNullable<Json>
          created_at: string
          default_category: string
          default_traffic_driving: boolean
          diagnosis_pattern: string
          evidence_hints: NonNullable<Json>
          is_active: boolean
          label: string
          recommended_action_pattern: string
          type_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_pack_blueprint?: NonNullable<Json>
          created_at?: string
          default_category: string
          default_traffic_driving?: boolean
          diagnosis_pattern?: string
          evidence_hints?: NonNullable<Json>
          is_active?: boolean
          label: string
          recommended_action_pattern?: string
          type_id: string
          updated_at?: string
        }
        Update: {
          action_pack_blueprint?: NonNullable<Json>
          created_at?: string
          default_category?: string
          default_traffic_driving?: boolean
          diagnosis_pattern?: string
          evidence_hints?: NonNullable<Json>
          is_active?: boolean
          label?: string
          recommended_action_pattern?: string
          type_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      growth_findings: {
        Row: {
          action_pack_id: string | null
          campaign_id: string | null
          category: string
          confidence: number
          created_at: string
          diagnosis: string
          dismiss_reason: string | null
          ease: number
          evidence: NonNullable<Json>
          first_detected_at: string
          gate_reason: string | null
          id: string
          is_traffic_driving: boolean
          last_seen_at: string
          metadata: NonNullable<Json>
          operational_risk: number
          outcome: string | null
          override_active: boolean
          override_reason: string | null
          priority_score: number
          recommended_action: string
          resolved_at: string | null
          revenue_upside: number
          severity: string
          signal_key: string
          snoozed_until: string | null
          status: string
          title: string
          type_id: string
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          action_pack_id?: string | null
          campaign_id?: string | null
          category: string
          confidence?: number
          created_at?: string
          diagnosis?: string
          dismiss_reason?: string | null
          ease?: number
          evidence?: NonNullable<Json>
          first_detected_at?: string
          gate_reason?: string | null
          id?: string
          is_traffic_driving?: boolean
          last_seen_at?: string
          metadata?: NonNullable<Json>
          operational_risk?: number
          outcome?: string | null
          override_active?: boolean
          override_reason?: string | null
          priority_score?: number
          recommended_action?: string
          resolved_at?: string | null
          revenue_upside?: number
          severity: string
          signal_key: string
          snoozed_until?: string | null
          status?: string
          title: string
          type_id: string
          updated_at?: string
          venue_id: string
        }
        Update: {
          action_pack_id?: string | null
          campaign_id?: string | null
          category?: string
          confidence?: number
          created_at?: string
          diagnosis?: string
          dismiss_reason?: string | null
          ease?: number
          evidence?: NonNullable<Json>
          first_detected_at?: string
          gate_reason?: string | null
          id?: string
          is_traffic_driving?: boolean
          last_seen_at?: string
          metadata?: NonNullable<Json>
          operational_risk?: number
          outcome?: string | null
          override_active?: boolean
          override_reason?: string | null
          priority_score?: number
          recommended_action?: string
          resolved_at?: string | null
          revenue_upside?: number
          severity?: string
          signal_key?: string
          snoozed_until?: string | null
          status?: string
          title?: string
          type_id?: string
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_findings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "growth_findings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "growth_findings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_score_snapshots: {
        Row: {
          audit_run_id: string | null
          category_scores: NonNullable<Json>
          created_at: string
          data_confidence: NonNullable<Json>
          findings_critical_count: number
          findings_high_count: number
          findings_open_count: number
          growth_score: number | null
          id: string
          opportunity_dollars_monthly: number | null
          ops_gate: string | null
          snapshot_date: string
          source: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          audit_run_id?: string | null
          category_scores?: NonNullable<Json>
          created_at?: string
          data_confidence?: NonNullable<Json>
          findings_critical_count?: number
          findings_high_count?: number
          findings_open_count?: number
          growth_score?: number | null
          id?: string
          opportunity_dollars_monthly?: number | null
          ops_gate?: string | null
          snapshot_date: string
          source?: string
          venue_id: string
        }
        Update: {
          audit_run_id?: string | null
          category_scores?: NonNullable<Json>
          created_at?: string
          data_confidence?: NonNullable<Json>
          findings_critical_count?: number
          findings_high_count?: number
          findings_open_count?: number
          growth_score?: number | null
          id?: string
          opportunity_dollars_monthly?: number | null
          ops_gate?: string | null
          snapshot_date?: string
          source?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_score_snapshots_audit_run_id_fkey"
            columns: ["audit_run_id"]
            isOneToOne: false
            referencedRelation: "growth_audit_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "growth_score_snapshots_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "growth_score_snapshots_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "growth_score_snapshots_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      hq_edge_job_tokens: {
        Row: {
          created_at: string
          function_name: string
          secret_id: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          function_name: string
          secret_id: string
          token_hash: string
        }
        Update: {
          created_at?: string
          function_name?: string
          secret_id?: string
          token_hash?: string
        }
        Relationships: []
      }
      hq_external_metric_mappings: {
        Row: {
          account_ref: string
          currency: string | null
          enabled: boolean
          id: string
          kpi_key: string
          mapping_version: number
          measurement_kind: string
          pillar_key: string
          project_id: string
          provider: string
          source_ref: string
          verification_ref: string
          verified_actor: string
          verified_at: string
          verified_by: string | null
          window_basis: string
        }
        ComputedFields: never
        Insert: {
          account_ref: string
          currency?: string | null
          enabled?: boolean
          id?: string
          kpi_key: string
          mapping_version?: number
          measurement_kind: string
          pillar_key: string
          project_id: string
          provider: string
          source_ref: string
          verification_ref: string
          verified_actor: string
          verified_at: string
          verified_by?: string | null
          window_basis: string
        }
        Update: {
          account_ref?: string
          currency?: string | null
          enabled?: boolean
          id?: string
          kpi_key?: string
          mapping_version?: number
          measurement_kind?: string
          pillar_key?: string
          project_id?: string
          provider?: string
          source_ref?: string
          verification_ref?: string
          verified_actor?: string
          verified_at?: string
          verified_by?: string | null
          window_basis?: string
        }
        Relationships: [
          {
            foreignKeyName: "hq_external_metric_mappings_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "hq_external_metric_mappings_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "hq_external_metric_mappings_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      hq_external_observations: {
        Row: {
          accepted_at: string
          accepted_by: string | null
          actual: number
          evidence: NonNullable<Json>
          id: string
          idempotency_key: string
          mapping_id: string
          mapping_version: number
          observed_at: string
          receipt_ref: string
          request_payload: NonNullable<Json>
          result: NonNullable<Json>
          status: string
          week_start: string
          window_end: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          accepted_by?: string | null
          actual: number
          evidence: NonNullable<Json>
          id?: string
          idempotency_key: string
          mapping_id: string
          mapping_version: number
          observed_at: string
          receipt_ref: string
          request_payload: NonNullable<Json>
          result?: NonNullable<Json>
          status: string
          week_start: string
          window_end: string
          window_start: string
        }
        Update: {
          accepted_at?: string
          accepted_by?: string | null
          actual?: number
          evidence?: NonNullable<Json>
          id?: string
          idempotency_key?: string
          mapping_id?: string
          mapping_version?: number
          observed_at?: string
          receipt_ref?: string
          request_payload?: NonNullable<Json>
          result?: NonNullable<Json>
          status?: string
          week_start?: string
          window_end?: string
          window_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "hq_external_observations_mapping_id_fkey"
            columns: ["mapping_id"]
            isOneToOne: false
            referencedRelation: "hq_external_metric_mappings"
            referencedColumns: ["id"]
          },
        ]
      }
      hq_number_collector_checks: {
        Row: {
          actual: number | null
          coverage: NonNullable<Json>
          kpi_key: string
          measurement_kind: string | null
          pillar_key: string
          project_id: string
          reason: string | null
          run_id: string
          source_provider: string | null
          source_ref: string | null
          status: string
          value_week_start: string | null
        }
        ComputedFields: never
        Insert: {
          actual?: number | null
          coverage?: NonNullable<Json>
          kpi_key: string
          measurement_kind?: string | null
          pillar_key: string
          project_id: string
          reason?: string | null
          run_id: string
          source_provider?: string | null
          source_ref?: string | null
          status: string
          value_week_start?: string | null
        }
        Update: {
          actual?: number | null
          coverage?: NonNullable<Json>
          kpi_key?: string
          measurement_kind?: string | null
          pillar_key?: string
          project_id?: string
          reason?: string | null
          run_id?: string
          source_provider?: string | null
          source_ref?: string | null
          status?: string
          value_week_start?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hq_number_collector_checks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "hq_number_collector_checks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "hq_number_collector_checks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hq_number_collector_checks_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "hq_number_collector_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      hq_number_collector_runs: {
        Row: {
          collector_version: string
          finished_at: string | null
          id: string
          observed_at: string
          period_complete: boolean
          reporting_timezone: string
          run_key: string
          started_at: string
          status: string
          summary: NonNullable<Json>
          triggered_by: string | null
          week_start: string
          window_end: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          collector_version?: string
          finished_at?: string | null
          id?: string
          observed_at: string
          period_complete: boolean
          reporting_timezone?: string
          run_key: string
          started_at?: string
          status: string
          summary?: NonNullable<Json>
          triggered_by?: string | null
          week_start: string
          window_end: string
          window_start: string
        }
        Update: {
          collector_version?: string
          finished_at?: string | null
          id?: string
          observed_at?: string
          period_complete?: boolean
          reporting_timezone?: string
          run_key?: string
          started_at?: string
          status?: string
          summary?: NonNullable<Json>
          triggered_by?: string | null
          week_start?: string
          window_end?: string
          window_start?: string
        }
        Relationships: []
      }
      hq_public_rate_limits: {
        Row: {
          bucket_key: string
          expires_at: string
          hits: number
          scope: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          bucket_key: string
          expires_at: string
          hits: number
          scope: string
          window_start: string
        }
        Update: {
          bucket_key?: string
          expires_at?: string
          hits?: number
          scope?: string
          window_start?: string
        }
        Relationships: []
      }
      hq_worker_checkpoints: {
        Row: {
          job_key: string
          lease_token: string | null
          leased_until: string | null
          state: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          job_key: string
          lease_token?: string | null
          leased_until?: string | null
          state?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          job_key?: string
          lease_token?: string | null
          leased_until?: string | null
          state?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      inbound_emails: {
        Row: {
          attachments: Json | null
          created_at: string
          forward_attempts: number
          forward_first_attempt_at: string | null
          forward_next_attempt_at: string | null
          forwarded_at: string | null
          forwarded_error: string | null
          from_email: string | null
          from_name: string | null
          html_body: string | null
          id: string
          lead_id: string | null
          raw: Json | null
          read_at: string | null
          received_at: string | null
          resend_email_id: string | null
          subject: string | null
          text_body: string | null
          to_email: string | null
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          created_at?: string
          forward_attempts?: number
          forward_first_attempt_at?: string | null
          forward_next_attempt_at?: string | null
          forwarded_at?: string | null
          forwarded_error?: string | null
          from_email?: string | null
          from_name?: string | null
          html_body?: string | null
          id?: string
          lead_id?: string | null
          raw?: Json | null
          read_at?: string | null
          received_at?: string | null
          resend_email_id?: string | null
          subject?: string | null
          text_body?: string | null
          to_email?: string | null
        }
        Update: {
          attachments?: Json | null
          created_at?: string
          forward_attempts?: number
          forward_first_attempt_at?: string | null
          forward_next_attempt_at?: string | null
          forwarded_at?: string | null
          forwarded_error?: string | null
          from_email?: string | null
          from_name?: string | null
          html_body?: string | null
          id?: string
          lead_id?: string | null
          raw?: Json | null
          read_at?: string | null
          received_at?: string | null
          resend_email_id?: string | null
          subject?: string | null
          text_body?: string | null
          to_email?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inbound_emails_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "inbound_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      inbound_leads: {
        Row: {
          automation_status: string | null
          business_name: string | null
          captured_for_project_id: string | null
          conversation_channel: string | null
          created_at: string
          email: string | null
          first_response_at: string | null
          id: string
          is_ready: boolean
          message: string | null
          name: string
          not_ready_reason: string | null
          opted_out_at: string | null
          owner_notified_at: string | null
          owner_notify_attempted_at: string | null
          owner_notify_error: string | null
          phone: string | null
          project_type: string | null
          promoted_company_id: string | null
          promoted_venue_id: string | null
          qualifier_data: NonNullable<Json>
          route_to: string
          source: string | null
          status: Database["public"]["Enums"]["inbound_lead_status"]
          transcript: NonNullable<Json>
          updated_at: string
          urgency_captured_at: string | null
          urgency_class: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          automation_status?: string | null
          business_name?: string | null
          captured_for_project_id?: string | null
          conversation_channel?: string | null
          created_at?: string
          email?: string | null
          first_response_at?: string | null
          id?: string
          is_ready?: boolean
          message?: string | null
          name: string
          not_ready_reason?: string | null
          opted_out_at?: string | null
          owner_notified_at?: string | null
          owner_notify_attempted_at?: string | null
          owner_notify_error?: string | null
          phone?: string | null
          project_type?: string | null
          promoted_company_id?: string | null
          promoted_venue_id?: string | null
          qualifier_data?: NonNullable<Json>
          route_to?: string
          source?: string | null
          status?: Database["public"]["Enums"]["inbound_lead_status"]
          transcript?: NonNullable<Json>
          updated_at?: string
          urgency_captured_at?: string | null
          urgency_class?: string | null
          user_agent?: string | null
        }
        Update: {
          automation_status?: string | null
          business_name?: string | null
          captured_for_project_id?: string | null
          conversation_channel?: string | null
          created_at?: string
          email?: string | null
          first_response_at?: string | null
          id?: string
          is_ready?: boolean
          message?: string | null
          name?: string
          not_ready_reason?: string | null
          opted_out_at?: string | null
          owner_notified_at?: string | null
          owner_notify_attempted_at?: string | null
          owner_notify_error?: string | null
          phone?: string | null
          project_type?: string | null
          promoted_company_id?: string | null
          promoted_venue_id?: string | null
          qualifier_data?: NonNullable<Json>
          route_to?: string
          source?: string | null
          status?: Database["public"]["Enums"]["inbound_lead_status"]
          transcript?: NonNullable<Json>
          updated_at?: string
          urgency_captured_at?: string | null
          urgency_class?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inbound_leads_captured_for_project_id_fkey"
            columns: ["captured_for_project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "inbound_leads_captured_for_project_id_fkey"
            columns: ["captured_for_project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "inbound_leads_captured_for_project_id_fkey"
            columns: ["captured_for_project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inbound_leads_promoted_company_id_fkey"
            columns: ["promoted_company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inbound_leads_promoted_venue_id_fkey"
            columns: ["promoted_venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "inbound_leads_promoted_venue_id_fkey"
            columns: ["promoted_venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "inbound_leads_promoted_venue_id_fkey"
            columns: ["promoted_venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      insight_cards: {
        Row: {
          action_detail: string | null
          action_title: string | null
          airtable_record_id: string | null
          approval_status: string | null
          asana_task_gid: string | null
          asana_task_url: string | null
          assignee_id: string | null
          bar_id: string
          created_at: string | null
          due_date: string | null
          effort_minutes: number | null
          generated_at: string | null
          id: string
          insight_type: string | null
          narrative: string | null
          pillar: string
          severity: string
          simple_citation: string | null
          snoozed_until: string | null
          source_refs: Json | null
          status: string | null
          summary: string | null
          title: string
          updated_at: string | null
          venue_id: string | null
          week_end: string | null
          week_start: string | null
        }
        ComputedFields: never
        Insert: {
          action_detail?: string | null
          action_title?: string | null
          airtable_record_id?: string | null
          approval_status?: string | null
          asana_task_gid?: string | null
          asana_task_url?: string | null
          assignee_id?: string | null
          bar_id: string
          created_at?: string | null
          due_date?: string | null
          effort_minutes?: number | null
          generated_at?: string | null
          id?: string
          insight_type?: string | null
          narrative?: string | null
          pillar: string
          severity?: string
          simple_citation?: string | null
          snoozed_until?: string | null
          source_refs?: Json | null
          status?: string | null
          summary?: string | null
          title: string
          updated_at?: string | null
          venue_id?: string | null
          week_end?: string | null
          week_start?: string | null
        }
        Update: {
          action_detail?: string | null
          action_title?: string | null
          airtable_record_id?: string | null
          approval_status?: string | null
          asana_task_gid?: string | null
          asana_task_url?: string | null
          assignee_id?: string | null
          bar_id?: string
          created_at?: string | null
          due_date?: string | null
          effort_minutes?: number | null
          generated_at?: string | null
          id?: string
          insight_type?: string | null
          narrative?: string | null
          pillar?: string
          severity?: string
          simple_citation?: string | null
          snoozed_until?: string | null
          source_refs?: Json | null
          status?: string | null
          summary?: string | null
          title?: string
          updated_at?: string | null
          venue_id?: string | null
          week_end?: string | null
          week_start?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "insight_cards_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      insight_employees: {
        Row: {
          created_at: string
          employee_id: string
          employee_name: string | null
          insight_id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          employee_id: string
          employee_name?: string | null
          insight_id: string
          role?: string
        }
        Update: {
          created_at?: string
          employee_id?: string
          employee_name?: string | null
          insight_id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "insight_employees_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insight_employees_insight_id_fkey"
            columns: ["insight_id"]
            isOneToOne: false
            referencedRelation: "insights"
            referencedColumns: ["id"]
          },
        ]
      }
      insights: {
        Row: {
          approved_at: string | null
          approved_by_id: string | null
          bar_id: string
          confidence: string | null
          created_at: string
          day_id: string | null
          dedupe_hash: string | null
          detail: string | null
          dismiss_note: string | null
          dismiss_reason: string | null
          employee_id: string | null
          employee_name: string | null
          estimated_impact: string | null
          evidence_ids: Json | null
          feedback: Database["public"]["Enums"]["feedback_vote"] | null
          feedback_note: string | null
          generated_at: string | null
          generated_by: string | null
          id: string
          insight_mode: string
          insight_type: string
          is_recurring: boolean | null
          metric_name: string | null
          metric_value: string | null
          period_end: string | null
          period_label: string | null
          period_start: string | null
          pillar: string
          rejected_at: string | null
          rejected_by_id: string | null
          rejection_reason: string | null
          related_insight_id: string | null
          sentiment: Database["public"]["Enums"]["insight_sentiment"]
          severity: string
          snoozed_until: string | null
          source_context: string | null
          source_date: string | null
          source_log_id: string | null
          source_log_type: string | null
          source_metric: string | null
          source_type: string | null
          source_value: string | null
          status: string
          streak_weeks: number | null
          summary: string | null
          threshold: string | null
          title: string
          venue_id: string | null
          week_id: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by_id?: string | null
          bar_id: string
          confidence?: string | null
          created_at?: string
          day_id?: string | null
          dedupe_hash?: string | null
          detail?: string | null
          dismiss_note?: string | null
          dismiss_reason?: string | null
          employee_id?: string | null
          employee_name?: string | null
          estimated_impact?: string | null
          evidence_ids?: Json | null
          feedback?: Database["public"]["Enums"]["feedback_vote"] | null
          feedback_note?: string | null
          generated_at?: string | null
          generated_by?: string | null
          id?: string
          insight_mode?: string
          insight_type?: string
          is_recurring?: boolean | null
          metric_name?: string | null
          metric_value?: string | null
          period_end?: string | null
          period_label?: string | null
          period_start?: string | null
          pillar: string
          rejected_at?: string | null
          rejected_by_id?: string | null
          rejection_reason?: string | null
          related_insight_id?: string | null
          sentiment?: Database["public"]["Enums"]["insight_sentiment"]
          severity?: string
          snoozed_until?: string | null
          source_context?: string | null
          source_date?: string | null
          source_log_id?: string | null
          source_log_type?: string | null
          source_metric?: string | null
          source_type?: string | null
          source_value?: string | null
          status?: string
          streak_weeks?: number | null
          summary?: string | null
          threshold?: string | null
          title: string
          venue_id?: string | null
          week_id?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by_id?: string | null
          bar_id?: string
          confidence?: string | null
          created_at?: string
          day_id?: string | null
          dedupe_hash?: string | null
          detail?: string | null
          dismiss_note?: string | null
          dismiss_reason?: string | null
          employee_id?: string | null
          employee_name?: string | null
          estimated_impact?: string | null
          evidence_ids?: Json | null
          feedback?: Database["public"]["Enums"]["feedback_vote"] | null
          feedback_note?: string | null
          generated_at?: string | null
          generated_by?: string | null
          id?: string
          insight_mode?: string
          insight_type?: string
          is_recurring?: boolean | null
          metric_name?: string | null
          metric_value?: string | null
          period_end?: string | null
          period_label?: string | null
          period_start?: string | null
          pillar?: string
          rejected_at?: string | null
          rejected_by_id?: string | null
          rejection_reason?: string | null
          related_insight_id?: string | null
          sentiment?: Database["public"]["Enums"]["insight_sentiment"]
          severity?: string
          snoozed_until?: string | null
          source_context?: string | null
          source_date?: string | null
          source_log_id?: string | null
          source_log_type?: string | null
          source_metric?: string | null
          source_type?: string | null
          source_value?: string | null
          status?: string
          streak_weeks?: number | null
          summary?: string | null
          threshold?: string | null
          title?: string
          venue_id?: string | null
          week_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "insights_approved_by_id_fkey"
            columns: ["approved_by_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insights_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "insights_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "insights_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insights_day_id_fkey"
            columns: ["day_id"]
            isOneToOne: false
            referencedRelation: "days"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insights_rejected_by_id_fkey"
            columns: ["rejected_by_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insights_related_insight_id_fkey"
            columns: ["related_insight_id"]
            isOneToOne: false
            referencedRelation: "insights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insights_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "insights_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      insights_sentiment_backup_2026_04: {
        Row: {
          insight_id: string
          sentiment: string | null
          snapshotted_at: string
        }
        ComputedFields: never
        Insert: {
          insight_id: string
          sentiment?: string | null
          snapshotted_at?: string
        }
        Update: {
          insight_id?: string
          sentiment?: string | null
          snapshotted_at?: string
        }
        Relationships: []
      }
      inventory_cost_history: {
        Row: {
          difference_pct: number | null
          id: string
          invoice_date: string | null
          invoice_number: string | null
          period_end: string
          period_start: string
          price: number | null
          price_difference: number | null
          product_name: string
          raw_header_hash: string | null
          source_file: string | null
          source_report_type: string
          uploaded_at: string
          uploaded_by: string | null
          vendor: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          difference_pct?: number | null
          id?: string
          invoice_date?: string | null
          invoice_number?: string | null
          period_end: string
          period_start: string
          price?: number | null
          price_difference?: number | null
          product_name: string
          raw_header_hash?: string | null
          source_file?: string | null
          source_report_type?: string
          uploaded_at?: string
          uploaded_by?: string | null
          vendor?: string | null
          venue_id: string
        }
        Update: {
          difference_pct?: number | null
          id?: string
          invoice_date?: string | null
          invoice_number?: string | null
          period_end?: string
          period_start?: string
          price?: number | null
          price_difference?: number | null
          product_name?: string
          raw_header_hash?: string | null
          source_file?: string | null
          source_report_type?: string
          uploaded_at?: string
          uploaded_by?: string | null
          vendor?: string | null
          venue_id?: string
        }
        Relationships: []
      }
      inventory_intelipar: {
        Row: {
          days_remaining: string | null
          excess_stock_onhand: number | null
          historical_usage: number | null
          id: string
          item_name: string | null
          item_size: string | null
          on_hand_cost: number | null
          on_hand_qty: number | null
          order_uom: string | null
          par: number | null
          period_end: string
          period_start: string
          raw_header_hash: string | null
          source_file: string | null
          source_report_type: string
          total_order: number | null
          unit_cost: number | null
          uploaded_at: string
          uploaded_by: string | null
          used: number | null
          vendor: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          days_remaining?: string | null
          excess_stock_onhand?: number | null
          historical_usage?: number | null
          id?: string
          item_name?: string | null
          item_size?: string | null
          on_hand_cost?: number | null
          on_hand_qty?: number | null
          order_uom?: string | null
          par?: number | null
          period_end: string
          period_start: string
          raw_header_hash?: string | null
          source_file?: string | null
          source_report_type?: string
          total_order?: number | null
          unit_cost?: number | null
          uploaded_at?: string
          uploaded_by?: string | null
          used?: number | null
          vendor?: string | null
          venue_id: string
        }
        Update: {
          days_remaining?: string | null
          excess_stock_onhand?: number | null
          historical_usage?: number | null
          id?: string
          item_name?: string | null
          item_size?: string | null
          on_hand_cost?: number | null
          on_hand_qty?: number | null
          order_uom?: string | null
          par?: number | null
          period_end?: string
          period_start?: string
          raw_header_hash?: string | null
          source_file?: string | null
          source_report_type?: string
          total_order?: number | null
          unit_cost?: number | null
          uploaded_at?: string
          uploaded_by?: string | null
          used?: number | null
          vendor?: string | null
          venue_id?: string
        }
        Relationships: []
      }
      inventory_items: {
        Row: {
          category: string | null
          id: string
          ideal_pour_cost: number | null
          is_category_total: boolean
          item_name: string
          missing: number | null
          missing_cost: number | null
          missing_pct: number | null
          on_hand: number | null
          period_end: string
          period_start: string
          pour_cost: number | null
          purchases: number | null
          report_id: string
          revenue: number | null
          sculpture_rating: number | null
          sold: number | null
          spillage_cost: number | null
          used: number | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          id?: string
          ideal_pour_cost?: number | null
          is_category_total?: boolean
          item_name: string
          missing?: number | null
          missing_cost?: number | null
          missing_pct?: number | null
          on_hand?: number | null
          period_end: string
          period_start: string
          pour_cost?: number | null
          purchases?: number | null
          report_id: string
          revenue?: number | null
          sculpture_rating?: number | null
          sold?: number | null
          spillage_cost?: number | null
          used?: number | null
          venue_id: string
        }
        Update: {
          category?: string | null
          id?: string
          ideal_pour_cost?: number | null
          is_category_total?: boolean
          item_name?: string
          missing?: number | null
          missing_cost?: number | null
          missing_pct?: number | null
          on_hand?: number | null
          period_end?: string
          period_start?: string
          pour_cost?: number | null
          purchases?: number | null
          report_id?: string
          revenue?: number | null
          sculpture_rating?: number | null
          sold?: number | null
          spillage_cost?: number | null
          used?: number | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_items_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "inventory_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "inventory_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "inventory_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_reports: {
        Row: {
          created_at: string
          id: string
          period_end: string
          period_start: string
          raw_header_hash: string | null
          report_type: string
          sculpture_rating: number | null
          source_file: string | null
          total_missing_cost: number | null
          uploaded_by: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          period_end: string
          period_start: string
          raw_header_hash?: string | null
          report_type?: string
          sculpture_rating?: number | null
          source_file?: string | null
          total_missing_cost?: number | null
          uploaded_by?: string | null
          venue_id: string
        }
        Update: {
          created_at?: string
          id?: string
          period_end?: string
          period_start?: string
          raw_header_hash?: string | null
          report_type?: string
          sculpture_rating?: number | null
          source_file?: string | null
          total_missing_cost?: number | null
          uploaded_by?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_reports_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "inventory_reports_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "inventory_reports_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_station_stock: {
        Row: {
          id: string
          item_name: string | null
          item_size: string | null
          on_hand_qty: number | null
          on_hand_uom: string | null
          period_end: string
          period_start: string
          raw_header_hash: string | null
          source_file: string | null
          source_report_type: string
          station: string | null
          uploaded_at: string
          uploaded_by: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          item_name?: string | null
          item_size?: string | null
          on_hand_qty?: number | null
          on_hand_uom?: string | null
          period_end: string
          period_start: string
          raw_header_hash?: string | null
          source_file?: string | null
          source_report_type?: string
          station?: string | null
          uploaded_at?: string
          uploaded_by?: string | null
          venue_id: string
        }
        Update: {
          id?: string
          item_name?: string | null
          item_size?: string | null
          on_hand_qty?: number | null
          on_hand_uom?: string | null
          period_end?: string
          period_start?: string
          raw_header_hash?: string | null
          source_file?: string | null
          source_report_type?: string
          station?: string | null
          uploaded_at?: string
          uploaded_by?: string | null
          venue_id?: string
        }
        Relationships: []
      }
      inventory_summary_variance: {
        Row: {
          category_name: string
          id: string
          ideal_pour_cost_pct: number | null
          is_grand_total: boolean
          missing: number | null
          missing_cost: number | null
          missing_pct: number | null
          on_hand_cost: number | null
          period_end: string
          period_start: string
          pour_cost_pct: number | null
          raw_header_hash: string | null
          revenue: number | null
          revenue_potential: number | null
          sculpture_rating_pct: number | null
          sold: number | null
          source_file: string | null
          source_report_type: string
          spillage_cost: number | null
          uploaded_at: string
          uploaded_by: string | null
          used: number | null
          used_cost: number | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          category_name: string
          id?: string
          ideal_pour_cost_pct?: number | null
          is_grand_total?: boolean
          missing?: number | null
          missing_cost?: number | null
          missing_pct?: number | null
          on_hand_cost?: number | null
          period_end: string
          period_start: string
          pour_cost_pct?: number | null
          raw_header_hash?: string | null
          revenue?: number | null
          revenue_potential?: number | null
          sculpture_rating_pct?: number | null
          sold?: number | null
          source_file?: string | null
          source_report_type?: string
          spillage_cost?: number | null
          uploaded_at?: string
          uploaded_by?: string | null
          used?: number | null
          used_cost?: number | null
          venue_id: string
        }
        Update: {
          category_name?: string
          id?: string
          ideal_pour_cost_pct?: number | null
          is_grand_total?: boolean
          missing?: number | null
          missing_cost?: number | null
          missing_pct?: number | null
          on_hand_cost?: number | null
          period_end?: string
          period_start?: string
          pour_cost_pct?: number | null
          raw_header_hash?: string | null
          revenue?: number | null
          revenue_potential?: number | null
          sculpture_rating_pct?: number | null
          sold?: number | null
          source_file?: string | null
          source_report_type?: string
          spillage_cost?: number | null
          uploaded_at?: string
          uploaded_by?: string | null
          used?: number | null
          used_cost?: number | null
          venue_id?: string
        }
        Relationships: []
      }
      knowledge_base: {
        Row: {
          access_level: Database["public"]["Enums"]["access_level"]
          ai_document_summary: string | null
          ai_extracted_keywords: string[] | null
          ai_suggested_category: string | null
          attachment_url: string | null
          category: Database["public"]["Enums"]["doc_category"]
          content_type: string | null
          created_at: string
          description: string | null
          effective_date: string | null
          expiry_date: string | null
          external_url: string | null
          full_text: string | null
          id: string
          key_points: string | null
          last_reviewed_at: string | null
          last_reviewed_by: string | null
          owner_id: string | null
          requires_acknowledgment: boolean | null
          scope: Database["public"]["Enums"]["doc_scope"]
          status: Database["public"]["Enums"]["doc_status"]
          subcategory: string | null
          summary: string | null
          superseded_by: string | null
          tags: string[] | null
          title: string
          updated_at: string
          venue_id: string | null
          version: string | null
        }
        ComputedFields: never
        Insert: {
          access_level?: Database["public"]["Enums"]["access_level"]
          ai_document_summary?: string | null
          ai_extracted_keywords?: string[] | null
          ai_suggested_category?: string | null
          attachment_url?: string | null
          category: Database["public"]["Enums"]["doc_category"]
          content_type?: string | null
          created_at?: string
          description?: string | null
          effective_date?: string | null
          expiry_date?: string | null
          external_url?: string | null
          full_text?: string | null
          id?: string
          key_points?: string | null
          last_reviewed_at?: string | null
          last_reviewed_by?: string | null
          owner_id?: string | null
          requires_acknowledgment?: boolean | null
          scope: Database["public"]["Enums"]["doc_scope"]
          status?: Database["public"]["Enums"]["doc_status"]
          subcategory?: string | null
          summary?: string | null
          superseded_by?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string
          venue_id?: string | null
          version?: string | null
        }
        Update: {
          access_level?: Database["public"]["Enums"]["access_level"]
          ai_document_summary?: string | null
          ai_extracted_keywords?: string[] | null
          ai_suggested_category?: string | null
          attachment_url?: string | null
          category?: Database["public"]["Enums"]["doc_category"]
          content_type?: string | null
          created_at?: string
          description?: string | null
          effective_date?: string | null
          expiry_date?: string | null
          external_url?: string | null
          full_text?: string | null
          id?: string
          key_points?: string | null
          last_reviewed_at?: string | null
          last_reviewed_by?: string | null
          owner_id?: string | null
          requires_acknowledgment?: boolean | null
          scope?: Database["public"]["Enums"]["doc_scope"]
          status?: Database["public"]["Enums"]["doc_status"]
          subcategory?: string | null
          summary?: string | null
          superseded_by?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
          venue_id?: string | null
          version?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_base_superseded_by_fkey"
            columns: ["superseded_by"]
            isOneToOne: false
            referencedRelation: "knowledge_base"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "knowledge_base_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "knowledge_base_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "knowledge_base_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_logs: {
        Row: {
          asana_comment_gid: string | null
          asana_source_id: string | null
          asana_source_label: string | null
          asana_task_gid: string | null
          author_name: string | null
          bar_id: string
          bartender_rating: number | null
          business_flow: string | null
          cleaning_issues: string | null
          comment_created_at: string | null
          created_at: string
          customer_issues: string | null
          date: string
          day_id: string | null
          float_rating: number | null
          id: string
          improvement_suggestions: string | null
          is_parsed: boolean
          issues: Json | null
          items_out: Json | null
          lead_rating: number | null
          new_customers: Json | null
          parse_error: string | null
          parsed_at: string | null
          raw_text: string | null
          service_bartender_rating: number | null
          shift: string | null
          shoutouts: Json | null
          staffing_levels: string | null
          toast_computer_issues: string | null
          vibe_rating: number | null
          window_rating: number | null
        }
        ComputedFields: never
        Insert: {
          asana_comment_gid?: string | null
          asana_source_id?: string | null
          asana_source_label?: string | null
          asana_task_gid?: string | null
          author_name?: string | null
          bar_id: string
          bartender_rating?: number | null
          business_flow?: string | null
          cleaning_issues?: string | null
          comment_created_at?: string | null
          created_at?: string
          customer_issues?: string | null
          date: string
          day_id?: string | null
          float_rating?: number | null
          id?: string
          improvement_suggestions?: string | null
          is_parsed?: boolean
          issues?: Json | null
          items_out?: Json | null
          lead_rating?: number | null
          new_customers?: Json | null
          parse_error?: string | null
          parsed_at?: string | null
          raw_text?: string | null
          service_bartender_rating?: number | null
          shift?: string | null
          shoutouts?: Json | null
          staffing_levels?: string | null
          toast_computer_issues?: string | null
          vibe_rating?: number | null
          window_rating?: number | null
        }
        Update: {
          asana_comment_gid?: string | null
          asana_source_id?: string | null
          asana_source_label?: string | null
          asana_task_gid?: string | null
          author_name?: string | null
          bar_id?: string
          bartender_rating?: number | null
          business_flow?: string | null
          cleaning_issues?: string | null
          comment_created_at?: string | null
          created_at?: string
          customer_issues?: string | null
          date?: string
          day_id?: string | null
          float_rating?: number | null
          id?: string
          improvement_suggestions?: string | null
          is_parsed?: boolean
          issues?: Json | null
          items_out?: Json | null
          lead_rating?: number | null
          new_customers?: Json | null
          parse_error?: string | null
          parsed_at?: string | null
          raw_text?: string | null
          service_bartender_rating?: number | null
          shift?: string | null
          shoutouts?: Json | null
          staffing_levels?: string | null
          toast_computer_issues?: string | null
          vibe_rating?: number | null
          window_rating?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_logs_asana_source_id_fkey"
            columns: ["asana_source_id"]
            isOneToOne: false
            referencedRelation: "venue_asana_log_sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_logs_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "lead_logs_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "lead_logs_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_logs_day_id_fkey"
            columns: ["day_id"]
            isOneToOne: false
            referencedRelation: "days"
            referencedColumns: ["id"]
          },
        ]
      }
      leak_stack_runs: {
        Row: {
          computed_at: string
          created_at: string
          id: string
          inputs_basis: NonNullable<Json>
          results: NonNullable<Json>
          top_leak_key: string | null
          total_monthly_dollars: number
          total_risk_exposure_dollars: number
          triggered_by: string | null
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          computed_at?: string
          created_at?: string
          id?: string
          inputs_basis?: NonNullable<Json>
          results?: NonNullable<Json>
          top_leak_key?: string | null
          total_monthly_dollars?: number
          total_risk_exposure_dollars?: number
          triggered_by?: string | null
          updated_at?: string
          venue_id: string
        }
        Update: {
          computed_at?: string
          created_at?: string
          id?: string
          inputs_basis?: NonNullable<Json>
          results?: NonNullable<Json>
          top_leak_key?: string | null
          total_monthly_dollars?: number
          total_risk_exposure_dollars?: number
          triggered_by?: string | null
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leak_stack_runs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "leak_stack_runs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "leak_stack_runs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      log_entries: {
        Row: {
          bar_id: string
          created_at: string
          created_by: string
          id: string
          intent: string | null
          log_type: Database["public"]["Enums"]["log_type"]
          status: Database["public"]["Enums"]["log_status"]
          submitted_at: string | null
          updated_at: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          bar_id: string
          created_at?: string
          created_by: string
          id?: string
          intent?: string | null
          log_type: Database["public"]["Enums"]["log_type"]
          status?: Database["public"]["Enums"]["log_status"]
          submitted_at?: string | null
          updated_at?: string
          venue_id?: string | null
        }
        Update: {
          bar_id?: string
          created_at?: string
          created_by?: string
          id?: string
          intent?: string | null
          log_type?: Database["public"]["Enums"]["log_type"]
          status?: Database["public"]["Enums"]["log_status"]
          submitted_at?: string | null
          updated_at?: string
          venue_id?: string | null
        }
        Relationships: []
      }
      log_entry_values: {
        Row: {
          field_id: string
          id: string
          log_entry_id: string
          updated_at: string
          value_json: Json | null
        }
        ComputedFields: never
        Insert: {
          field_id: string
          id?: string
          log_entry_id: string
          updated_at?: string
          value_json?: Json | null
        }
        Update: {
          field_id?: string
          id?: string
          log_entry_id?: string
          updated_at?: string
          value_json?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "log_entry_values_field_id_fkey"
            columns: ["field_id"]
            isOneToOne: false
            referencedRelation: "form_fields"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "log_entry_values_log_entry_id_fkey"
            columns: ["log_entry_id"]
            isOneToOne: false
            referencedRelation: "log_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      log_type_fields: {
        Row: {
          condition_json: Json | null
          created_at: string
          field_id: string
          id: string
          log_type: Database["public"]["Enums"]["log_type"]
          required: boolean
          section: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          condition_json?: Json | null
          created_at?: string
          field_id: string
          id?: string
          log_type: Database["public"]["Enums"]["log_type"]
          required?: boolean
          section: string
          sort_order: number
        }
        Update: {
          condition_json?: Json | null
          created_at?: string
          field_id?: string
          id?: string
          log_type?: Database["public"]["Enums"]["log_type"]
          required?: boolean
          section?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "log_type_fields_field_id_fkey"
            columns: ["field_id"]
            isOneToOne: false
            referencedRelation: "form_fields"
            referencedColumns: ["id"]
          },
        ]
      }
      manager_logs: {
        Row: {
          asana_comment_gid: string | null
          asana_task_gid: string | null
          author_name: string | null
          bar_id: string
          content: string
          created_at: string | null
          date: string
          id: string
          log_type: string
          synced_at: string | null
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          asana_comment_gid?: string | null
          asana_task_gid?: string | null
          author_name?: string | null
          bar_id: string
          content: string
          created_at?: string | null
          date: string
          id?: string
          log_type: string
          synced_at?: string | null
          venue_id?: string | null
        }
        Update: {
          asana_comment_gid?: string | null
          asana_task_gid?: string | null
          author_name?: string | null
          bar_id?: string
          content?: string
          created_at?: string | null
          date?: string
          id?: string
          log_type?: string
          synced_at?: string | null
          venue_id?: string | null
        }
        Relationships: []
      }
      manual_upload_history: {
        Row: {
          bar_id: string | null
          data_type: string
          date_range_end: string
          date_range_start: string
          file_name: string | null
          id: string
          method: string
          previous_values: Json | null
          record_count: number
          reverted_at: string | null
          uploaded_at: string
          uploaded_by: string | null
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          bar_id?: string | null
          data_type?: string
          date_range_end: string
          date_range_start: string
          file_name?: string | null
          id?: string
          method?: string
          previous_values?: Json | null
          record_count?: number
          reverted_at?: string | null
          uploaded_at?: string
          uploaded_by?: string | null
          venue_id?: string | null
        }
        Update: {
          bar_id?: string | null
          data_type?: string
          date_range_end?: string
          date_range_start?: string
          file_name?: string | null
          id?: string
          method?: string
          previous_values?: Json | null
          record_count?: number
          reverted_at?: string | null
          uploaded_at?: string
          uploaded_by?: string | null
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "manual_upload_history_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "manual_upload_history_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "manual_upload_history_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      map_pack_keywords: {
        Row: {
          consecutive_failures: number
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          keyword: string
          last_checked_at: string | null
          priority: string
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          consecutive_failures?: number
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          keyword: string
          last_checked_at?: string | null
          priority?: string
          updated_at?: string
          venue_id: string
        }
        Update: {
          consecutive_failures?: number
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          keyword?: string
          last_checked_at?: string | null
          priority?: string
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "map_pack_keywords_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "map_pack_keywords_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "map_pack_keywords_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      map_pack_run_log: {
        Row: {
          errors: NonNullable<Json>
          finished_at: string | null
          id: string
          keywords_queried: number
          started_at: string
          trigger_source: string
          venues_processed: number
        }
        ComputedFields: never
        Insert: {
          errors?: NonNullable<Json>
          finished_at?: string | null
          id?: string
          keywords_queried?: number
          started_at?: string
          trigger_source?: string
          venues_processed?: number
        }
        Update: {
          errors?: NonNullable<Json>
          finished_at?: string | null
          id?: string
          keywords_queried?: number
          started_at?: string
          trigger_source?: string
          venues_processed?: number
        }
        Relationships: []
      }
      map_pack_snapshots: {
        Row: {
          checked_at: string
          created_at: string
          id: string
          in_map_pack: boolean | null
          keyword: string
          keyword_id: string | null
          query_error: string | null
          query_lat: number | null
          query_lng: number | null
          rank: number | null
          top_competitors: NonNullable<Json>
          total_results: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          created_at?: string
          id?: string
          in_map_pack?: never
          keyword: string
          keyword_id?: string | null
          query_error?: string | null
          query_lat?: number | null
          query_lng?: number | null
          rank?: number | null
          top_competitors?: NonNullable<Json>
          total_results?: number
          venue_id: string
        }
        Update: {
          checked_at?: string
          created_at?: string
          id?: string
          in_map_pack?: never
          keyword?: string
          keyword_id?: string | null
          query_error?: string | null
          query_lat?: number | null
          query_lng?: number | null
          rank?: number | null
          top_competitors?: NonNullable<Json>
          total_results?: number
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "map_pack_snapshots_keyword_id_fkey"
            columns: ["keyword_id"]
            isOneToOne: false
            referencedRelation: "map_pack_keywords"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "map_pack_snapshots_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "map_pack_snapshots_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "map_pack_snapshots_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      map_pack_trigger_log: {
        Row: {
          last_triggered_at: string
          triggered_by: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          last_triggered_at?: string
          triggered_by?: string | null
          venue_id: string
        }
        Update: {
          last_triggered_at?: string
          triggered_by?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "map_pack_trigger_log_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "map_pack_trigger_log_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "map_pack_trigger_log_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_campaigns: {
        Row: {
          assigned_to: string | null
          attachments: NonNullable<Json>
          auto_analysis_enabled: boolean
          brand_partner: string | null
          brand_partner_contribution: number | null
          budget: number | null
          channels: NonNullable<Json>
          created_at: string
          description: string
          end_date: string
          end_time: string | null
          execution_adapter: Json | null
          expected_guest_count: number | null
          expected_revenue_impact: number | null
          external_subsource: string | null
          id: string
          internal_notes: string | null
          last_synced_from: string | null
          linked_menu_items: NonNullable<Json>
          linked_toast_promo_code: string | null
          missing_fields: NonNullable<Json>
          needs_details: boolean
          objective: string
          origin: string
          originating_finding_id: string | null
          recurrence: string
          results: Json | null
          start_date: string
          start_time: string | null
          status: string
          success_metric: string
          sync_lost: boolean
          target_audience: string
          title: string
          type: string
          updated_at: string
          venue_id: string
          venue_name: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          attachments?: NonNullable<Json>
          auto_analysis_enabled?: boolean
          brand_partner?: string | null
          brand_partner_contribution?: number | null
          budget?: number | null
          channels?: NonNullable<Json>
          created_at?: string
          description?: string
          end_date: string
          end_time?: string | null
          execution_adapter?: Json | null
          expected_guest_count?: number | null
          expected_revenue_impact?: number | null
          external_subsource?: string | null
          id: string
          internal_notes?: string | null
          last_synced_from?: string | null
          linked_menu_items?: NonNullable<Json>
          linked_toast_promo_code?: string | null
          missing_fields?: NonNullable<Json>
          needs_details?: boolean
          objective?: string
          origin: string
          originating_finding_id?: string | null
          recurrence?: string
          results?: Json | null
          start_date: string
          start_time?: string | null
          status?: string
          success_metric?: string
          sync_lost?: boolean
          target_audience?: string
          title: string
          type: string
          updated_at?: string
          venue_id: string
          venue_name: string
        }
        Update: {
          assigned_to?: string | null
          attachments?: NonNullable<Json>
          auto_analysis_enabled?: boolean
          brand_partner?: string | null
          brand_partner_contribution?: number | null
          budget?: number | null
          channels?: NonNullable<Json>
          created_at?: string
          description?: string
          end_date?: string
          end_time?: string | null
          execution_adapter?: Json | null
          expected_guest_count?: number | null
          expected_revenue_impact?: number | null
          external_subsource?: string | null
          id?: string
          internal_notes?: string | null
          last_synced_from?: string | null
          linked_menu_items?: NonNullable<Json>
          linked_toast_promo_code?: string | null
          missing_fields?: NonNullable<Json>
          needs_details?: boolean
          objective?: string
          origin?: string
          originating_finding_id?: string | null
          recurrence?: string
          results?: Json | null
          start_date?: string
          start_time?: string | null
          status?: string
          success_metric?: string
          sync_lost?: boolean
          target_audience?: string
          title?: string
          type?: string
          updated_at?: string
          venue_id?: string
          venue_name?: string
        }
        Relationships: []
      }
      marketing_events: {
        Row: {
          actual_attendance: number | null
          content_captured: boolean | null
          content_notes: string | null
          content_posted: boolean | null
          created_at: string
          description: string | null
          event_date: string | null
          event_name: string
          event_type: Database["public"]["Enums"]["event_type_enum"] | null
          expected_attendance: number | null
          id: string
          marketing_spend: number | null
          performance_rating:
            | Database["public"]["Enums"]["performance_label"]
            | null
          promoted_channels: string[] | null
          repeat_event: boolean | null
          revenue_estimate: number | null
          venue_id: string
          week_id: string | null
          what_didnt_work: string | null
          what_worked: string | null
        }
        ComputedFields: never
        Insert: {
          actual_attendance?: number | null
          content_captured?: boolean | null
          content_notes?: string | null
          content_posted?: boolean | null
          created_at?: string
          description?: string | null
          event_date?: string | null
          event_name: string
          event_type?: Database["public"]["Enums"]["event_type_enum"] | null
          expected_attendance?: number | null
          id?: string
          marketing_spend?: number | null
          performance_rating?:
            | Database["public"]["Enums"]["performance_label"]
            | null
          promoted_channels?: string[] | null
          repeat_event?: boolean | null
          revenue_estimate?: number | null
          venue_id: string
          week_id?: string | null
          what_didnt_work?: string | null
          what_worked?: string | null
        }
        Update: {
          actual_attendance?: number | null
          content_captured?: boolean | null
          content_notes?: string | null
          content_posted?: boolean | null
          created_at?: string
          description?: string | null
          event_date?: string | null
          event_name?: string
          event_type?: Database["public"]["Enums"]["event_type_enum"] | null
          expected_attendance?: number | null
          id?: string
          marketing_spend?: number | null
          performance_rating?:
            | Database["public"]["Enums"]["performance_label"]
            | null
          promoted_channels?: string[] | null
          repeat_event?: boolean | null
          revenue_estimate?: number | null
          venue_id?: string
          week_id?: string | null
          what_didnt_work?: string | null
          what_worked?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "marketing_events_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "marketing_events_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "marketing_events_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketing_events_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "marketing_events_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      miner_runs: {
        Row: {
          checked: number
          city: string | null
          created_at: string
          error: string | null
          finished_at: string | null
          found: number
          id: string
          kept: number
          mode: string
          niche: string | null
          requested: number
          searches_used: number
          status: string
          triggered_by: string | null
        }
        ComputedFields: never
        Insert: {
          checked?: number
          city?: string | null
          created_at?: string
          error?: string | null
          finished_at?: string | null
          found?: number
          id?: string
          kept?: number
          mode?: string
          niche?: string | null
          requested?: number
          searches_used?: number
          status?: string
          triggered_by?: string | null
        }
        Update: {
          checked?: number
          city?: string | null
          created_at?: string
          error?: string | null
          finished_at?: string | null
          found?: number
          id?: string
          kept?: number
          mode?: string
          niche?: string | null
          requested?: number
          searches_used?: number
          status?: string
          triggered_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "miner_runs_niche_fkey"
            columns: ["niche"]
            isOneToOne: false
            referencedRelation: "project_types"
            referencedColumns: ["id"]
          },
        ]
      }
      online_reviews: {
        Row: {
          avg_rating: number | null
          created_at: string
          id: string
          new_reviews_count: number | null
          notable_quotes: string | null
          platform: Database["public"]["Enums"]["review_platform"]
          response_needed_count: number | null
          themes_top: string | null
          venue_id: string
          week_id: string
        }
        ComputedFields: never
        Insert: {
          avg_rating?: number | null
          created_at?: string
          id?: string
          new_reviews_count?: number | null
          notable_quotes?: string | null
          platform: Database["public"]["Enums"]["review_platform"]
          response_needed_count?: number | null
          themes_top?: string | null
          venue_id: string
          week_id: string
        }
        Update: {
          avg_rating?: number | null
          created_at?: string
          id?: string
          new_reviews_count?: number | null
          notable_quotes?: string | null
          platform?: Database["public"]["Enums"]["review_platform"]
          response_needed_count?: number | null
          themes_top?: string | null
          venue_id?: string
          week_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "online_reviews_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "online_reviews_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "online_reviews_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "online_reviews_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "online_reviews_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_templates: {
        Row: {
          body: string
          category: string
          channel: string
          created_at: string
          id: string
          is_active: boolean
          lead_type: string | null
          name: string
          sort_order: number
          step: string | null
          subject: string | null
          updated_at: string
          vertical: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          category: string
          channel: string
          created_at?: string
          id?: string
          is_active?: boolean
          lead_type?: string | null
          name: string
          sort_order?: number
          step?: string | null
          subject?: string | null
          updated_at?: string
          vertical?: string | null
        }
        Update: {
          body?: string
          category?: string
          channel?: string
          created_at?: string
          id?: string
          is_active?: boolean
          lead_type?: string | null
          name?: string
          sort_order?: number
          step?: string | null
          subject?: string | null
          updated_at?: string
          vertical?: string | null
        }
        Relationships: []
      }
      period_config: {
        Row: {
          bar_id: string
          check_avg_target: number | null
          composite_rating_target: number | null
          comps_pct_target: number | null
          created_at: string
          discount_pct_target: number | null
          effective_end: string | null
          effective_start: string
          employee_logs_target: number | null
          engage_score_target: number | null
          google_rating_target: number | null
          guest_experience_min_score: number | null
          id: string
          labor_pct_target: number | null
          name: string | null
          overtime_rate_target: number | null
          promo_redemptions_target: number | null
          promos_events_target: number | null
          refund_pct_target: number | null
          schedule_variance_target: number | null
          sidework_completion_target: number | null
          splh_target: number | null
          target_content_capture_pct: number | null
          target_events_per_month: number | null
          target_social_posts_week: number | null
          task_completion_target: number | null
          ticket_time_over_20_pct_target: number | null
          tip_pct_target: number | null
          turn_time_target_min: number | null
          unpaid_amount_target: number | null
          updated_at: string
          venue_id: string | null
          void_rate_target: number | null
          weekly_aov_target: number | null
          weekly_guests_target: number | null
          weekly_net_sales_target: number | null
          weekly_orders_target: number | null
          weight_guest: number | null
          weight_labor: number | null
          weight_operations: number | null
          weight_revenue: number | null
        }
        ComputedFields: never
        Insert: {
          bar_id: string
          check_avg_target?: number | null
          composite_rating_target?: number | null
          comps_pct_target?: number | null
          created_at?: string
          discount_pct_target?: number | null
          effective_end?: string | null
          effective_start: string
          employee_logs_target?: number | null
          engage_score_target?: number | null
          google_rating_target?: number | null
          guest_experience_min_score?: number | null
          id?: string
          labor_pct_target?: number | null
          name?: string | null
          overtime_rate_target?: number | null
          promo_redemptions_target?: number | null
          promos_events_target?: number | null
          refund_pct_target?: number | null
          schedule_variance_target?: number | null
          sidework_completion_target?: number | null
          splh_target?: number | null
          target_content_capture_pct?: number | null
          target_events_per_month?: number | null
          target_social_posts_week?: number | null
          task_completion_target?: number | null
          ticket_time_over_20_pct_target?: number | null
          tip_pct_target?: number | null
          turn_time_target_min?: number | null
          unpaid_amount_target?: number | null
          updated_at?: string
          venue_id?: string | null
          void_rate_target?: number | null
          weekly_aov_target?: number | null
          weekly_guests_target?: number | null
          weekly_net_sales_target?: number | null
          weekly_orders_target?: number | null
          weight_guest?: number | null
          weight_labor?: number | null
          weight_operations?: number | null
          weight_revenue?: number | null
        }
        Update: {
          bar_id?: string
          check_avg_target?: number | null
          composite_rating_target?: number | null
          comps_pct_target?: number | null
          created_at?: string
          discount_pct_target?: number | null
          effective_end?: string | null
          effective_start?: string
          employee_logs_target?: number | null
          engage_score_target?: number | null
          google_rating_target?: number | null
          guest_experience_min_score?: number | null
          id?: string
          labor_pct_target?: number | null
          name?: string | null
          overtime_rate_target?: number | null
          promo_redemptions_target?: number | null
          promos_events_target?: number | null
          refund_pct_target?: number | null
          schedule_variance_target?: number | null
          sidework_completion_target?: number | null
          splh_target?: number | null
          target_content_capture_pct?: number | null
          target_events_per_month?: number | null
          target_social_posts_week?: number | null
          task_completion_target?: number | null
          ticket_time_over_20_pct_target?: number | null
          tip_pct_target?: number | null
          turn_time_target_min?: number | null
          unpaid_amount_target?: number | null
          updated_at?: string
          venue_id?: string | null
          void_rate_target?: number | null
          weekly_aov_target?: number | null
          weekly_guests_target?: number | null
          weekly_net_sales_target?: number | null
          weekly_orders_target?: number | null
          weight_guest?: number | null
          weight_labor?: number | null
          weight_operations?: number | null
          weight_revenue?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "period_config_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "period_config_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "period_config_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      pillar_templates: {
        Row: {
          created_at: string
          data_source: string | null
          id: string
          pillar_key: string
          pillar_label: string
          project_type: string
          sort_order: number
          updated_at: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_source?: string | null
          id?: string
          pillar_key: string
          pillar_label: string
          project_type: string
          sort_order?: number
          updated_at?: string
          weight?: number
        }
        Update: {
          created_at?: string
          data_source?: string | null
          id?: string
          pillar_key?: string
          pillar_label?: string
          project_type?: string
          sort_order?: number
          updated_at?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "fk_pillar_templates_project_type"
            columns: ["project_type"]
            isOneToOne: false
            referencedRelation: "project_types"
            referencedColumns: ["id"]
          },
        ]
      }
      playbook_sources: {
        Row: {
          added_by: string
          content: string | null
          created_at: string
          drive_file_id: string | null
          id: string
          kind: string
          merge_notes: string | null
          merged_version: string | null
          playbook_id: string | null
          status: string
          suggested_keys: string[]
          title: string
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          added_by?: string
          content?: string | null
          created_at?: string
          drive_file_id?: string | null
          id?: string
          kind?: string
          merge_notes?: string | null
          merged_version?: string | null
          playbook_id?: string | null
          status?: string
          suggested_keys?: string[]
          title: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          added_by?: string
          content?: string | null
          created_at?: string
          drive_file_id?: string | null
          id?: string
          kind?: string
          merge_notes?: string | null
          merged_version?: string | null
          playbook_id?: string | null
          status?: string
          suggested_keys?: string[]
          title?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "playbook_sources_playbook_id_fkey"
            columns: ["playbook_id"]
            isOneToOne: false
            referencedRelation: "knowledge_base"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_items: {
        Row: {
          case_study_body: string | null
          category: string
          client_or_vertical: string | null
          created_at: string
          description: string | null
          external_url: string | null
          featured: boolean
          id: string
          image_url: string | null
          media_type: string
          slug: string
          sort_order: number
          status: string
          thumbnail_url: string | null
          title: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          case_study_body?: string | null
          category?: string
          client_or_vertical?: string | null
          created_at?: string
          description?: string | null
          external_url?: string | null
          featured?: boolean
          id?: string
          image_url?: string | null
          media_type: string
          slug: string
          sort_order?: number
          status?: string
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          case_study_body?: string | null
          category?: string
          client_or_vertical?: string | null
          created_at?: string
          description?: string | null
          external_url?: string | null
          featured?: boolean
          id?: string
          image_url?: string | null
          media_type?: string
          slug?: string
          sort_order?: number
          status?: string
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      post_results: {
        Row: {
          account_followers: number | null
          account_handle: string | null
          account_size: string | null
          account_url: string | null
          angle: string | null
          baseline_views: number | null
          captured_on: string
          comments: number | null
          content_item_id: string | null
          created_at: string
          data: NonNullable<Json>
          follows_gained: number | null
          format: string | null
          hook_text: string | null
          hook_type: string | null
          id: string
          likes: number | null
          notes: string | null
          outlier_multiple: number | null
          owner: string
          placement_id: string | null
          platform: string
          post_url: string
          posted_at: string | null
          reach: number | null
          saves: number | null
          shares: number | null
          snapshot_day: number | null
          source: string
          structure: string | null
          style: string | null
          top_questions: string[] | null
          topic: string | null
          venue_id: string | null
          views: number | null
          why_it_spread: string | null
        }
        ComputedFields: never
        Insert: {
          account_followers?: number | null
          account_handle?: string | null
          account_size?: string | null
          account_url?: string | null
          angle?: string | null
          baseline_views?: number | null
          captured_on?: string
          comments?: number | null
          content_item_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          follows_gained?: number | null
          format?: string | null
          hook_text?: string | null
          hook_type?: string | null
          id?: string
          likes?: number | null
          notes?: string | null
          outlier_multiple?: number | null
          owner: string
          placement_id?: string | null
          platform: string
          post_url: string
          posted_at?: string | null
          reach?: number | null
          saves?: number | null
          shares?: number | null
          snapshot_day?: number | null
          source?: string
          structure?: string | null
          style?: string | null
          top_questions?: string[] | null
          topic?: string | null
          venue_id?: string | null
          views?: number | null
          why_it_spread?: string | null
        }
        Update: {
          account_followers?: number | null
          account_handle?: string | null
          account_size?: string | null
          account_url?: string | null
          angle?: string | null
          baseline_views?: number | null
          captured_on?: string
          comments?: number | null
          content_item_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          follows_gained?: number | null
          format?: string | null
          hook_text?: string | null
          hook_type?: string | null
          id?: string
          likes?: number | null
          notes?: string | null
          outlier_multiple?: number | null
          owner?: string
          placement_id?: string | null
          platform?: string
          post_url?: string
          posted_at?: string | null
          reach?: number | null
          saves?: number | null
          shares?: number | null
          snapshot_day?: number | null
          source?: string
          structure?: string | null
          style?: string | null
          top_questions?: string[] | null
          topic?: string | null
          venue_id?: string | null
          views?: number | null
          why_it_spread?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "post_results_content_item_id_fkey"
            columns: ["content_item_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_results_placement_id_fkey"
            columns: ["placement_id"]
            isOneToOne: false
            referencedRelation: "content_placements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_results_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "post_results_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "post_results_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      product_listings: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          listed_at: string | null
          notes: string | null
          outlet: string
          price: number | null
          product_id: string
          status: string
          updated_at: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          listed_at?: string | null
          notes?: string | null
          outlet: string
          price?: number | null
          product_id: string
          status?: string
          updated_at?: string | null
          url?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          listed_at?: string | null
          notes?: string | null
          outlet?: string
          price?: number | null
          product_id?: string
          status?: string
          updated_at?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_listings_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "channel_products"
            referencedColumns: ["id"]
          },
        ]
      }
      production_jobs: {
        Row: {
          created_at: string
          created_by: string
          current_step: number | null
          goal_kpi_key: string | null
          goal_pillar_key: string | null
          goal_text: string | null
          id: string
          kind: string
          level: number
          money_destination: string | null
          owner_minutes_actual: number | null
          owner_minutes_est: number | null
          parent_job_id: string | null
          project_id: string
          recipe: NonNullable<Json>
          result_links: NonNullable<Json>
          run_state: Json | null
          status: string
          target_id: string | null
          target_key: string | null
          target_type: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          current_step?: number | null
          goal_kpi_key?: string | null
          goal_pillar_key?: string | null
          goal_text?: string | null
          id?: string
          kind: string
          level?: number
          money_destination?: string | null
          owner_minutes_actual?: number | null
          owner_minutes_est?: number | null
          parent_job_id?: string | null
          project_id: string
          recipe?: NonNullable<Json>
          result_links?: NonNullable<Json>
          run_state?: Json | null
          status?: string
          target_id?: string | null
          target_key?: string | null
          target_type?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          current_step?: number | null
          goal_kpi_key?: string | null
          goal_pillar_key?: string | null
          goal_text?: string | null
          id?: string
          kind?: string
          level?: number
          money_destination?: string | null
          owner_minutes_actual?: number | null
          owner_minutes_est?: number | null
          parent_job_id?: string | null
          project_id?: string
          recipe?: NonNullable<Json>
          result_links?: NonNullable<Json>
          run_state?: Json | null
          status?: string
          target_id?: string | null
          target_key?: string | null
          target_type?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "production_jobs_parent_job_id_fkey"
            columns: ["parent_job_id"]
            isOneToOne: false
            referencedRelation: "production_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_jobs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "production_jobs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "production_jobs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          asana_gid: string | null
          assigned_bar_id: string | null
          assigned_bar_name: string | null
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          is_active: boolean
          notes: string | null
          phone: string | null
          role: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          asana_gid?: string | null
          assigned_bar_id?: string | null
          assigned_bar_name?: string | null
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          is_active?: boolean
          notes?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string | null
        }
        Update: {
          asana_gid?: string | null
          assigned_bar_id?: string | null
          assigned_bar_name?: string | null
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean
          notes?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      project_automation_enrollments: {
        Row: {
          approval_mode: string
          automation_key: Database["public"]["Enums"]["automation_key"]
          config: NonNullable<Json>
          created_at: string
          created_by: string | null
          enabled: boolean
          id: string
          project_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approval_mode?: string
          automation_key: Database["public"]["Enums"]["automation_key"]
          config?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          enabled?: boolean
          id?: string
          project_id: string
          updated_at?: string
        }
        Update: {
          approval_mode?: string
          automation_key?: Database["public"]["Enums"]["automation_key"]
          config?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          enabled?: boolean
          id?: string
          project_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_automation_enrollments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_automation_enrollments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_automation_enrollments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      project_customer_list_members: {
        Row: {
          attributes: NonNullable<Json>
          created_at: string
          email: string | null
          id: string
          imported_at: string
          last_visit_at: string | null
          list_id: string
          name: string | null
          phone: string | null
          project_id: string
          segment: string | null
          tags: string[]
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          created_at?: string
          email?: string | null
          id?: string
          imported_at?: string
          last_visit_at?: string | null
          list_id: string
          name?: string | null
          phone?: string | null
          project_id: string
          segment?: string | null
          tags?: string[]
        }
        Update: {
          attributes?: NonNullable<Json>
          created_at?: string
          email?: string | null
          id?: string
          imported_at?: string
          last_visit_at?: string | null
          list_id?: string
          name?: string | null
          phone?: string | null
          project_id?: string
          segment?: string | null
          tags?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "project_customer_list_members_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "project_customer_lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_customer_list_members_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_customer_list_members_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_customer_list_members_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      project_customer_lists: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
          notes: string | null
          project_id: string
          source: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          notes?: string | null
          project_id: string
          source?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          notes?: string | null
          project_id?: string
          source?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_customer_lists_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_customer_lists_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_customer_lists_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      project_foundation_category_overrides: {
        Row: {
          category_key: string
          created_at: string
          description: string | null
          id: string
          is_hidden: boolean
          label: string
          project_id: string
          sort_order: number
          updated_at: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          category_key: string
          created_at?: string
          description?: string | null
          id?: string
          is_hidden?: boolean
          label: string
          project_id: string
          sort_order?: number
          updated_at?: string
          weight?: number
        }
        Update: {
          category_key?: string
          created_at?: string
          description?: string | null
          id?: string
          is_hidden?: boolean
          label?: string
          project_id?: string
          sort_order?: number
          updated_at?: string
          weight?: number
        }
        Relationships: []
      }
      project_foundation_item_overrides: {
        Row: {
          category_key: string
          confidence: number | null
          created_at: string
          description: string | null
          detection_signal: string
          est_dollars_90d: number | null
          est_hours: number | null
          id: string
          is_hidden: boolean
          is_manual_only: boolean
          item_key: string
          label: string
          leverage: number | null
          project_id: string
          recommended_fix: string | null
          severity: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_key: string
          confidence?: number | null
          created_at?: string
          description?: string | null
          detection_signal?: string
          est_dollars_90d?: number | null
          est_hours?: number | null
          id?: string
          is_hidden?: boolean
          is_manual_only?: boolean
          item_key: string
          label: string
          leverage?: number | null
          project_id: string
          recommended_fix?: string | null
          severity?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category_key?: string
          confidence?: number | null
          created_at?: string
          description?: string | null
          detection_signal?: string
          est_dollars_90d?: number | null
          est_hours?: number | null
          id?: string
          is_hidden?: boolean
          is_manual_only?: boolean
          item_key?: string
          label?: string
          leverage?: number | null
          project_id?: string
          recommended_fix?: string | null
          severity?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      project_kpi_values: {
        Row: {
          actual: number | null
          collector_run_id: string | null
          created_at: string | null
          external_observation_id: string | null
          id: string
          kpi_key: string
          measurement_kind: string | null
          note: string | null
          observed_at: string | null
          pillar_key: string
          project_id: string
          score: number | null
          source_provider: string | null
          source_ref: string | null
          updated_at: string | null
          updated_by: string | null
          week_start: string
          window_end: string | null
          window_start: string | null
        }
        ComputedFields: never
        Insert: {
          actual?: number | null
          collector_run_id?: string | null
          created_at?: string | null
          external_observation_id?: string | null
          id?: string
          kpi_key: string
          measurement_kind?: string | null
          note?: string | null
          observed_at?: string | null
          pillar_key: string
          project_id: string
          score?: number | null
          source_provider?: string | null
          source_ref?: string | null
          updated_at?: string | null
          updated_by?: string | null
          week_start: string
          window_end?: string | null
          window_start?: string | null
        }
        Update: {
          actual?: number | null
          collector_run_id?: string | null
          created_at?: string | null
          external_observation_id?: string | null
          id?: string
          kpi_key?: string
          measurement_kind?: string | null
          note?: string | null
          observed_at?: string | null
          pillar_key?: string
          project_id?: string
          score?: number | null
          source_provider?: string | null
          source_ref?: string | null
          updated_at?: string | null
          updated_by?: string | null
          week_start?: string
          window_end?: string | null
          window_start?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_kpi_values_collector_run_id_fkey"
            columns: ["collector_run_id"]
            isOneToOne: false
            referencedRelation: "hq_number_collector_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_kpi_values_external_observation_id_fkey"
            columns: ["external_observation_id"]
            isOneToOne: false
            referencedRelation: "hq_external_observations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_kpi_values_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_kpi_values_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_kpi_values_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      project_kpis: {
        Row: {
          created_at: string | null
          direction: string
          id: string
          is_active: boolean
          kpi_key: string
          kpi_label: string
          pillar_key: string
          project_id: string
          sort_order: number
          source: string
          target: number | null
          unit: string | null
          updated_at: string | null
          weight: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          direction?: string
          id?: string
          is_active?: boolean
          kpi_key: string
          kpi_label: string
          pillar_key: string
          project_id: string
          sort_order?: number
          source?: string
          target?: number | null
          unit?: string | null
          updated_at?: string | null
          weight?: number
        }
        Update: {
          created_at?: string | null
          direction?: string
          id?: string
          is_active?: boolean
          kpi_key?: string
          kpi_label?: string
          pillar_key?: string
          project_id?: string
          sort_order?: number
          source?: string
          target?: number | null
          unit?: string | null
          updated_at?: string | null
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_kpis_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_kpis_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_kpis_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      project_leak_vector_overrides: {
        Row: {
          benchmark: string | null
          created_at: string
          detect_signal: string | null
          dollarize_formula: string | null
          id: string
          name: string
          project_id: string
          risk_multiplier: number
          risk_type: string
          severity: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          benchmark?: string | null
          created_at?: string
          detect_signal?: string | null
          dollarize_formula?: string | null
          id?: string
          name: string
          project_id: string
          risk_multiplier?: number
          risk_type?: string
          severity?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          benchmark?: string | null
          created_at?: string
          detect_signal?: string | null
          dollarize_formula?: string | null
          id?: string
          name?: string
          project_id?: string
          risk_multiplier?: number
          risk_type?: string
          severity?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_leak_vector_overrides_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_leak_vector_overrides_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_leak_vector_overrides_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      project_pillar_overrides: {
        Row: {
          created_at: string
          data_source: string | null
          id: string
          pillar_key: string
          pillar_label: string
          project_id: string
          sort_order: number
          updated_at: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_source?: string | null
          id?: string
          pillar_key: string
          pillar_label: string
          project_id: string
          sort_order?: number
          updated_at?: string
          weight?: number
        }
        Update: {
          created_at?: string
          data_source?: string | null
          id?: string
          pillar_key?: string
          pillar_label?: string
          project_id?: string
          sort_order?: number
          updated_at?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_pillar_overrides_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_pillar_overrides_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_pillar_overrides_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      project_pillar_scores: {
        Row: {
          created_at: string
          id: string
          note: string | null
          pillar_key: string
          project_id: string
          score: number | null
          updated_at: string
          updated_by: string | null
          week_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          pillar_key: string
          project_id: string
          score?: number | null
          updated_at?: string
          updated_by?: string | null
          week_start: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          pillar_key?: string
          project_id?: string
          score?: number | null
          updated_at?: string
          updated_by?: string | null
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_pillar_scores_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_pillar_scores_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_pillar_scores_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      project_qualifier_field_overrides: {
        Row: {
          channel: string | null
          created_at: string
          field_key: string
          field_label: string
          field_type: string
          id: string
          is_shared: boolean
          project_id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel?: string | null
          created_at?: string
          field_key: string
          field_label: string
          field_type?: string
          id?: string
          is_shared?: boolean
          project_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          channel?: string | null
          created_at?: string
          field_key?: string
          field_label?: string
          field_type?: string
          id?: string
          is_shared?: boolean
          project_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_qualifier_field_overrides_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_qualifier_field_overrides_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "project_qualifier_field_overrides_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      project_type_leak_vectors: {
        Row: {
          benchmark: string | null
          created_at: string
          detect_signal: string | null
          dollarize_formula: string | null
          id: string
          name: string
          project_type: string
          risk_multiplier: number
          risk_type: string
          severity: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          benchmark?: string | null
          created_at?: string
          detect_signal?: string | null
          dollarize_formula?: string | null
          id?: string
          name: string
          project_type: string
          risk_multiplier?: number
          risk_type?: string
          severity?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          benchmark?: string | null
          created_at?: string
          detect_signal?: string | null
          dollarize_formula?: string | null
          id?: string
          name?: string
          project_type?: string
          risk_multiplier?: number
          risk_type?: string
          severity?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_project_type_leak_vectors_project_type"
            columns: ["project_type"]
            isOneToOne: false
            referencedRelation: "project_types"
            referencedColumns: ["id"]
          },
        ]
      }
      project_type_qualifier_config: {
        Row: {
          created_at: string
          operation_footprint_options: Json | null
          primary_channel: string | null
          project_type: string
          ready_definition: string | null
          updated_at: string
          urgency_options: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          operation_footprint_options?: Json | null
          primary_channel?: string | null
          project_type: string
          ready_definition?: string | null
          updated_at?: string
          urgency_options?: Json | null
        }
        Update: {
          created_at?: string
          operation_footprint_options?: Json | null
          primary_channel?: string | null
          project_type?: string
          ready_definition?: string | null
          updated_at?: string
          urgency_options?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_project_type_qualifier_config_project_type"
            columns: ["project_type"]
            isOneToOne: true
            referencedRelation: "project_types"
            referencedColumns: ["id"]
          },
        ]
      }
      project_type_qualifier_fields: {
        Row: {
          channel: string | null
          created_at: string
          field_key: string
          field_label: string
          field_type: string
          id: string
          is_shared: boolean
          project_type: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel?: string | null
          created_at?: string
          field_key: string
          field_label: string
          field_type?: string
          id?: string
          is_shared?: boolean
          project_type: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          channel?: string | null
          created_at?: string
          field_key?: string
          field_label?: string
          field_type?: string
          id?: string
          is_shared?: boolean
          project_type?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_project_type_qualifier_fields_project_type"
            columns: ["project_type"]
            isOneToOne: false
            referencedRelation: "project_types"
            referencedColumns: ["id"]
          },
        ]
      }
      project_types: {
        Row: {
          created_at: string
          description: string | null
          display_defaults: NonNullable<Json>
          id: string
          is_vertical: boolean
          label: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_defaults?: NonNullable<Json>
          id: string
          is_vertical?: boolean
          label: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_defaults?: NonNullable<Json>
          id?: string
          is_vertical?: boolean
          label?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      promo_redemptions: {
        Row: {
          created_at: string
          estimated_revenue_lift: number | null
          id: string
          promotion_id: string
          quantity: number | null
          redemption_count: number | null
          redemption_date: string | null
          total_discount_given: number | null
          venue_id: string
          week_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estimated_revenue_lift?: number | null
          id?: string
          promotion_id: string
          quantity?: number | null
          redemption_count?: number | null
          redemption_date?: string | null
          total_discount_given?: number | null
          venue_id: string
          week_id?: string | null
        }
        Update: {
          created_at?: string
          estimated_revenue_lift?: number | null
          id?: string
          promotion_id?: string
          quantity?: number | null
          redemption_count?: number | null
          redemption_date?: string | null
          total_discount_given?: number | null
          venue_id?: string
          week_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "promo_redemptions_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promo_redemptions_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "promo_redemptions_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "promo_redemptions_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promo_redemptions_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "promo_redemptions_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      promotions: {
        Row: {
          created_at: string
          description: string | null
          end_date: string | null
          id: string
          name: string
          promo_type: Database["public"]["Enums"]["promo_type"] | null
          start_date: string | null
          venue_id: string
          week_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          name: string
          promo_type?: Database["public"]["Enums"]["promo_type"] | null
          start_date?: string | null
          venue_id: string
          week_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          name?: string
          promo_type?: Database["public"]["Enums"]["promo_type"] | null
          start_date?: string | null
          venue_id?: string
          week_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "promotions_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "promotions_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "promotions_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotions_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "promotions_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      proposals: {
        Row: {
          company_id: string | null
          content: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: string
          leak_stack_run_id: string | null
          status: string
          title: string
          updated_at: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          content?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          leak_stack_run_id?: string | null
          status?: string
          title: string
          updated_at?: string
          venue_id?: string | null
        }
        Update: {
          company_id?: string | null
          content?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          leak_stack_run_id?: string | null
          status?: string
          title?: string
          updated_at?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proposals_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposals_leak_stack_run_id_fkey"
            columns: ["leak_stack_run_id"]
            isOneToOne: false
            referencedRelation: "leak_stack_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposals_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "proposals_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "proposals_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      prospect_activity: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          kind: string
          prospect_id: string
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind: string
          prospect_id: string
          summary?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          prospect_id?: string
          summary?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prospect_activity_prospect_id_fkey"
            columns: ["prospect_id"]
            isOneToOne: false
            referencedRelation: "prospects"
            referencedColumns: ["id"]
          },
        ]
      }
      prospects: {
        Row: {
          assigned_to: string | null
          attempt_count: number | null
          booked_by: string | null
          brought_by: string | null
          business_name: string
          checked_at: string | null
          city: string | null
          client_cancelled_at: string | null
          closed_by: string | null
          contact_name: string | null
          created_at: string
          dead_reason: string | null
          do_not_contact: boolean
          drafted_message: string | null
          email: string | null
          fit_score: number | null
          found_by: string | null
          id: string
          inbound_lead_id: string | null
          instagram: string | null
          intro_call: Json | null
          last_contact_channel: string | null
          last_contacted_at: string | null
          last_error: string | null
          last_try_part_of_day: string | null
          lead_type: string | null
          leak_run_id: string | null
          leak_total: number | null
          miner_run_id: string | null
          next_follow_up: string | null
          next_try_at: string | null
          niche: string | null
          notes: string | null
          offer: string | null
          opt_out_channel: string | null
          opted_out_at: string | null
          out_of_tries_at: string | null
          outreach_mode: string
          pay_level: string | null
          pending_close: Json | null
          phone: string | null
          place_id: string | null
          platform: string | null
          preview_answers: Json | null
          preview_by: string | null
          preview_job_id: string | null
          preview_link: string | null
          preview_promised_at: string | null
          promoted_company_id: string | null
          promoted_lead_id: string | null
          rating: number | null
          refund_amount: number | null
          refund_note: string | null
          review_count: number | null
          risk_total: number | null
          sell_notes: string | null
          shell_venue_id: string | null
          snapshot: Json | null
          source: string
          source_url: string | null
          status: string
          text_ok: boolean | null
          text_ok_at: string | null
          text_ok_by: string | null
          their_words: string | null
          time_zone: string | null
          updated_at: string
          website: string | null
          won_confirmed_at: string | null
          won_confirmed_by: string | null
          won_monthly_amount: number | null
          won_package_id: string | null
          won_setup_amount: number | null
          working_by: string | null
          working_until: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          attempt_count?: number | null
          booked_by?: string | null
          brought_by?: string | null
          business_name: string
          checked_at?: string | null
          city?: string | null
          client_cancelled_at?: string | null
          closed_by?: string | null
          contact_name?: string | null
          created_at?: string
          dead_reason?: string | null
          do_not_contact?: boolean
          drafted_message?: string | null
          email?: string | null
          fit_score?: number | null
          found_by?: string | null
          id?: string
          inbound_lead_id?: string | null
          instagram?: string | null
          intro_call?: Json | null
          last_contact_channel?: string | null
          last_contacted_at?: string | null
          last_error?: string | null
          last_try_part_of_day?: string | null
          lead_type?: string | null
          leak_run_id?: string | null
          leak_total?: number | null
          miner_run_id?: string | null
          next_follow_up?: string | null
          next_try_at?: string | null
          niche?: string | null
          notes?: string | null
          offer?: string | null
          opt_out_channel?: string | null
          opted_out_at?: string | null
          out_of_tries_at?: string | null
          outreach_mode?: string
          pay_level?: string | null
          pending_close?: Json | null
          phone?: string | null
          place_id?: string | null
          platform?: string | null
          preview_answers?: Json | null
          preview_by?: string | null
          preview_job_id?: string | null
          preview_link?: string | null
          preview_promised_at?: string | null
          promoted_company_id?: string | null
          promoted_lead_id?: string | null
          rating?: number | null
          refund_amount?: number | null
          refund_note?: string | null
          review_count?: number | null
          risk_total?: number | null
          sell_notes?: string | null
          shell_venue_id?: string | null
          snapshot?: Json | null
          source?: string
          source_url?: string | null
          status?: string
          text_ok?: boolean | null
          text_ok_at?: string | null
          text_ok_by?: string | null
          their_words?: string | null
          time_zone?: string | null
          updated_at?: string
          website?: string | null
          won_confirmed_at?: string | null
          won_confirmed_by?: string | null
          won_monthly_amount?: number | null
          won_package_id?: string | null
          won_setup_amount?: number | null
          working_by?: string | null
          working_until?: string | null
        }
        Update: {
          assigned_to?: string | null
          attempt_count?: number | null
          booked_by?: string | null
          brought_by?: string | null
          business_name?: string
          checked_at?: string | null
          city?: string | null
          client_cancelled_at?: string | null
          closed_by?: string | null
          contact_name?: string | null
          created_at?: string
          dead_reason?: string | null
          do_not_contact?: boolean
          drafted_message?: string | null
          email?: string | null
          fit_score?: number | null
          found_by?: string | null
          id?: string
          inbound_lead_id?: string | null
          instagram?: string | null
          intro_call?: Json | null
          last_contact_channel?: string | null
          last_contacted_at?: string | null
          last_error?: string | null
          last_try_part_of_day?: string | null
          lead_type?: string | null
          leak_run_id?: string | null
          leak_total?: number | null
          miner_run_id?: string | null
          next_follow_up?: string | null
          next_try_at?: string | null
          niche?: string | null
          notes?: string | null
          offer?: string | null
          opt_out_channel?: string | null
          opted_out_at?: string | null
          out_of_tries_at?: string | null
          outreach_mode?: string
          pay_level?: string | null
          pending_close?: Json | null
          phone?: string | null
          place_id?: string | null
          platform?: string | null
          preview_answers?: Json | null
          preview_by?: string | null
          preview_job_id?: string | null
          preview_link?: string | null
          preview_promised_at?: string | null
          promoted_company_id?: string | null
          promoted_lead_id?: string | null
          rating?: number | null
          refund_amount?: number | null
          refund_note?: string | null
          review_count?: number | null
          risk_total?: number | null
          sell_notes?: string | null
          shell_venue_id?: string | null
          snapshot?: Json | null
          source?: string
          source_url?: string | null
          status?: string
          text_ok?: boolean | null
          text_ok_at?: string | null
          text_ok_by?: string | null
          their_words?: string | null
          time_zone?: string | null
          updated_at?: string
          website?: string | null
          won_confirmed_at?: string | null
          won_confirmed_by?: string | null
          won_monthly_amount?: number | null
          won_package_id?: string | null
          won_setup_amount?: number | null
          working_by?: string | null
          working_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prospects_inbound_lead_id_fkey"
            columns: ["inbound_lead_id"]
            isOneToOne: false
            referencedRelation: "inbound_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prospects_leak_run_id_fkey"
            columns: ["leak_run_id"]
            isOneToOne: false
            referencedRelation: "leak_stack_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prospects_miner_run_fk"
            columns: ["miner_run_id"]
            isOneToOne: false
            referencedRelation: "miner_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prospects_niche_fkey"
            columns: ["niche"]
            isOneToOne: false
            referencedRelation: "project_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prospects_preview_job_id_fkey"
            columns: ["preview_job_id"]
            isOneToOne: false
            referencedRelation: "agent_handoffs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prospects_won_package_id_fkey"
            columns: ["won_package_id"]
            isOneToOne: false
            referencedRelation: "starter_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      public_audit_requests: {
        Row: {
          business_name: string
          city: string
          created_at: string
          email: string | null
          email_captured_at: string | null
          full_result: Json | null
          id: string
          ip_hash: string | null
          operation_footprint: string
          place_id: string | null
          redacted_result: Json | null
          shell_venue_id: string | null
          status: string
          status_detail: string | null
          token: string
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          business_name: string
          city: string
          created_at?: string
          email?: string | null
          email_captured_at?: string | null
          full_result?: Json | null
          id?: string
          ip_hash?: string | null
          operation_footprint: string
          place_id?: string | null
          redacted_result?: Json | null
          shell_venue_id?: string | null
          status?: string
          status_detail?: string | null
          token: string
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          business_name?: string
          city?: string
          created_at?: string
          email?: string | null
          email_captured_at?: string | null
          full_result?: Json | null
          id?: string
          ip_hash?: string | null
          operation_footprint?: string
          place_id?: string | null
          redacted_result?: Json | null
          shell_venue_id?: string | null
          status?: string
          status_detail?: string | null
          token?: string
          updated_at?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "public_audit_requests_shell_venue_id_fkey"
            columns: ["shell_venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "public_audit_requests_shell_venue_id_fkey"
            columns: ["shell_venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "public_audit_requests_shell_venue_id_fkey"
            columns: ["shell_venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      reactivation_campaign_runs: {
        Row: {
          created_at: string
          created_by: string | null
          ended_at: string | null
          id: string
          list_id: string | null
          name: string | null
          offer_snapshot: NonNullable<Json>
          project_id: string
          queued_count: number
          segment_snapshot: NonNullable<Json>
          started_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          ended_at?: string | null
          id?: string
          list_id?: string | null
          name?: string | null
          offer_snapshot?: NonNullable<Json>
          project_id: string
          queued_count?: number
          segment_snapshot?: NonNullable<Json>
          started_at?: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          ended_at?: string | null
          id?: string
          list_id?: string | null
          name?: string | null
          offer_snapshot?: NonNullable<Json>
          project_id?: string
          queued_count?: number
          segment_snapshot?: NonNullable<Json>
          started_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reactivation_campaign_runs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "reactivation_campaign_runs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "reactivation_campaign_runs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      recovery_reports: {
        Row: {
          created_at: string
          estimate_basis: NonNullable<Json>
          estimated_dollars: number
          generated_at: string
          id: string
          metrics: NonNullable<Json>
          narrative: string | null
          narrative_edited: boolean
          period_end: string
          period_start: string
          project_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          sent_at: string | null
          share_referral_footer: boolean
          share_token: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estimate_basis?: NonNullable<Json>
          estimated_dollars?: number
          generated_at?: string
          id?: string
          metrics?: NonNullable<Json>
          narrative?: string | null
          narrative_edited?: boolean
          period_end: string
          period_start: string
          project_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          sent_at?: string | null
          share_referral_footer?: boolean
          share_token?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          estimate_basis?: NonNullable<Json>
          estimated_dollars?: number
          generated_at?: string
          id?: string
          metrics?: NonNullable<Json>
          narrative?: string | null
          narrative_edited?: boolean
          period_end?: string
          period_start?: string
          project_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          sent_at?: string | null
          share_referral_footer?: boolean
          share_token?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recovery_reports_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "recovery_reports_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "recovery_reports_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      review_extraction_runs: {
        Row: {
          error: string | null
          model: string | null
          ok: boolean
          processed_at: string
          review_id: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          error?: string | null
          model?: string | null
          ok?: boolean
          processed_at?: string
          review_id: string
          venue_id: string
        }
        Update: {
          error?: string | null
          model?: string | null
          ok?: boolean
          processed_at?: string
          review_id?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_extraction_runs_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: true
            referencedRelation: "google_reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      review_request_runs: {
        Row: {
          created_at: string
          created_by: string | null
          fired_at: string
          id: string
          project_id: string
          queued_message_id: string | null
          status: string
          trigger_ref: string | null
          trigger_source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          fired_at?: string
          id?: string
          project_id: string
          queued_message_id?: string | null
          status?: string
          trigger_ref?: string | null
          trigger_source: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          fired_at?: string
          id?: string
          project_id?: string
          queued_message_id?: string | null
          status?: string
          trigger_ref?: string | null
          trigger_source?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_request_runs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "review_request_runs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "review_request_runs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      review_snapshots: {
        Row: {
          bar_id: string
          created_at: string
          google_rating: number | null
          google_review_count: number | null
          id: string
          rating_change: number | null
          snapshot_date: string
          yelp_rating: number | null
          yelp_review_count: number | null
        }
        ComputedFields: never
        Insert: {
          bar_id: string
          created_at?: string
          google_rating?: number | null
          google_review_count?: number | null
          id?: string
          rating_change?: number | null
          snapshot_date: string
          yelp_rating?: number | null
          yelp_review_count?: number | null
        }
        Update: {
          bar_id?: string
          created_at?: string
          google_rating?: number | null
          google_review_count?: number | null
          id?: string
          rating_change?: number | null
          snapshot_date?: string
          yelp_rating?: number | null
          yelp_review_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "review_snapshots_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "review_snapshots_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "review_snapshots_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      review_themes: {
        Row: {
          confidence: string
          context: string | null
          created_at: string
          excerpt: string | null
          id: string
          review_id: string
          theme_category: string
          theme_label: string
          theme_sentiment: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          confidence?: string
          context?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          review_id: string
          theme_category: string
          theme_label: string
          theme_sentiment: string
          venue_id: string
        }
        Update: {
          confidence?: string
          context?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          review_id?: string
          theme_category?: string
          theme_label?: string
          theme_sentiment?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_themes_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "google_reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      role_page_defaults: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          page_key: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          id?: string
          page_key: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          page_key?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
        }
        Relationships: []
      }
      sales_settings: {
        Row: {
          key: string
          updated_at: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string | null
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      sculpture_site_mappings: {
        Row: {
          created_at: string
          id: string
          site_id: string
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          site_id: string
          updated_at?: string
          venue_id: string
        }
        Update: {
          created_at?: string
          id?: string
          site_id?: string
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sculpture_site_mappings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "sculpture_site_mappings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "sculpture_site_mappings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      secret_shop_audits: {
        Row: {
          amount_spent: number | null
          arrival_time: string | null
          business_level: string | null
          created_at: string
          departure_time: string | null
          duration_minutes: number | null
          failed_areas: string | null
          failed_questions: string[] | null
          guest_count_estimate: number | null
          id: string
          notes: string | null
          party_size: number | null
          positives: string | null
          report_pdf_url: string | null
          scores_detail: NonNullable<Json>
          server_bartender_name: string | null
          shop_date: string
          shop_day: string | null
          shopper_age: number | null
          shopper_gender: string | null
          summary_narrative: string | null
          top_performers: string[] | null
          total_points_earned: number | null
          total_points_possible: number | null
          total_score_pct: number | null
          venue_id: string
          week_id: string
        }
        ComputedFields: never
        Insert: {
          amount_spent?: number | null
          arrival_time?: string | null
          business_level?: string | null
          created_at?: string
          departure_time?: string | null
          duration_minutes?: number | null
          failed_areas?: string | null
          failed_questions?: string[] | null
          guest_count_estimate?: number | null
          id?: string
          notes?: string | null
          party_size?: number | null
          positives?: string | null
          report_pdf_url?: string | null
          scores_detail?: NonNullable<Json>
          server_bartender_name?: string | null
          shop_date: string
          shop_day?: string | null
          shopper_age?: number | null
          shopper_gender?: string | null
          summary_narrative?: string | null
          top_performers?: string[] | null
          total_points_earned?: number | null
          total_points_possible?: number | null
          total_score_pct?: number | null
          venue_id: string
          week_id: string
        }
        Update: {
          amount_spent?: number | null
          arrival_time?: string | null
          business_level?: string | null
          created_at?: string
          departure_time?: string | null
          duration_minutes?: number | null
          failed_areas?: string | null
          failed_questions?: string[] | null
          guest_count_estimate?: number | null
          id?: string
          notes?: string | null
          party_size?: number | null
          positives?: string | null
          report_pdf_url?: string | null
          scores_detail?: NonNullable<Json>
          server_bartender_name?: string | null
          shop_date?: string
          shop_day?: string | null
          shopper_age?: number | null
          shopper_gender?: string | null
          summary_narrative?: string | null
          top_performers?: string[] | null
          total_points_earned?: number | null
          total_points_possible?: number | null
          total_score_pct?: number | null
          venue_id?: string
          week_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "secret_shop_audits_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "secret_shop_audits_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "secret_shop_audits_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "secret_shop_audits_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "secret_shop_audits_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      service_offers: {
        Row: {
          best_target: string | null
          created_at: string
          created_by: string | null
          deliverables: string | null
          description: string | null
          id: string
          name: string
          premium_price: number | null
          problem_solved: string | null
          project_id: string | null
          starter_price: number | null
          status: string
          timeline: string | null
          updated_at: string
          who_its_for: string | null
        }
        ComputedFields: never
        Insert: {
          best_target?: string | null
          created_at?: string
          created_by?: string | null
          deliverables?: string | null
          description?: string | null
          id?: string
          name: string
          premium_price?: number | null
          problem_solved?: string | null
          project_id?: string | null
          starter_price?: number | null
          status?: string
          timeline?: string | null
          updated_at?: string
          who_its_for?: string | null
        }
        Update: {
          best_target?: string | null
          created_at?: string
          created_by?: string | null
          deliverables?: string | null
          description?: string | null
          id?: string
          name?: string
          premium_price?: number | null
          problem_solved?: string | null
          project_id?: string | null
          starter_price?: number | null
          status?: string
          timeline?: string | null
          updated_at?: string
          who_its_for?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_offers_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "service_offers_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "service_offers_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      service_package_items: {
        Row: {
          created_at: string
          id: string
          label: string
          package_id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label: string
          package_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          package_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_package_items_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "service_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      service_packages: {
        Row: {
          created_at: string
          currency: string
          description: string | null
          fulfillment_bundle_id: string | null
          id: string
          is_active: boolean
          monthly_price: number
          name: string
          one_time_price: number
          price_note: string | null
          primary_channel: string | null
          sort_order: number
          tier: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          description?: string | null
          fulfillment_bundle_id?: string | null
          id?: string
          is_active?: boolean
          monthly_price?: number
          name: string
          one_time_price?: number
          price_note?: string | null
          primary_channel?: string | null
          sort_order?: number
          tier?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          description?: string | null
          fulfillment_bundle_id?: string | null
          id?: string
          is_active?: boolean
          monthly_price?: number
          name?: string
          one_time_price?: number
          price_note?: string | null
          primary_channel?: string | null
          sort_order?: number
          tier?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_packages_fulfillment_bundle_id_fkey"
            columns: ["fulfillment_bundle_id"]
            isOneToOne: false
            referencedRelation: "automation_bundles"
            referencedColumns: ["id"]
          },
        ]
      }
      service_pages: {
        Row: {
          audience_body: string | null
          audience_heading: string | null
          created_at: string
          eyebrow: string | null
          family_path: string
          group_key: string
          group_label: string
          headline: string
          headline_accent: string | null
          icon: string | null
          id: string
          included: NonNullable<Json>
          industries: NonNullable<Json>
          intro: string
          meta_description: string | null
          meta_title: string | null
          name: string
          published: boolean
          related: NonNullable<Json>
          slug: string
          sort_order: number
          summary: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience_body?: string | null
          audience_heading?: string | null
          created_at?: string
          eyebrow?: string | null
          family_path: string
          group_key: string
          group_label: string
          headline: string
          headline_accent?: string | null
          icon?: string | null
          id?: string
          included?: NonNullable<Json>
          industries?: NonNullable<Json>
          intro: string
          meta_description?: string | null
          meta_title?: string | null
          name: string
          published?: boolean
          related?: NonNullable<Json>
          slug: string
          sort_order?: number
          summary?: string | null
          updated_at?: string
        }
        Update: {
          audience_body?: string | null
          audience_heading?: string | null
          created_at?: string
          eyebrow?: string | null
          family_path?: string
          group_key?: string
          group_label?: string
          headline?: string
          headline_accent?: string | null
          icon?: string | null
          id?: string
          included?: NonNullable<Json>
          industries?: NonNullable<Json>
          intro?: string
          meta_description?: string | null
          meta_title?: string | null
          name?: string
          published?: boolean
          related?: NonNullable<Json>
          slug?: string
          sort_order?: number
          summary?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      shift_feedback: {
        Row: {
          bar_id: string
          comment: string | null
          created_at: string | null
          employee_id: number | null
          employee_name: string | null
          feedback_date: string
          id: string
          location_id: number | null
          rating: number
          seven_shifts_id: number | null
          shift_end: string | null
          shift_id: number | null
          shift_start: string | null
        }
        ComputedFields: never
        Insert: {
          bar_id: string
          comment?: string | null
          created_at?: string | null
          employee_id?: number | null
          employee_name?: string | null
          feedback_date: string
          id?: string
          location_id?: number | null
          rating: number
          seven_shifts_id?: number | null
          shift_end?: string | null
          shift_id?: number | null
          shift_start?: string | null
        }
        Update: {
          bar_id?: string
          comment?: string | null
          created_at?: string | null
          employee_id?: number | null
          employee_name?: string | null
          feedback_date?: string
          id?: string
          location_id?: number | null
          rating?: number
          seven_shifts_id?: number | null
          shift_end?: string | null
          shift_id?: number | null
          shift_start?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shift_feedback_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "shift_feedback_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "shift_feedback_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      shift_logs: {
        Row: {
          ai_auto_tags: Json | null
          ai_sentiment: string | null
          ai_severity: string | null
          ai_summary: string | null
          asana_comment_gid: string | null
          asana_source_id: string | null
          asana_source_label: string | null
          asana_task_gid: string | null
          author_name: string | null
          author_user_id: string | null
          bar_id: string
          boh_rating: number | null
          callout_names: string | null
          callouts: number | null
          coaching_notes: Json | null
          comment_created_at: string | null
          comp_reasons: string | null
          comps_given: number | null
          created_at: string
          date: string
          day_id: string | null
          description: string | null
          foh_rating: number | null
          follow_up_needed: boolean | null
          follow_up_task_id: string | null
          guest_complaints: Json | null
          guest_compliments: Json | null
          guest_vibe: string | null
          handoff_notes: string | null
          headlines: string | null
          hospitality_rating: number | null
          id: string
          improvement_suggestions: string | null
          is_draft: boolean
          is_parsed: boolean
          is_processed: boolean
          items_86d: Json | null
          log_category: string | null
          log_intent: string | null
          log_type: string | null
          low_stock: Json | null
          maintenance_issues: Json | null
          new_customers: Json | null
          pacing: string | null
          processed_at: string | null
          product_rating: number | null
          raw_text: string | null
          safety_concerns: Json | null
          shift: string | null
          shift_challenges: string | null
          shift_summary: string | null
          shift_wins: string | null
          source: string | null
          staff_highlights: Json | null
          staffing_notes: string | null
          submitted_at: string | null
          team_energy: string | null
          tomorrow_focus: string | null
          updated_at: string
          venue_id: string | null
          voice_audio_url: string | null
          voice_transcript: string | null
          week_id: string | null
        }
        ComputedFields: never
        Insert: {
          ai_auto_tags?: Json | null
          ai_sentiment?: string | null
          ai_severity?: string | null
          ai_summary?: string | null
          asana_comment_gid?: string | null
          asana_source_id?: string | null
          asana_source_label?: string | null
          asana_task_gid?: string | null
          author_name?: string | null
          author_user_id?: string | null
          bar_id: string
          boh_rating?: number | null
          callout_names?: string | null
          callouts?: number | null
          coaching_notes?: Json | null
          comment_created_at?: string | null
          comp_reasons?: string | null
          comps_given?: number | null
          created_at?: string
          date: string
          day_id?: string | null
          description?: string | null
          foh_rating?: number | null
          follow_up_needed?: boolean | null
          follow_up_task_id?: string | null
          guest_complaints?: Json | null
          guest_compliments?: Json | null
          guest_vibe?: string | null
          handoff_notes?: string | null
          headlines?: string | null
          hospitality_rating?: number | null
          id?: string
          improvement_suggestions?: string | null
          is_draft?: boolean
          is_parsed?: boolean
          is_processed?: boolean
          items_86d?: Json | null
          log_category?: string | null
          log_intent?: string | null
          log_type?: string | null
          low_stock?: Json | null
          maintenance_issues?: Json | null
          new_customers?: Json | null
          pacing?: string | null
          processed_at?: string | null
          product_rating?: number | null
          raw_text?: string | null
          safety_concerns?: Json | null
          shift?: string | null
          shift_challenges?: string | null
          shift_summary?: string | null
          shift_wins?: string | null
          source?: string | null
          staff_highlights?: Json | null
          staffing_notes?: string | null
          submitted_at?: string | null
          team_energy?: string | null
          tomorrow_focus?: string | null
          updated_at?: string
          venue_id?: string | null
          voice_audio_url?: string | null
          voice_transcript?: string | null
          week_id?: string | null
        }
        Update: {
          ai_auto_tags?: Json | null
          ai_sentiment?: string | null
          ai_severity?: string | null
          ai_summary?: string | null
          asana_comment_gid?: string | null
          asana_source_id?: string | null
          asana_source_label?: string | null
          asana_task_gid?: string | null
          author_name?: string | null
          author_user_id?: string | null
          bar_id?: string
          boh_rating?: number | null
          callout_names?: string | null
          callouts?: number | null
          coaching_notes?: Json | null
          comment_created_at?: string | null
          comp_reasons?: string | null
          comps_given?: number | null
          created_at?: string
          date?: string
          day_id?: string | null
          description?: string | null
          foh_rating?: number | null
          follow_up_needed?: boolean | null
          follow_up_task_id?: string | null
          guest_complaints?: Json | null
          guest_compliments?: Json | null
          guest_vibe?: string | null
          handoff_notes?: string | null
          headlines?: string | null
          hospitality_rating?: number | null
          id?: string
          improvement_suggestions?: string | null
          is_draft?: boolean
          is_parsed?: boolean
          is_processed?: boolean
          items_86d?: Json | null
          log_category?: string | null
          log_intent?: string | null
          log_type?: string | null
          low_stock?: Json | null
          maintenance_issues?: Json | null
          new_customers?: Json | null
          pacing?: string | null
          processed_at?: string | null
          product_rating?: number | null
          raw_text?: string | null
          safety_concerns?: Json | null
          shift?: string | null
          shift_challenges?: string | null
          shift_summary?: string | null
          shift_wins?: string | null
          source?: string | null
          staff_highlights?: Json | null
          staffing_notes?: string | null
          submitted_at?: string | null
          team_energy?: string | null
          tomorrow_focus?: string | null
          updated_at?: string
          venue_id?: string | null
          voice_audio_url?: string | null
          voice_transcript?: string | null
          week_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shift_logs_asana_source_id_fkey"
            columns: ["asana_source_id"]
            isOneToOne: false
            referencedRelation: "venue_asana_log_sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_logs_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "shift_logs_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "shift_logs_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_logs_day_id_fkey"
            columns: ["day_id"]
            isOneToOne: false
            referencedRelation: "days"
            referencedColumns: ["id"]
          },
        ]
      }
      site_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          is_internal: boolean
          label: string | null
          path: string
          referrer: string | null
          session_id: string | null
          src: string | null
          vertical: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          is_internal?: boolean
          label?: string | null
          path: string
          referrer?: string | null
          session_id?: string | null
          src?: string | null
          vertical?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          is_internal?: boolean
          label?: string | null
          path?: string
          referrer?: string | null
          session_id?: string | null
          src?: string | null
          vertical?: string | null
        }
        Relationships: []
      }
      site_orders: {
        Row: {
          amount_cents: number | null
          business_name: string | null
          created_at: string
          currency: string | null
          email: string | null
          id: string
          lead_id: string | null
          mode: string | null
          name: string | null
          product_key: string
          raw: Json | null
          source_vertical: string | null
          src: string | null
          status: string
          stripe_customer_id: string | null
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number | null
          business_name?: string | null
          created_at?: string
          currency?: string | null
          email?: string | null
          id?: string
          lead_id?: string | null
          mode?: string | null
          name?: string | null
          product_key: string
          raw?: Json | null
          source_vertical?: string | null
          src?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_cents?: number | null
          business_name?: string | null
          created_at?: string
          currency?: string | null
          email?: string | null
          id?: string
          lead_id?: string | null
          mode?: string | null
          name?: string | null
          product_key?: string
          raw?: Json | null
          source_vertical?: string | null
          src?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_orders_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "inbound_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      social_media_posts: {
        Row: {
          boost_spend: number | null
          clicks: number | null
          comments: number | null
          content: string | null
          created_at: string
          description: string | null
          engagement_rate: number | null
          id: string
          impressions: number | null
          is_boosted: boolean | null
          likes: number | null
          platform: Database["public"]["Enums"]["social_platform"]
          post_date: string | null
          post_type: Database["public"]["Enums"]["post_type"] | null
          post_url: string | null
          profile_visits: number | null
          reach: number | null
          saves: number | null
          shares: number | null
          venue_id: string
          video_watch_time: number | null
          views: number | null
          week_id: string | null
        }
        ComputedFields: never
        Insert: {
          boost_spend?: number | null
          clicks?: number | null
          comments?: number | null
          content?: string | null
          created_at?: string
          description?: string | null
          engagement_rate?: number | null
          id?: string
          impressions?: number | null
          is_boosted?: boolean | null
          likes?: number | null
          platform: Database["public"]["Enums"]["social_platform"]
          post_date?: string | null
          post_type?: Database["public"]["Enums"]["post_type"] | null
          post_url?: string | null
          profile_visits?: number | null
          reach?: number | null
          saves?: number | null
          shares?: number | null
          venue_id: string
          video_watch_time?: number | null
          views?: number | null
          week_id?: string | null
        }
        Update: {
          boost_spend?: number | null
          clicks?: number | null
          comments?: number | null
          content?: string | null
          created_at?: string
          description?: string | null
          engagement_rate?: number | null
          id?: string
          impressions?: number | null
          is_boosted?: boolean | null
          likes?: number | null
          platform?: Database["public"]["Enums"]["social_platform"]
          post_date?: string | null
          post_type?: Database["public"]["Enums"]["post_type"] | null
          post_url?: string | null
          profile_visits?: number | null
          reach?: number | null
          saves?: number | null
          shares?: number | null
          venue_id?: string
          video_watch_time?: number | null
          views?: number | null
          week_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "social_media_posts_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "social_media_posts_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "social_media_posts_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_media_posts_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "social_media_posts_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_announcements: {
        Row: {
          bar_id: string
          created_at: string
          created_by: string
          departments: string[]
          expires_at: string | null
          id: string
          message: string
          title: string
          urgent: boolean
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          bar_id: string
          created_at?: string
          created_by: string
          departments?: string[]
          expires_at?: string | null
          id?: string
          message: string
          title: string
          urgent?: boolean
          venue_id?: string | null
        }
        Update: {
          bar_id?: string
          created_at?: string
          created_by?: string
          departments?: string[]
          expires_at?: string | null
          id?: string
          message?: string
          title?: string
          urgent?: boolean
          venue_id?: string | null
        }
        Relationships: []
      }
      starter_packages: {
        Row: {
          created_at: string
          id: string
          items: NonNullable<Json>
          name: string
          price: string
          price_label: string
          price_note: string | null
          published: boolean
          services: NonNullable<Json>
          slug: string
          sort_order: number
          stage_label: string
          stage_level: number
          tagline: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          items?: NonNullable<Json>
          name: string
          price?: string
          price_label?: string
          price_note?: string | null
          published?: boolean
          services?: NonNullable<Json>
          slug: string
          sort_order?: number
          stage_label: string
          stage_level?: number
          tagline?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          items?: NonNullable<Json>
          name?: string
          price?: string
          price_label?: string
          price_note?: string | null
          published?: boolean
          services?: NonNullable<Json>
          slug?: string
          sort_order?: number
          stage_label?: string
          stage_level?: number
          tagline?: string
          updated_at?: string
        }
        Relationships: []
      }
      suppressed_insights: {
        Row: {
          bar_id: string | null
          created_at: string
          current_value: number | null
          id: string
          original_payload: Json | null
          source_metric: string
          suspected_reason: string
          threshold_used: string | null
          trailing_mean: number | null
          trailing_n: number | null
          trailing_sd: number | null
          venue_id: string | null
          would_have_fired_for_date: string | null
        }
        ComputedFields: never
        Insert: {
          bar_id?: string | null
          created_at?: string
          current_value?: number | null
          id?: string
          original_payload?: Json | null
          source_metric: string
          suspected_reason?: string
          threshold_used?: string | null
          trailing_mean?: number | null
          trailing_n?: number | null
          trailing_sd?: number | null
          venue_id?: string | null
          would_have_fired_for_date?: string | null
        }
        Update: {
          bar_id?: string | null
          created_at?: string
          current_value?: number | null
          id?: string
          original_payload?: Json | null
          source_metric?: string
          suspected_reason?: string
          threshold_used?: string | null
          trailing_mean?: number | null
          trailing_n?: number | null
          trailing_sd?: number | null
          venue_id?: string | null
          would_have_fired_for_date?: string | null
        }
        Relationships: []
      }
      suppressed_metrics: {
        Row: {
          bar_id: string | null
          created_at: string
          days_present: number | null
          details: Json | null
          gate: string
          id: string
          metric_key: string
          reason: string
          threshold: number | null
          valid_days: number | null
          venue_id: string | null
          week_start: string
        }
        ComputedFields: never
        Insert: {
          bar_id?: string | null
          created_at?: string
          days_present?: number | null
          details?: Json | null
          gate: string
          id?: string
          metric_key: string
          reason: string
          threshold?: number | null
          valid_days?: number | null
          venue_id?: string | null
          week_start: string
        }
        Update: {
          bar_id?: string | null
          created_at?: string
          days_present?: number | null
          details?: Json | null
          gate?: string
          id?: string
          metric_key?: string
          reason?: string
          threshold?: number | null
          valid_days?: number | null
          venue_id?: string | null
          week_start?: string
        }
        Relationships: []
      }
      sync_runs: {
        Row: {
          ai_cost_usd: number | null
          ai_latency_ms: number | null
          alert_task_gid: string | null
          bar_id: string
          completed_at: string | null
          completion_tokens: number | null
          error_message: string | null
          id: string
          metadata: Json | null
          notes: string | null
          prompt_tokens: number | null
          records_created: number | null
          records_processed: number | null
          records_updated: number | null
          started_at: string
          status: string
          sync_type: string
          week_id: string | null
        }
        ComputedFields: never
        Insert: {
          ai_cost_usd?: number | null
          ai_latency_ms?: number | null
          alert_task_gid?: string | null
          bar_id: string
          completed_at?: string | null
          completion_tokens?: number | null
          error_message?: string | null
          id?: string
          metadata?: Json | null
          notes?: string | null
          prompt_tokens?: number | null
          records_created?: number | null
          records_processed?: number | null
          records_updated?: number | null
          started_at?: string
          status?: string
          sync_type: string
          week_id?: string | null
        }
        Update: {
          ai_cost_usd?: number | null
          ai_latency_ms?: number | null
          alert_task_gid?: string | null
          bar_id?: string
          completed_at?: string | null
          completion_tokens?: number | null
          error_message?: string | null
          id?: string
          metadata?: Json | null
          notes?: string | null
          prompt_tokens?: number | null
          records_created?: number | null
          records_processed?: number | null
          records_updated?: number | null
          started_at?: string
          status?: string
          sync_type?: string
          week_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sync_runs_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "sync_runs_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "sync_runs_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      task_activity: {
        Row: {
          action: string
          created_at: string
          id: string
          new_value: string | null
          old_value: string | null
          task_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          new_value?: string | null
          old_value?: string | null
          task_id: string
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          new_value?: string | null
          old_value?: string | null
          task_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "task_activity_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_activity_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      task_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          mentions: Json | null
          task_id: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          mentions?: Json | null
          task_id: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          mentions?: Json | null
          task_id?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "task_comments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      task_performance_briefs: {
        Row: {
          bar_id: string
          generated_at: string
          long_brief: string | null
          short_brief: string | null
          week_id: string
        }
        ComputedFields: never
        Insert: {
          bar_id: string
          generated_at?: string
          long_brief?: string | null
          short_brief?: string | null
          week_id: string
        }
        Update: {
          bar_id?: string
          generated_at?: string
          long_brief?: string | null
          short_brief?: string | null
          week_id?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          action_card_id: string | null
          assignee_id: string | null
          bar_id: string
          completed_at: string | null
          content_item_id: string | null
          created_at: string
          created_by: string | null
          description: string | null
          due_date: string | null
          estimated_minutes: number | null
          id: string
          priority: Database["public"]["Enums"]["task_priority"]
          status: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_card_id?: string | null
          assignee_id?: string | null
          bar_id: string
          completed_at?: string | null
          content_item_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          estimated_minutes?: number | null
          id?: string
          priority?: Database["public"]["Enums"]["task_priority"]
          status?: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at?: string
          venue_id?: string | null
        }
        Update: {
          action_card_id?: string | null
          assignee_id?: string | null
          bar_id?: string
          completed_at?: string | null
          content_item_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          estimated_minutes?: number | null
          id?: string
          priority?: Database["public"]["Enums"]["task_priority"]
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
          updated_at?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tasks_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_content_item_id_fkey"
            columns: ["content_item_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      testimonials: {
        Row: {
          business: string | null
          created_at: string
          id: string
          name: string
          published: boolean
          quote: string
          role: string | null
          sort_order: number
          source: string | null
        }
        ComputedFields: never
        Insert: {
          business?: string | null
          created_at?: string
          id?: string
          name: string
          published?: boolean
          quote: string
          role?: string | null
          sort_order?: number
          source?: string | null
        }
        Update: {
          business?: string | null
          created_at?: string
          id?: string
          name?: string
          published?: boolean
          quote?: string
          role?: string | null
          sort_order?: number
          source?: string | null
        }
        Relationships: []
      }
      time_entries: {
        Row: {
          auto_clocked_out: boolean | null
          business_date: string
          created_at: string
          deleted: boolean | null
          employee_id: string | null
          hourly_wage: number | null
          id: string
          in_date: string
          modified_date: string | null
          out_date: string | null
          overtime_hours: number | null
          raw: Json | null
          regular_hours: number | null
          toast_employee_guid: string
          toast_entry_guid: string
          toast_job_guid: string | null
          toast_job_title: string | null
          toast_shift_guid: string | null
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          auto_clocked_out?: boolean | null
          business_date: string
          created_at?: string
          deleted?: boolean | null
          employee_id?: string | null
          hourly_wage?: number | null
          id?: string
          in_date: string
          modified_date?: string | null
          out_date?: string | null
          overtime_hours?: number | null
          raw?: Json | null
          regular_hours?: number | null
          toast_employee_guid: string
          toast_entry_guid: string
          toast_job_guid?: string | null
          toast_job_title?: string | null
          toast_shift_guid?: string | null
          updated_at?: string
          venue_id: string
        }
        Update: {
          auto_clocked_out?: boolean | null
          business_date?: string
          created_at?: string
          deleted?: boolean | null
          employee_id?: string | null
          hourly_wage?: number | null
          id?: string
          in_date?: string
          modified_date?: string | null
          out_date?: string | null
          overtime_hours?: number | null
          raw?: Json | null
          regular_hours?: number | null
          toast_employee_guid?: string
          toast_entry_guid?: string
          toast_job_guid?: string | null
          toast_job_title?: string | null
          toast_shift_guid?: string | null
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "time_entries_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entries_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "time_entries_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "time_entries_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      time_entry_breaks: {
        Row: {
          audit_response: boolean | null
          break_type_guid: string | null
          created_at: string
          id: string
          in_date: string | null
          missed: boolean | null
          out_date: string | null
          paid: boolean | null
          time_entry_id: string
          toast_break_guid: string
          waived: boolean | null
        }
        ComputedFields: never
        Insert: {
          audit_response?: boolean | null
          break_type_guid?: string | null
          created_at?: string
          id?: string
          in_date?: string | null
          missed?: boolean | null
          out_date?: string | null
          paid?: boolean | null
          time_entry_id: string
          toast_break_guid: string
          waived?: boolean | null
        }
        Update: {
          audit_response?: boolean | null
          break_type_guid?: string | null
          created_at?: string
          id?: string
          in_date?: string | null
          missed?: boolean | null
          out_date?: string | null
          paid?: boolean | null
          time_entry_id?: string
          toast_break_guid?: string
          waived?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "time_entry_breaks_time_entry_id_fkey"
            columns: ["time_entry_id"]
            isOneToOne: false
            referencedRelation: "time_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      toast_benchmarks: {
        Row: {
          created_at: string
          id: string
          import_date: string | null
          peer_avg_order_value: number | null
          peer_items_per_order: number | null
          peer_net_sales: number | null
          peer_order_count: number | null
          peer_quantity_sold: number | null
          peer_splh: number | null
          period_end: string | null
          period_start: string | null
          venue_id: string
          vs_peer_aov_pct: number | null
          vs_peer_net_sales_pct: number | null
          vs_peer_orders_pct: number | null
          vs_peer_quantity_pct: number | null
          vs_peer_splh_pct: number | null
          week_id: string
          your_avg_order_value: number | null
          your_items_per_order: number | null
          your_net_sales: number | null
          your_order_count: number | null
          your_quantity_sold: number | null
          your_splh: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          import_date?: string | null
          peer_avg_order_value?: number | null
          peer_items_per_order?: number | null
          peer_net_sales?: number | null
          peer_order_count?: number | null
          peer_quantity_sold?: number | null
          peer_splh?: number | null
          period_end?: string | null
          period_start?: string | null
          venue_id: string
          vs_peer_aov_pct?: number | null
          vs_peer_net_sales_pct?: number | null
          vs_peer_orders_pct?: number | null
          vs_peer_quantity_pct?: number | null
          vs_peer_splh_pct?: number | null
          week_id: string
          your_avg_order_value?: number | null
          your_items_per_order?: number | null
          your_net_sales?: number | null
          your_order_count?: number | null
          your_quantity_sold?: number | null
          your_splh?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          import_date?: string | null
          peer_avg_order_value?: number | null
          peer_items_per_order?: number | null
          peer_net_sales?: number | null
          peer_order_count?: number | null
          peer_quantity_sold?: number | null
          peer_splh?: number | null
          period_end?: string | null
          period_start?: string | null
          venue_id?: string
          vs_peer_aov_pct?: number | null
          vs_peer_net_sales_pct?: number | null
          vs_peer_orders_pct?: number | null
          vs_peer_quantity_pct?: number | null
          vs_peer_splh_pct?: number | null
          week_id?: string
          your_avg_order_value?: number | null
          your_items_per_order?: number | null
          your_net_sales?: number | null
          your_order_count?: number | null
          your_quantity_sold?: number | null
          your_splh?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "toast_benchmarks_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "toast_benchmarks_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "toast_benchmarks_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "toast_benchmarks_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "toast_benchmarks_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      toast_sync_cursors: {
        Row: {
          id: string
          last_business_date: string | null
          last_modified_at: string | null
          sync_type: string
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          last_business_date?: string | null
          last_modified_at?: string | null
          sync_type: string
          updated_at?: string
          venue_id: string
        }
        Update: {
          id?: string
          last_business_date?: string | null
          last_modified_at?: string | null
          sync_type?: string
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "toast_sync_cursors_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "toast_sync_cursors_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "toast_sync_cursors_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      top_items: {
        Row: {
          category: string | null
          created_at: string
          id: string
          item_name: string
          net_sales: number | null
          quantity_sold: number | null
          rank: number | null
          venue_id: string
          week_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          item_name: string
          net_sales?: number | null
          quantity_sold?: number | null
          rank?: number | null
          venue_id: string
          week_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          item_name?: string
          net_sales?: number | null
          quantity_sold?: number | null
          rank?: number | null
          venue_id?: string
          week_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "top_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "top_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "top_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "top_items_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "top_items_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      trend_watch: {
        Row: {
          angle: string | null
          captured_on: string
          content_item_id: string | null
          created_at: string
          data: NonNullable<Json>
          direction: string
          geo: string
          id: string
          keyword: string
          make_by: string | null
          notes: string | null
          peak_months: string[] | null
          search_cost: number
          season_opens: string | null
          source: string
          source_url: string | null
          timeframe: string
          trend_type: string | null
          triaged_by: string | null
          venue_id: string | null
          why_it_spread: string | null
          yoy_pct: number | null
        }
        ComputedFields: never
        Insert: {
          angle?: string | null
          captured_on?: string
          content_item_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          direction?: string
          geo?: string
          id?: string
          keyword: string
          make_by?: string | null
          notes?: string | null
          peak_months?: string[] | null
          search_cost?: number
          season_opens?: string | null
          source: string
          source_url?: string | null
          timeframe?: string
          trend_type?: string | null
          triaged_by?: string | null
          venue_id?: string | null
          why_it_spread?: string | null
          yoy_pct?: number | null
        }
        Update: {
          angle?: string | null
          captured_on?: string
          content_item_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          direction?: string
          geo?: string
          id?: string
          keyword?: string
          make_by?: string | null
          notes?: string | null
          peak_months?: string[] | null
          search_cost?: number
          season_opens?: string | null
          source?: string
          source_url?: string | null
          timeframe?: string
          trend_type?: string | null
          triaged_by?: string | null
          venue_id?: string | null
          why_it_spread?: string | null
          yoy_pct?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "trend_watch_content_item_id_fkey"
            columns: ["content_item_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trend_watch_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "trend_watch_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "trend_watch_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      trend_watch_requests: {
        Row: {
          content_item_id: string | null
          created_at: string
          geo: string
          keyword: string
          request_id: number
          source: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          content_item_id?: string | null
          created_at?: string
          geo?: string
          keyword: string
          request_id: number
          source: string
          venue_id?: string | null
        }
        Update: {
          content_item_id?: string | null
          created_at?: string
          geo?: string
          keyword?: string
          request_id?: number
          source?: string
          venue_id?: string | null
        }
        Relationships: []
      }
      user_bar_assignments: {
        Row: {
          bar_id: string
          created_at: string | null
          id: string
          user_id: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          bar_id: string
          created_at?: string | null
          id?: string
          user_id: string
          venue_id?: string | null
        }
        Update: {
          bar_id?: string
          created_at?: string | null
          id?: string
          user_id?: string
          venue_id?: string | null
        }
        Relationships: []
      }
      user_checklist_progress: {
        Row: {
          completed_at: string
          item_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          item_key: string
          user_id: string
        }
        Update: {
          completed_at?: string
          item_key?: string
          user_id?: string
        }
        Relationships: []
      }
      user_help_state: {
        Row: {
          created_at: string
          dismissed_keys: string[]
          help_enabled: boolean
          last_backup_at: string | null
          setup_completed_at: string | null
          setup_seen_at: string | null
          setup_skipped_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dismissed_keys?: string[]
          help_enabled?: boolean
          last_backup_at?: string | null
          setup_completed_at?: string | null
          setup_seen_at?: string | null
          setup_skipped_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          dismissed_keys?: string[]
          help_enabled?: boolean
          last_backup_at?: string | null
          setup_completed_at?: string | null
          setup_seen_at?: string | null
          setup_skipped_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_page_permissions: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          page_key: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          id?: string
          page_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          page_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_page_permissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_positions: {
        Row: {
          created_at: string
          id: string
          position: Database["public"]["Enums"]["log_position"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          position: Database["public"]["Enums"]["log_position"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          position?: Database["public"]["Enums"]["log_position"]
          user_id?: string
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          ai_insight_notifications: boolean | null
          created_at: string | null
          daily_summary_email: boolean | null
          id: string
          labor_threshold_alerts: boolean | null
          theme: string | null
          updated_at: string | null
          user_id: string
          weekly_report: boolean | null
        }
        ComputedFields: never
        Insert: {
          ai_insight_notifications?: boolean | null
          created_at?: string | null
          daily_summary_email?: boolean | null
          id?: string
          labor_threshold_alerts?: boolean | null
          theme?: string | null
          updated_at?: string | null
          user_id: string
          weekly_report?: boolean | null
        }
        Update: {
          ai_insight_notifications?: boolean | null
          created_at?: string | null
          daily_summary_email?: boolean | null
          id?: string
          labor_threshold_alerts?: boolean | null
          theme?: string | null
          updated_at?: string | null
          user_id?: string
          weekly_report?: boolean | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_venue_roles: {
        Row: {
          created_at: string
          id: string
          role: string
          updated_at: string
          user_id: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: string
          updated_at?: string
          user_id: string
          venue_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          role?: string
          updated_at?: string
          user_id?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_venue_roles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "user_venue_roles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "user_venue_roles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_asana_log_sources: {
        Row: {
          asana_gid: string
          created_at: string
          id: string
          is_active: boolean
          label: string
          log_type: string
          sort_order: number
          source_type: string
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          asana_gid: string
          created_at?: string
          id?: string
          is_active?: boolean
          label: string
          log_type?: string
          sort_order?: number
          source_type: string
          updated_at?: string
          venue_id: string
        }
        Update: {
          asana_gid?: string
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          log_type?: string
          sort_order?: number
          source_type?: string
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_asana_log_sources_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "venue_asana_log_sources_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "venue_asana_log_sources_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_asana_sync_health: {
        Row: {
          consecutive_failures: number
          last_error: string | null
          last_failure_at: string | null
          last_success_at: string | null
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          consecutive_failures?: number
          last_error?: string | null
          last_failure_at?: string | null
          last_success_at?: string | null
          updated_at?: string
          venue_id: string
        }
        Update: {
          consecutive_failures?: number
          last_error?: string | null
          last_failure_at?: string | null
          last_success_at?: string | null
          updated_at?: string
          venue_id?: string
        }
        Relationships: []
      }
      venue_assignments: {
        Row: {
          context: Database["public"]["Enums"]["staff_context"] | null
          created_at: string
          id: string
          is_primary: boolean
          role_at_venue: string
          user_id: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          context?: Database["public"]["Enums"]["staff_context"] | null
          created_at?: string
          id?: string
          is_primary?: boolean
          role_at_venue: string
          user_id: string
          venue_id: string
        }
        Update: {
          context?: Database["public"]["Enums"]["staff_context"] | null
          created_at?: string
          id?: string
          is_primary?: boolean
          role_at_venue?: string
          user_id?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_assignments_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "venue_assignments_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "venue_assignments_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_contacts: {
        Row: {
          created_at: string
          email: string | null
          id: string
          is_active: boolean
          name: string
          note: string | null
          phone: string | null
          role_label: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          name: string
          note?: string | null
          phone?: string | null
          role_label: string
          venue_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          name?: string
          note?: string | null
          phone?: string | null
          role_label?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_contacts_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "venue_contacts_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "venue_contacts_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_execution_adapters: {
        Row: {
          adapter_type: string
          asana_custom_field_map: NonNullable<Json>
          asana_project_gid: string | null
          asana_section_gid: string | null
          asana_workspace_gid: string | null
          created_at: string
          growth_audit_enabled: boolean
          last_field_setup_at: string | null
          live_writes_enabled: boolean
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          adapter_type?: string
          asana_custom_field_map?: NonNullable<Json>
          asana_project_gid?: string | null
          asana_section_gid?: string | null
          asana_workspace_gid?: string | null
          created_at?: string
          growth_audit_enabled?: boolean
          last_field_setup_at?: string | null
          live_writes_enabled?: boolean
          updated_at?: string
          venue_id: string
        }
        Update: {
          adapter_type?: string
          asana_custom_field_map?: NonNullable<Json>
          asana_project_gid?: string | null
          asana_section_gid?: string | null
          asana_workspace_gid?: string | null
          created_at?: string
          growth_audit_enabled?: boolean
          last_field_setup_at?: string | null
          live_writes_enabled?: boolean
          updated_at?: string
          venue_id?: string
        }
        Relationships: []
      }
      venue_foundation_item_status: {
        Row: {
          created_at: string
          detected_at: string | null
          evidence_url: string | null
          id: string
          item_key: string
          notes: string | null
          source: string
          status: string
          updated_at: string
          updated_by: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detected_at?: string | null
          evidence_url?: string | null
          id?: string
          item_key: string
          notes?: string | null
          source?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
          venue_id: string
        }
        Update: {
          created_at?: string
          detected_at?: string | null
          evidence_url?: string | null
          id?: string
          item_key?: string
          notes?: string | null
          source?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
          venue_id?: string
        }
        Relationships: []
      }
      venue_leadership_contacts: {
        Row: {
          asana_gid: string | null
          created_at: string | null
          display_name: string
          id: string
          is_active: boolean | null
          is_primary: boolean | null
          profile_id: string | null
          role_type: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          asana_gid?: string | null
          created_at?: string | null
          display_name: string
          id?: string
          is_active?: boolean | null
          is_primary?: boolean | null
          profile_id?: string | null
          role_type: string
          venue_id: string
        }
        Update: {
          asana_gid?: string | null
          created_at?: string | null
          display_name?: string
          id?: string
          is_active?: boolean | null
          is_primary?: boolean | null
          profile_id?: string | null
          role_type?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_leadership_contacts_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venue_leadership_contacts_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "venue_leadership_contacts_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "venue_leadership_contacts_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_onboarding_dismissals: {
        Row: {
          dismissed_at: string
          user_id: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          dismissed_at?: string
          user_id: string
          venue_id: string
        }
        Update: {
          dismissed_at?: string
          user_id?: string
          venue_id?: string
        }
        Relationships: []
      }
      venue_onboarding_progress: {
        Row: {
          auto_detected: boolean
          id: string
          notes: string | null
          status: string
          step_key: string
          updated_at: string
          updated_by: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          auto_detected?: boolean
          id?: string
          notes?: string | null
          status?: string
          step_key: string
          updated_at?: string
          updated_by?: string | null
          venue_id: string
        }
        Update: {
          auto_detected?: boolean
          id?: string
          notes?: string | null
          status?: string
          step_key?: string
          updated_at?: string
          updated_by?: string | null
          venue_id?: string
        }
        Relationships: []
      }
      venue_profiles: {
        Row: {
          bar_seats: number | null
          brunch_hours: string | null
          business_license_expiry: string | null
          business_license_number: string | null
          cross_streets: string | null
          delivery_instructions: string | null
          dumpster_location: string | null
          electrical_panel_location: string | null
          full_address: string | null
          gas_shutoff_location: string | null
          google_maps_link: string | null
          happy_hour_times: string | null
          has_kitchen: boolean | null
          has_patio: boolean | null
          has_private_room: boolean | null
          has_stage: boolean | null
          health_permit_expiry: string | null
          health_permit_number: string | null
          hours_friday: string | null
          hours_monday: string | null
          hours_saturday: string | null
          hours_sunday: string | null
          hours_thursday: string | null
          hours_tuesday: string | null
          hours_wednesday: string | null
          ice_machine_location: string | null
          id: string
          kitchen_close_time: string | null
          kitchen_type: string | null
          late_night_hours: string | null
          liquor_license_expiry: string | null
          liquor_license_number: string | null
          max_occupancy: number | null
          music_system: string | null
          neighborhood: string | null
          num_pos_terminals: number | null
          num_tvs: number | null
          office_location: string | null
          parking_situation: string | null
          pos_system: string | null
          private_event_capacity: number | null
          public_transit: string | null
          quirks_and_notes: string | null
          reservation_system: string | null
          scheduling_system: string | null
          seating_capacity_indoor: number | null
          seating_capacity_outdoor: number | null
          security_warning_flag: string | null
          square_footage: number | null
          storage_location: string | null
          updated_at: string
          venue_description: string | null
          venue_id: string
          walk_in_location: string | null
          water_shutoff_location: string | null
          wifi_network: string | null
        }
        ComputedFields: never
        Insert: {
          bar_seats?: number | null
          brunch_hours?: string | null
          business_license_expiry?: string | null
          business_license_number?: string | null
          cross_streets?: string | null
          delivery_instructions?: string | null
          dumpster_location?: string | null
          electrical_panel_location?: string | null
          full_address?: string | null
          gas_shutoff_location?: string | null
          google_maps_link?: string | null
          happy_hour_times?: string | null
          has_kitchen?: boolean | null
          has_patio?: boolean | null
          has_private_room?: boolean | null
          has_stage?: boolean | null
          health_permit_expiry?: string | null
          health_permit_number?: string | null
          hours_friday?: string | null
          hours_monday?: string | null
          hours_saturday?: string | null
          hours_sunday?: string | null
          hours_thursday?: string | null
          hours_tuesday?: string | null
          hours_wednesday?: string | null
          ice_machine_location?: string | null
          id?: string
          kitchen_close_time?: string | null
          kitchen_type?: string | null
          late_night_hours?: string | null
          liquor_license_expiry?: string | null
          liquor_license_number?: string | null
          max_occupancy?: number | null
          music_system?: string | null
          neighborhood?: string | null
          num_pos_terminals?: number | null
          num_tvs?: number | null
          office_location?: string | null
          parking_situation?: string | null
          pos_system?: string | null
          private_event_capacity?: number | null
          public_transit?: string | null
          quirks_and_notes?: string | null
          reservation_system?: string | null
          scheduling_system?: string | null
          seating_capacity_indoor?: number | null
          seating_capacity_outdoor?: number | null
          security_warning_flag?: string | null
          square_footage?: number | null
          storage_location?: string | null
          updated_at?: string
          venue_description?: string | null
          venue_id: string
          walk_in_location?: string | null
          water_shutoff_location?: string | null
          wifi_network?: string | null
        }
        Update: {
          bar_seats?: number | null
          brunch_hours?: string | null
          business_license_expiry?: string | null
          business_license_number?: string | null
          cross_streets?: string | null
          delivery_instructions?: string | null
          dumpster_location?: string | null
          electrical_panel_location?: string | null
          full_address?: string | null
          gas_shutoff_location?: string | null
          google_maps_link?: string | null
          happy_hour_times?: string | null
          has_kitchen?: boolean | null
          has_patio?: boolean | null
          has_private_room?: boolean | null
          has_stage?: boolean | null
          health_permit_expiry?: string | null
          health_permit_number?: string | null
          hours_friday?: string | null
          hours_monday?: string | null
          hours_saturday?: string | null
          hours_sunday?: string | null
          hours_thursday?: string | null
          hours_tuesday?: string | null
          hours_wednesday?: string | null
          ice_machine_location?: string | null
          id?: string
          kitchen_close_time?: string | null
          kitchen_type?: string | null
          late_night_hours?: string | null
          liquor_license_expiry?: string | null
          liquor_license_number?: string | null
          max_occupancy?: number | null
          music_system?: string | null
          neighborhood?: string | null
          num_pos_terminals?: number | null
          num_tvs?: number | null
          office_location?: string | null
          parking_situation?: string | null
          pos_system?: string | null
          private_event_capacity?: number | null
          public_transit?: string | null
          quirks_and_notes?: string | null
          reservation_system?: string | null
          scheduling_system?: string | null
          seating_capacity_indoor?: number | null
          seating_capacity_outdoor?: number | null
          security_warning_flag?: string | null
          square_footage?: number | null
          storage_location?: string | null
          updated_at?: string
          venue_description?: string | null
          venue_id?: string
          walk_in_location?: string | null
          water_shutoff_location?: string | null
          wifi_network?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "venue_profiles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "venue_profiles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "venue_profiles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_programming_context: {
        Row: {
          ai_suggested_at: string | null
          ai_suggestion: Json | null
          audience_demographics: string[]
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          id: string
          primary_category: string | null
          programming_features: string[]
          themes: string[]
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          ai_suggested_at?: string | null
          ai_suggestion?: Json | null
          audience_demographics?: string[]
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          id?: string
          primary_category?: string | null
          programming_features?: string[]
          themes?: string[]
          updated_at?: string
          venue_id: string
        }
        Update: {
          ai_suggested_at?: string | null
          ai_suggestion?: Json | null
          audience_demographics?: string[]
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          id?: string
          primary_category?: string | null
          programming_features?: string[]
          themes?: string[]
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_programming_context_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "venue_programming_context_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "venue_programming_context_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_service_subscriptions: {
        Row: {
          created_at: string
          created_by: string | null
          currency: string
          ended_at: string | null
          id: string
          monthly_price_agreed: number | null
          notes: string | null
          one_time_price_agreed: number | null
          package_id: string
          started_at: string
          status: Database["public"]["Enums"]["service_subscription_status"]
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          currency?: string
          ended_at?: string | null
          id?: string
          monthly_price_agreed?: number | null
          notes?: string | null
          one_time_price_agreed?: number | null
          package_id: string
          started_at?: string
          status?: Database["public"]["Enums"]["service_subscription_status"]
          updated_at?: string
          venue_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          currency?: string
          ended_at?: string | null
          id?: string
          monthly_price_agreed?: number | null
          notes?: string | null
          one_time_price_agreed?: number | null
          package_id?: string
          started_at?: string
          status?: Database["public"]["Enums"]["service_subscription_status"]
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_service_subscriptions_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "service_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venue_service_subscriptions_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "venue_service_subscriptions_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "venue_service_subscriptions_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_weather_grid_cache: {
        Row: {
          forecast_url: string
          grid_x: number
          grid_y: number
          lat: number
          lng: number
          office: string
          resolved_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          forecast_url: string
          grid_x: number
          grid_y: number
          lat: number
          lng: number
          office: string
          resolved_at?: string
          venue_id: string
        }
        Update: {
          forecast_url?: string
          grid_x?: number
          grid_y?: number
          lat?: number
          lng?: number
          office?: string
          resolved_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_weather_grid_cache_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "venue_weather_grid_cache_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "venue_weather_grid_cache_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      venues: {
        Row: {
          address: string | null
          asana_gm_log_section_gid: string | null
          asana_gm_log_task_gid: string | null
          asana_lead_log_task_gid: string | null
          asana_log_project_gid: string | null
          asana_log_section_gid: string | null
          asana_project_gid: string | null
          asana_score_assignee_gid: string | null
          asana_score_section_gid: string | null
          asana_write_project_gid: string | null
          asana_write_section_gid: string | null
          avg_ticket: number | null
          bar_code: string | null
          city: string | null
          close_rate: number | null
          content_status: string | null
          created_at: string
          current_secret_shop_cleanliness_pct: number | null
          current_secret_shop_date: string | null
          current_secret_shop_score_pct: number | null
          focus_status: string
          gm_name: string | null
          google_place_id: string | null
          id: string
          is_active: boolean | null
          is_prospect_shell: boolean
          lat: number | null
          lng: number | null
          monetization_model: string | null
          name: string
          niche: string | null
          north_star: string | null
          owner_name: string | null
          ownership: string
          project_type: string
          seven_shifts_location_id: string | null
          sevenshifts_api_enabled: boolean
          slug: string | null
          source_lead_id: string | null
          state: string | null
          subscriber_count: number | null
          task_source: string | null
          timezone: string | null
          toast_api_enabled: boolean
          toast_restaurant_guid: string | null
          updated_at: string
          venue_name: string | null
          weekly_production_goal: number | null
          yelp_business_id: string | null
          youtube_channel_id: string | null
          youtube_channel_url: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          asana_gm_log_section_gid?: string | null
          asana_gm_log_task_gid?: string | null
          asana_lead_log_task_gid?: string | null
          asana_log_project_gid?: string | null
          asana_log_section_gid?: string | null
          asana_project_gid?: string | null
          asana_score_assignee_gid?: string | null
          asana_score_section_gid?: string | null
          asana_write_project_gid?: string | null
          asana_write_section_gid?: string | null
          avg_ticket?: number | null
          bar_code?: string | null
          city?: string | null
          close_rate?: number | null
          content_status?: string | null
          created_at?: string
          current_secret_shop_cleanliness_pct?: number | null
          current_secret_shop_date?: string | null
          current_secret_shop_score_pct?: number | null
          focus_status?: string
          gm_name?: string | null
          google_place_id?: string | null
          id?: string
          is_active?: boolean | null
          is_prospect_shell?: boolean
          lat?: number | null
          lng?: number | null
          monetization_model?: string | null
          name: string
          niche?: string | null
          north_star?: string | null
          owner_name?: string | null
          ownership?: string
          project_type?: string
          seven_shifts_location_id?: string | null
          sevenshifts_api_enabled?: boolean
          slug?: string | null
          source_lead_id?: string | null
          state?: string | null
          subscriber_count?: number | null
          task_source?: string | null
          timezone?: string | null
          toast_api_enabled?: boolean
          toast_restaurant_guid?: string | null
          updated_at?: string
          venue_name?: string | null
          weekly_production_goal?: number | null
          yelp_business_id?: string | null
          youtube_channel_id?: string | null
          youtube_channel_url?: string | null
        }
        Update: {
          address?: string | null
          asana_gm_log_section_gid?: string | null
          asana_gm_log_task_gid?: string | null
          asana_lead_log_task_gid?: string | null
          asana_log_project_gid?: string | null
          asana_log_section_gid?: string | null
          asana_project_gid?: string | null
          asana_score_assignee_gid?: string | null
          asana_score_section_gid?: string | null
          asana_write_project_gid?: string | null
          asana_write_section_gid?: string | null
          avg_ticket?: number | null
          bar_code?: string | null
          city?: string | null
          close_rate?: number | null
          content_status?: string | null
          created_at?: string
          current_secret_shop_cleanliness_pct?: number | null
          current_secret_shop_date?: string | null
          current_secret_shop_score_pct?: number | null
          focus_status?: string
          gm_name?: string | null
          google_place_id?: string | null
          id?: string
          is_active?: boolean | null
          is_prospect_shell?: boolean
          lat?: number | null
          lng?: number | null
          monetization_model?: string | null
          name?: string
          niche?: string | null
          north_star?: string | null
          owner_name?: string | null
          ownership?: string
          project_type?: string
          seven_shifts_location_id?: string | null
          sevenshifts_api_enabled?: boolean
          slug?: string | null
          source_lead_id?: string | null
          state?: string | null
          subscriber_count?: number | null
          task_source?: string | null
          timezone?: string | null
          toast_api_enabled?: boolean
          toast_restaurant_guid?: string | null
          updated_at?: string
          venue_name?: string | null
          weekly_production_goal?: number | null
          yelp_business_id?: string | null
          youtube_channel_id?: string | null
          youtube_channel_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_venues_project_type"
            columns: ["project_type"]
            isOneToOne: false
            referencedRelation: "project_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venues_source_lead_id_fkey"
            columns: ["source_lead_id"]
            isOneToOne: false
            referencedRelation: "inbound_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      vertical_landing_families: {
        Row: {
          created_at: string
          display_name: string
          family_key: string
          faq_base: Json | null
          guarantee_line: string | null
          how_it_works: Json | null
          included_features: Json | null
          live_in_line: string | null
          math_config: Json | null
          proof_line: string | null
          tour_features: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          family_key: string
          faq_base?: Json | null
          guarantee_line?: string | null
          how_it_works?: Json | null
          included_features?: Json | null
          live_in_line?: string | null
          math_config?: Json | null
          proof_line?: string | null
          tour_features?: Json | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          family_key?: string
          faq_base?: Json | null
          guarantee_line?: string | null
          how_it_works?: Json | null
          included_features?: Json | null
          live_in_line?: string | null
          math_config?: Json | null
          proof_line?: string | null
          tour_features?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      vertical_landing_pages: {
        Row: {
          accent_color: string
          audience: NonNullable<Json>
          created_at: string
          cta_primary_label: string
          cta_primary_url: string
          cta_secondary_label: string | null
          cta_secondary_url: string | null
          differentiators: NonNullable<Json>
          display_name: string
          family_key: string | null
          faq: NonNullable<Json>
          free_check_line: string | null
          guarantee_line: string | null
          headline: string
          headline_accent_word: string
          how_it_works: Json | null
          id: string
          included_features: Json | null
          lang: Json | null
          layout: Json | null
          leaks: NonNullable<Json>
          leaks_heading: string | null
          live_in_line: string | null
          local_plan: NonNullable<Json>
          market_facts: NonNullable<Json>
          math_config: Json | null
          meta_description: string
          meta_title: string
          og_image_url: string | null
          page_version: number
          price_block: Json | null
          project_type_id: string | null
          proof: NonNullable<Json>
          proof_line: string
          research_slug: string | null
          slug: string
          sort_order: number
          stat_label: string
          stat_value: string
          status: string
          subline: string
          tour_features: Json | null
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          accent_color?: string
          audience?: NonNullable<Json>
          created_at?: string
          cta_primary_label: string
          cta_primary_url: string
          cta_secondary_label?: string | null
          cta_secondary_url?: string | null
          differentiators?: NonNullable<Json>
          display_name: string
          family_key?: string | null
          faq?: NonNullable<Json>
          free_check_line?: string | null
          guarantee_line?: string | null
          headline: string
          headline_accent_word: string
          how_it_works?: Json | null
          id?: string
          included_features?: Json | null
          lang?: Json | null
          layout?: Json | null
          leaks?: NonNullable<Json>
          leaks_heading?: string | null
          live_in_line?: string | null
          local_plan?: NonNullable<Json>
          market_facts?: NonNullable<Json>
          math_config?: Json | null
          meta_description: string
          meta_title: string
          og_image_url?: string | null
          page_version?: number
          price_block?: Json | null
          project_type_id?: string | null
          proof?: NonNullable<Json>
          proof_line: string
          research_slug?: string | null
          slug: string
          sort_order?: number
          stat_label: string
          stat_value: string
          status?: string
          subline: string
          tour_features?: Json | null
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          accent_color?: string
          audience?: NonNullable<Json>
          created_at?: string
          cta_primary_label?: string
          cta_primary_url?: string
          cta_secondary_label?: string | null
          cta_secondary_url?: string | null
          differentiators?: NonNullable<Json>
          display_name?: string
          family_key?: string | null
          faq?: NonNullable<Json>
          free_check_line?: string | null
          guarantee_line?: string | null
          headline?: string
          headline_accent_word?: string
          how_it_works?: Json | null
          id?: string
          included_features?: Json | null
          lang?: Json | null
          layout?: Json | null
          leaks?: NonNullable<Json>
          leaks_heading?: string | null
          live_in_line?: string | null
          local_plan?: NonNullable<Json>
          market_facts?: NonNullable<Json>
          math_config?: Json | null
          meta_description?: string
          meta_title?: string
          og_image_url?: string | null
          page_version?: number
          price_block?: Json | null
          project_type_id?: string | null
          proof?: NonNullable<Json>
          proof_line?: string
          research_slug?: string | null
          slug?: string
          sort_order?: number
          stat_label?: string
          stat_value?: string
          status?: string
          subline?: string
          tour_features?: Json | null
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vertical_landing_pages_family_key_fkey"
            columns: ["family_key"]
            isOneToOne: false
            referencedRelation: "vertical_landing_families"
            referencedColumns: ["family_key"]
          },
          {
            foreignKeyName: "vertical_landing_pages_project_type_id_fkey"
            columns: ["project_type_id"]
            isOneToOne: false
            referencedRelation: "project_types"
            referencedColumns: ["id"]
          },
        ]
      }
      vertical_research: {
        Row: {
          competitors: NonNullable<Json>
          differentiation: NonNullable<Json>
          keywords: NonNullable<Json>
          notes: string | null
          objections: NonNullable<Json>
          owner_pains: NonNullable<Json>
          page_patterns: NonNullable<Json>
          slug: string
          stats: NonNullable<Json>
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          competitors?: NonNullable<Json>
          differentiation?: NonNullable<Json>
          keywords?: NonNullable<Json>
          notes?: string | null
          objections?: NonNullable<Json>
          owner_pains?: NonNullable<Json>
          page_patterns?: NonNullable<Json>
          slug: string
          stats?: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Update: {
          competitors?: NonNullable<Json>
          differentiation?: NonNullable<Json>
          keywords?: NonNullable<Json>
          notes?: string | null
          objections?: NonNullable<Json>
          owner_pains?: NonNullable<Json>
          page_patterns?: NonNullable<Json>
          slug?: string
          stats?: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      voice_notes: {
        Row: {
          bar_id: string
          created_at: string
          created_by: string
          id: string
          transcript: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          bar_id: string
          created_at?: string
          created_by: string
          id?: string
          transcript: string
          venue_id?: string | null
        }
        Update: {
          bar_id?: string
          created_at?: string
          created_by?: string
          id?: string
          transcript?: string
          venue_id?: string | null
        }
        Relationships: []
      }
      website_mappings: {
        Row: {
          canonical_url: string | null
          cms_detected: string | null
          consecutive_fetch_failures: number
          created_at: string
          js_heavy: boolean
          last_resolve_error: string | null
          last_resolved_at: string | null
          manual_only: boolean
          updated_at: string
          venue_id: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          canonical_url?: string | null
          cms_detected?: string | null
          consecutive_fetch_failures?: number
          created_at?: string
          js_heavy?: boolean
          last_resolve_error?: string | null
          last_resolved_at?: string | null
          manual_only?: boolean
          updated_at?: string
          venue_id: string
          website_url?: string | null
        }
        Update: {
          canonical_url?: string | null
          cms_detected?: string | null
          consecutive_fetch_failures?: number
          created_at?: string
          js_heavy?: boolean
          last_resolve_error?: string | null
          last_resolved_at?: string | null
          manual_only?: boolean
          updated_at?: string
          venue_id?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "website_mappings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "website_mappings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "website_mappings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      website_pages: {
        Row: {
          created_at: string
          h1_count: number | null
          h1_text: string | null
          http_status: number | null
          id: string
          image_count: number | null
          images_with_alt: number | null
          internal_link_count: number | null
          last_modified: string | null
          meta_description: string | null
          meta_description_len: number | null
          page_kind: string | null
          schema_types: string[] | null
          snapshot_id: string
          title: string | null
          title_len: number | null
          url: string
          venue_id: string
          word_count: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          h1_count?: number | null
          h1_text?: string | null
          http_status?: number | null
          id?: string
          image_count?: number | null
          images_with_alt?: number | null
          internal_link_count?: number | null
          last_modified?: string | null
          meta_description?: string | null
          meta_description_len?: number | null
          page_kind?: string | null
          schema_types?: string[] | null
          snapshot_id: string
          title?: string | null
          title_len?: number | null
          url: string
          venue_id: string
          word_count?: number | null
        }
        Update: {
          created_at?: string
          h1_count?: number | null
          h1_text?: string | null
          http_status?: number | null
          id?: string
          image_count?: number | null
          images_with_alt?: number | null
          internal_link_count?: number | null
          last_modified?: string | null
          meta_description?: string | null
          meta_description_len?: number | null
          page_kind?: string | null
          schema_types?: string[] | null
          snapshot_id?: string
          title?: string | null
          title_len?: number | null
          url?: string
          venue_id?: string
          word_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "website_pages_snapshot_id_fkey"
            columns: ["snapshot_id"]
            isOneToOne: false
            referencedRelation: "website_snapshots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "website_pages_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "website_pages_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "website_pages_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      website_snapshots: {
        Row: {
          avg_word_count: number | null
          captured_at: string
          cls: number | null
          cms_detected: string | null
          created_at: string
          created_by: string | null
          discovered_page_count: number | null
          email_prominent: boolean | null
          fetch_error: string | null
          has_about_page: boolean | null
          has_contact_form: boolean | null
          has_contact_page: boolean | null
          has_email_signup: boolean | null
          has_events_page: boolean | null
          has_happy_hour_page: boolean | null
          has_localbusiness_schema: boolean | null
          has_menu_page: boolean | null
          has_private_party_page: boolean | null
          has_reservations_page: boolean | null
          has_social_links: boolean | null
          http_status: number | null
          https_enabled: boolean | null
          id: string
          image_alt_coverage_pct: number | null
          inp_ms: number | null
          lcp_ms: number | null
          menu_is_pdf_only: boolean | null
          mobile_friendly: boolean | null
          notes: string | null
          pages_audited: number | null
          pages_with_h1: number | null
          pages_with_meta_desc: number | null
          pages_with_title: number | null
          perf_score: number | null
          phone_prominent: boolean | null
          private_party_has_form: boolean | null
          private_party_linked_from_home: boolean | null
          raw: Json | null
          response_ms: number | null
          robots_allows_crawl: boolean | null
          robots_present: boolean | null
          schema_types_detected: string[] | null
          scope: string
          sitemap_present: boolean | null
          source: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          avg_word_count?: number | null
          captured_at?: string
          cls?: number | null
          cms_detected?: string | null
          created_at?: string
          created_by?: string | null
          discovered_page_count?: number | null
          email_prominent?: boolean | null
          fetch_error?: string | null
          has_about_page?: boolean | null
          has_contact_form?: boolean | null
          has_contact_page?: boolean | null
          has_email_signup?: boolean | null
          has_events_page?: boolean | null
          has_happy_hour_page?: boolean | null
          has_localbusiness_schema?: boolean | null
          has_menu_page?: boolean | null
          has_private_party_page?: boolean | null
          has_reservations_page?: boolean | null
          has_social_links?: boolean | null
          http_status?: number | null
          https_enabled?: boolean | null
          id?: string
          image_alt_coverage_pct?: number | null
          inp_ms?: number | null
          lcp_ms?: number | null
          menu_is_pdf_only?: boolean | null
          mobile_friendly?: boolean | null
          notes?: string | null
          pages_audited?: number | null
          pages_with_h1?: number | null
          pages_with_meta_desc?: number | null
          pages_with_title?: number | null
          perf_score?: number | null
          phone_prominent?: boolean | null
          private_party_has_form?: boolean | null
          private_party_linked_from_home?: boolean | null
          raw?: Json | null
          response_ms?: number | null
          robots_allows_crawl?: boolean | null
          robots_present?: boolean | null
          schema_types_detected?: string[] | null
          scope: string
          sitemap_present?: boolean | null
          source: string
          venue_id: string
        }
        Update: {
          avg_word_count?: number | null
          captured_at?: string
          cls?: number | null
          cms_detected?: string | null
          created_at?: string
          created_by?: string | null
          discovered_page_count?: number | null
          email_prominent?: boolean | null
          fetch_error?: string | null
          has_about_page?: boolean | null
          has_contact_form?: boolean | null
          has_contact_page?: boolean | null
          has_email_signup?: boolean | null
          has_events_page?: boolean | null
          has_happy_hour_page?: boolean | null
          has_localbusiness_schema?: boolean | null
          has_menu_page?: boolean | null
          has_private_party_page?: boolean | null
          has_reservations_page?: boolean | null
          has_social_links?: boolean | null
          http_status?: number | null
          https_enabled?: boolean | null
          id?: string
          image_alt_coverage_pct?: number | null
          inp_ms?: number | null
          lcp_ms?: number | null
          menu_is_pdf_only?: boolean | null
          mobile_friendly?: boolean | null
          notes?: string | null
          pages_audited?: number | null
          pages_with_h1?: number | null
          pages_with_meta_desc?: number | null
          pages_with_title?: number | null
          perf_score?: number | null
          phone_prominent?: boolean | null
          private_party_has_form?: boolean | null
          private_party_linked_from_home?: boolean | null
          raw?: Json | null
          response_ms?: number | null
          robots_allows_crawl?: boolean | null
          robots_present?: boolean | null
          schema_types_detected?: string[] | null
          scope?: string
          sitemap_present?: boolean | null
          source?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "website_snapshots_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "website_snapshots_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "website_snapshots_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_briefings: {
        Row: {
          coaching_needed: string | null
          created_at: string
          generated_at: string | null
          guest_score: number | null
          guest_summary: string | null
          headline: string | null
          highlights: string | null
          highlights_json: Json | null
          id: string
          labor_score: number | null
          labor_summary: string | null
          marketing_score: number | null
          marketing_summary: string | null
          next_week_focus: string | null
          operations_score: number | null
          operations_summary: string | null
          overall_grade: string | null
          overall_score: number | null
          overall_sentiment: string | null
          priority_actions: string | null
          priority_actions_json: Json | null
          recognition: string | null
          revenue_score: number | null
          revenue_summary: string | null
          talking_points: string | null
          talking_points_json: Json | null
          upcoming_events: string | null
          venue_id: string
          watch_fors: string | null
          watch_fors_json: Json | null
          week_id: string
        }
        ComputedFields: never
        Insert: {
          coaching_needed?: string | null
          created_at?: string
          generated_at?: string | null
          guest_score?: number | null
          guest_summary?: string | null
          headline?: string | null
          highlights?: string | null
          highlights_json?: Json | null
          id?: string
          labor_score?: number | null
          labor_summary?: string | null
          marketing_score?: number | null
          marketing_summary?: string | null
          next_week_focus?: string | null
          operations_score?: number | null
          operations_summary?: string | null
          overall_grade?: string | null
          overall_score?: number | null
          overall_sentiment?: string | null
          priority_actions?: string | null
          priority_actions_json?: Json | null
          recognition?: string | null
          revenue_score?: number | null
          revenue_summary?: string | null
          talking_points?: string | null
          talking_points_json?: Json | null
          upcoming_events?: string | null
          venue_id: string
          watch_fors?: string | null
          watch_fors_json?: Json | null
          week_id: string
        }
        Update: {
          coaching_needed?: string | null
          created_at?: string
          generated_at?: string | null
          guest_score?: number | null
          guest_summary?: string | null
          headline?: string | null
          highlights?: string | null
          highlights_json?: Json | null
          id?: string
          labor_score?: number | null
          labor_summary?: string | null
          marketing_score?: number | null
          marketing_summary?: string | null
          next_week_focus?: string | null
          operations_score?: number | null
          operations_summary?: string | null
          overall_grade?: string | null
          overall_score?: number | null
          overall_sentiment?: string | null
          priority_actions?: string | null
          priority_actions_json?: Json | null
          recognition?: string | null
          revenue_score?: number | null
          revenue_summary?: string | null
          talking_points?: string | null
          talking_points_json?: Json | null
          upcoming_events?: string | null
          venue_id?: string
          watch_fors?: string | null
          watch_fors_json?: Json | null
          week_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_briefings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "weekly_briefings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "weekly_briefings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_briefings_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "weekly_briefings_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_core: {
        Row: {
          actual_hours: number | null
          aov: number | null
          avg_kds_time_mins: number | null
          bar_id: string
          comps_amount: number | null
          computed_at: string | null
          critical_alerts_count: number | null
          discount_amount: number | null
          discount_pct: number | null
          employee_logs_count: number | null
          engage_avg_shift_score: number | null
          engage_avg_tenure: number | null
          engage_composite_score: number | null
          engage_dropped_shifts: number | null
          engage_lates: number | null
          engage_no_shows: number | null
          engage_shift_bids: number | null
          google_rating: number | null
          gross_sales: number | null
          id: string
          kds_over_25_pct: number | null
          kds_over_25_tickets: number | null
          kds_total_tickets: number | null
          labor_cost_total: number | null
          labor_hours_total: number | null
          labor_pct: number | null
          last_year_aov: number | null
          last_year_guests: number | null
          last_year_net_sales: number | null
          last_year_transactions: number | null
          net_sales: number | null
          notes: string | null
          on_time_rate: number | null
          online_reputation_score: number | null
          overtime_hours: number | null
          overtime_rate: number | null
          refund_amount: number | null
          refund_pct: number | null
          schedule_variance_pct: number | null
          scheduled_hours: number | null
          sidework_completion_pct: number | null
          sidework_tasks_completed: number | null
          sidework_tasks_total: number | null
          splh: number | null
          stockout_count: number | null
          task_completion_pct: number | null
          tasks_completed: number | null
          tasks_completed_this_week: number | null
          tasks_due: number | null
          tasks_in_red: number | null
          tasks_on_time: number | null
          tasks_open_backlog: number | null
          tasks_status: string | null
          tasks_total_assigned: number | null
          tasks_total_outstanding: number | null
          tip_pct: number | null
          tips_amount: number | null
          transactions: number | null
          turn_time_avg_min: number | null
          unpaid_checks_amount: number | null
          void_amount: number | null
          void_rate: number | null
          week_id: string
          weekly_guests: number | null
          yelp_rating: number | null
          yoy_aov_pct: number | null
          yoy_change_pct: number | null
          yoy_guests_pct: number | null
          yoy_transactions_pct: number | null
        }
        ComputedFields: never
        Insert: {
          actual_hours?: number | null
          aov?: number | null
          avg_kds_time_mins?: number | null
          bar_id: string
          comps_amount?: number | null
          computed_at?: string | null
          critical_alerts_count?: number | null
          discount_amount?: number | null
          discount_pct?: number | null
          employee_logs_count?: number | null
          engage_avg_shift_score?: number | null
          engage_avg_tenure?: number | null
          engage_composite_score?: number | null
          engage_dropped_shifts?: number | null
          engage_lates?: number | null
          engage_no_shows?: number | null
          engage_shift_bids?: number | null
          google_rating?: number | null
          gross_sales?: number | null
          id?: string
          kds_over_25_pct?: number | null
          kds_over_25_tickets?: number | null
          kds_total_tickets?: number | null
          labor_cost_total?: number | null
          labor_hours_total?: number | null
          labor_pct?: number | null
          last_year_aov?: number | null
          last_year_guests?: number | null
          last_year_net_sales?: number | null
          last_year_transactions?: number | null
          net_sales?: number | null
          notes?: string | null
          on_time_rate?: number | null
          online_reputation_score?: number | null
          overtime_hours?: number | null
          overtime_rate?: number | null
          refund_amount?: number | null
          refund_pct?: number | null
          schedule_variance_pct?: number | null
          scheduled_hours?: number | null
          sidework_completion_pct?: number | null
          sidework_tasks_completed?: number | null
          sidework_tasks_total?: number | null
          splh?: number | null
          stockout_count?: number | null
          task_completion_pct?: number | null
          tasks_completed?: number | null
          tasks_completed_this_week?: number | null
          tasks_due?: number | null
          tasks_in_red?: number | null
          tasks_on_time?: number | null
          tasks_open_backlog?: number | null
          tasks_status?: string | null
          tasks_total_assigned?: number | null
          tasks_total_outstanding?: number | null
          tip_pct?: number | null
          tips_amount?: number | null
          transactions?: number | null
          turn_time_avg_min?: number | null
          unpaid_checks_amount?: number | null
          void_amount?: number | null
          void_rate?: number | null
          week_id: string
          weekly_guests?: number | null
          yelp_rating?: number | null
          yoy_aov_pct?: number | null
          yoy_change_pct?: number | null
          yoy_guests_pct?: number | null
          yoy_transactions_pct?: number | null
        }
        Update: {
          actual_hours?: number | null
          aov?: number | null
          avg_kds_time_mins?: number | null
          bar_id?: string
          comps_amount?: number | null
          computed_at?: string | null
          critical_alerts_count?: number | null
          discount_amount?: number | null
          discount_pct?: number | null
          employee_logs_count?: number | null
          engage_avg_shift_score?: number | null
          engage_avg_tenure?: number | null
          engage_composite_score?: number | null
          engage_dropped_shifts?: number | null
          engage_lates?: number | null
          engage_no_shows?: number | null
          engage_shift_bids?: number | null
          google_rating?: number | null
          gross_sales?: number | null
          id?: string
          kds_over_25_pct?: number | null
          kds_over_25_tickets?: number | null
          kds_total_tickets?: number | null
          labor_cost_total?: number | null
          labor_hours_total?: number | null
          labor_pct?: number | null
          last_year_aov?: number | null
          last_year_guests?: number | null
          last_year_net_sales?: number | null
          last_year_transactions?: number | null
          net_sales?: number | null
          notes?: string | null
          on_time_rate?: number | null
          online_reputation_score?: number | null
          overtime_hours?: number | null
          overtime_rate?: number | null
          refund_amount?: number | null
          refund_pct?: number | null
          schedule_variance_pct?: number | null
          scheduled_hours?: number | null
          sidework_completion_pct?: number | null
          sidework_tasks_completed?: number | null
          sidework_tasks_total?: number | null
          splh?: number | null
          stockout_count?: number | null
          task_completion_pct?: number | null
          tasks_completed?: number | null
          tasks_completed_this_week?: number | null
          tasks_due?: number | null
          tasks_in_red?: number | null
          tasks_on_time?: number | null
          tasks_open_backlog?: number | null
          tasks_status?: string | null
          tasks_total_assigned?: number | null
          tasks_total_outstanding?: number | null
          tip_pct?: number | null
          tips_amount?: number | null
          transactions?: number | null
          turn_time_avg_min?: number | null
          unpaid_checks_amount?: number | null
          void_amount?: number | null
          void_rate?: number | null
          week_id?: string
          weekly_guests?: number | null
          yelp_rating?: number | null
          yoy_aov_pct?: number | null
          yoy_change_pct?: number | null
          yoy_guests_pct?: number | null
          yoy_transactions_pct?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "weekly_core_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "weekly_core_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "weekly_core_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_core_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "weekly_core_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_sales_mix: {
        Row: {
          beer_pct: number | null
          beer_qty: number | null
          beer_sales: number | null
          created_at: string
          food_pct: number | null
          food_qty: number | null
          food_sales: number | null
          id: string
          liquor_pct: number | null
          liquor_qty: number | null
          liquor_sales: number | null
          other_qty: number | null
          other_sales: number | null
          venue_id: string
          week_id: string
          wine_pct: number | null
          wine_qty: number | null
          wine_sales: number | null
        }
        ComputedFields: never
        Insert: {
          beer_pct?: number | null
          beer_qty?: number | null
          beer_sales?: number | null
          created_at?: string
          food_pct?: number | null
          food_qty?: number | null
          food_sales?: number | null
          id?: string
          liquor_pct?: number | null
          liquor_qty?: number | null
          liquor_sales?: number | null
          other_qty?: number | null
          other_sales?: number | null
          venue_id: string
          week_id: string
          wine_pct?: number | null
          wine_qty?: number | null
          wine_sales?: number | null
        }
        Update: {
          beer_pct?: number | null
          beer_qty?: number | null
          beer_sales?: number | null
          created_at?: string
          food_pct?: number | null
          food_qty?: number | null
          food_sales?: number | null
          id?: string
          liquor_pct?: number | null
          liquor_qty?: number | null
          liquor_sales?: number | null
          other_qty?: number | null
          other_sales?: number | null
          venue_id?: string
          week_id?: string
          wine_pct?: number | null
          wine_qty?: number | null
          wine_sales?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "weekly_sales_mix_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "weekly_sales_mix_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "weekly_sales_mix_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_sales_mix_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "weekly_sales_mix_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_scorecard: {
        Row: {
          bar_id: string
          confidence: number | null
          g1_actual: number | null
          g1_score: number | null
          g2_actual: number | null
          g2_score: number | null
          g3_actual: number | null
          g3_score: number | null
          g4_actual: number | null
          g4_score: number | null
          g5_actual: number | null
          g5_score: number | null
          generated_at: string | null
          guest_experience_drivers: string | null
          guest_score: number | null
          id: string
          key_drivers: string | null
          l1_actual: number | null
          l1_score: number | null
          l2_actual: number | null
          l2_score: number | null
          l3_actual: number | null
          l3_score: number | null
          l4_actual: number | null
          l4_score: number | null
          l5_actual: number | null
          l5_score: number | null
          labor_drivers: string | null
          labor_score: number | null
          marketing_explanation: string | null
          marketing_grade: string | null
          marketing_score: number | null
          marketing_trend: string | null
          monday_briefing: string | null
          o1_actual: number | null
          o1_score: number | null
          o2_actual: number | null
          o2_score: number | null
          o3_actual: number | null
          o3_score: number | null
          o4_actual: number | null
          o4_score: number | null
          o5_actual: number | null
          o5_score: number | null
          operations_drivers: string | null
          operations_score: number | null
          overall_grade: string | null
          overall_score: number | null
          qa_grade_mismatch: boolean | null
          r1_actual: number | null
          r1_score: number | null
          r2_actual: number | null
          r2_score: number | null
          r3_actual: number | null
          r3_score: number | null
          r4_actual: number | null
          r4_score: number | null
          r5_actual: number | null
          r5_score: number | null
          revenue_drivers: string | null
          revenue_score: number | null
          s1_actual: number | null
          s1_score: number | null
          s2_actual: number | null
          s2_score: number | null
          s3_actual: number | null
          s3_score: number | null
          s4_actual: number | null
          s4_score: number | null
          s5_actual: number | null
          s5_score: number | null
          trend_4wk: string | null
          venue_id: string | null
          week_id: string
          wins: string | null
        }
        ComputedFields: never
        Insert: {
          bar_id: string
          confidence?: number | null
          g1_actual?: number | null
          g1_score?: number | null
          g2_actual?: number | null
          g2_score?: number | null
          g3_actual?: number | null
          g3_score?: number | null
          g4_actual?: number | null
          g4_score?: number | null
          g5_actual?: number | null
          g5_score?: number | null
          generated_at?: string | null
          guest_experience_drivers?: string | null
          guest_score?: number | null
          id?: string
          key_drivers?: string | null
          l1_actual?: number | null
          l1_score?: number | null
          l2_actual?: number | null
          l2_score?: number | null
          l3_actual?: number | null
          l3_score?: number | null
          l4_actual?: number | null
          l4_score?: number | null
          l5_actual?: number | null
          l5_score?: number | null
          labor_drivers?: string | null
          labor_score?: number | null
          marketing_explanation?: string | null
          marketing_grade?: string | null
          marketing_score?: number | null
          marketing_trend?: string | null
          monday_briefing?: string | null
          o1_actual?: number | null
          o1_score?: number | null
          o2_actual?: number | null
          o2_score?: number | null
          o3_actual?: number | null
          o3_score?: number | null
          o4_actual?: number | null
          o4_score?: number | null
          o5_actual?: number | null
          o5_score?: number | null
          operations_drivers?: string | null
          operations_score?: number | null
          overall_grade?: string | null
          overall_score?: number | null
          qa_grade_mismatch?: boolean | null
          r1_actual?: number | null
          r1_score?: number | null
          r2_actual?: number | null
          r2_score?: number | null
          r3_actual?: number | null
          r3_score?: number | null
          r4_actual?: number | null
          r4_score?: number | null
          r5_actual?: number | null
          r5_score?: number | null
          revenue_drivers?: string | null
          revenue_score?: number | null
          s1_actual?: number | null
          s1_score?: number | null
          s2_actual?: number | null
          s2_score?: number | null
          s3_actual?: number | null
          s3_score?: number | null
          s4_actual?: number | null
          s4_score?: number | null
          s5_actual?: number | null
          s5_score?: number | null
          trend_4wk?: string | null
          venue_id?: string | null
          week_id: string
          wins?: string | null
        }
        Update: {
          bar_id?: string
          confidence?: number | null
          g1_actual?: number | null
          g1_score?: number | null
          g2_actual?: number | null
          g2_score?: number | null
          g3_actual?: number | null
          g3_score?: number | null
          g4_actual?: number | null
          g4_score?: number | null
          g5_actual?: number | null
          g5_score?: number | null
          generated_at?: string | null
          guest_experience_drivers?: string | null
          guest_score?: number | null
          id?: string
          key_drivers?: string | null
          l1_actual?: number | null
          l1_score?: number | null
          l2_actual?: number | null
          l2_score?: number | null
          l3_actual?: number | null
          l3_score?: number | null
          l4_actual?: number | null
          l4_score?: number | null
          l5_actual?: number | null
          l5_score?: number | null
          labor_drivers?: string | null
          labor_score?: number | null
          marketing_explanation?: string | null
          marketing_grade?: string | null
          marketing_score?: number | null
          marketing_trend?: string | null
          monday_briefing?: string | null
          o1_actual?: number | null
          o1_score?: number | null
          o2_actual?: number | null
          o2_score?: number | null
          o3_actual?: number | null
          o3_score?: number | null
          o4_actual?: number | null
          o4_score?: number | null
          o5_actual?: number | null
          o5_score?: number | null
          operations_drivers?: string | null
          operations_score?: number | null
          overall_grade?: string | null
          overall_score?: number | null
          qa_grade_mismatch?: boolean | null
          r1_actual?: number | null
          r1_score?: number | null
          r2_actual?: number | null
          r2_score?: number | null
          r3_actual?: number | null
          r3_score?: number | null
          r4_actual?: number | null
          r4_score?: number | null
          r5_actual?: number | null
          r5_score?: number | null
          revenue_drivers?: string | null
          revenue_score?: number | null
          s1_actual?: number | null
          s1_score?: number | null
          s2_actual?: number | null
          s2_score?: number | null
          s3_actual?: number | null
          s3_score?: number | null
          s4_actual?: number | null
          s4_score?: number | null
          s5_actual?: number | null
          s5_score?: number | null
          trend_4wk?: string | null
          venue_id?: string | null
          week_id?: string
          wins?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "weekly_scorecard_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "weekly_scorecard_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "weekly_scorecard_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_scorecard_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "weekly_scorecard_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_social_metrics: {
        Row: {
          created_at: string
          engagement_rate: number | null
          followers_end: number | null
          followers_net: number | null
          followers_start: number | null
          id: string
          notes: string | null
          platform: Database["public"]["Enums"]["social_platform"]
          posts_count: number | null
          profile_visits: number | null
          total_comments: number | null
          total_impressions: number | null
          total_interactions: number | null
          total_likes: number | null
          total_reach: number | null
          total_shares: number | null
          venue_id: string
          website_clicks: number | null
          week_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          engagement_rate?: number | null
          followers_end?: number | null
          followers_net?: number | null
          followers_start?: number | null
          id?: string
          notes?: string | null
          platform: Database["public"]["Enums"]["social_platform"]
          posts_count?: number | null
          profile_visits?: number | null
          total_comments?: number | null
          total_impressions?: number | null
          total_interactions?: number | null
          total_likes?: number | null
          total_reach?: number | null
          total_shares?: number | null
          venue_id: string
          website_clicks?: number | null
          week_id: string
        }
        Update: {
          created_at?: string
          engagement_rate?: number | null
          followers_end?: number | null
          followers_net?: number | null
          followers_start?: number | null
          id?: string
          notes?: string | null
          platform?: Database["public"]["Enums"]["social_platform"]
          posts_count?: number | null
          profile_visits?: number | null
          total_comments?: number | null
          total_impressions?: number | null
          total_interactions?: number | null
          total_likes?: number | null
          total_reach?: number | null
          total_shares?: number | null
          venue_id?: string
          website_clicks?: number | null
          week_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_social_metrics_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "weekly_social_metrics_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "weekly_social_metrics_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_social_metrics_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weekly_core_computed"
            referencedColumns: ["week_id"]
          },
          {
            foreignKeyName: "weekly_social_metrics_week_id_fkey"
            columns: ["week_id"]
            isOneToOne: false
            referencedRelation: "weeks"
            referencedColumns: ["id"]
          },
        ]
      }
      weeks: {
        Row: {
          bar_id: string
          created_at: string
          id: string
          is_locked: boolean
          notes: string | null
          period_config_id: string | null
          status: string | null
          week_end: string
          week_id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          bar_id: string
          created_at?: string
          id?: string
          is_locked?: boolean
          notes?: string | null
          period_config_id?: string | null
          status?: string | null
          week_end: string
          week_id: string
          week_start: string
        }
        Update: {
          bar_id?: string
          created_at?: string
          id?: string
          is_locked?: boolean
          notes?: string | null
          period_config_id?: string | null
          status?: string | null
          week_end?: string
          week_id?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "weeks_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "weeks_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "weeks_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weeks_period_config_id_fkey"
            columns: ["period_config_id"]
            isOneToOne: false
            referencedRelation: "period_config"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      finding_outcome_stats: {
        Row: {
          attempts: number | null
          avg_score_delta: number | null
          failed: number | null
          finding_type: string | null
          inconclusive: number | null
          resolved: number | null
          resolved_pct: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      post_results_latest: {
        Row: {
          account_followers: number | null
          account_handle: string | null
          account_size: string | null
          account_url: string | null
          angle: string | null
          baseline_views: number | null
          captured_on: string | null
          comments: number | null
          content_item_id: string | null
          created_at: string | null
          data: Json | null
          follows_gained: number | null
          format: string | null
          hook_text: string | null
          hook_type: string | null
          id: string | null
          likes: number | null
          notes: string | null
          outlier_multiple: number | null
          owner: string | null
          placement_id: string | null
          platform: string | null
          post_url: string | null
          posted_at: string | null
          reach: number | null
          saves: number | null
          shares: number | null
          snapshot_day: number | null
          source: string | null
          structure: string | null
          style: string | null
          top_questions: string[] | null
          topic: string | null
          venue_id: string | null
          views: number | null
          why_it_spread: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "post_results_content_item_id_fkey"
            columns: ["content_item_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_results_placement_id_fkey"
            columns: ["placement_id"]
            isOneToOne: false
            referencedRelation: "content_placements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_results_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "post_results_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "post_results_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      trending_now_momentum: {
        Row: {
          days_seen: number | null
          first_seen: string | null
          first_traffic: number | null
          last_seen: string | null
          latest_headline: string | null
          latest_traffic: number | null
          latest_url: string | null
          momentum: string | null
          peak_traffic: number | null
          related_topics: number | null
          times_seen: number | null
          topic: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_ai_call_log_rollup_7d: {
        Row: {
          avg_latency_ms: number | null
          calls: number | null
          cost_usd: number | null
          errors: number | null
          function_name: string | null
          input_tokens: number | null
          output_tokens: number | null
          provider: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_ai_call_log_totals_7d: {
        Row: {
          calls: number | null
          cost_usd: number | null
          error_rate_pct: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_brand_asset_map: {
        Row: {
          asset_key: string | null
          brand: string | null
          by_lanes: string[] | null
          by_niches: string[] | null
          by_profile: boolean | null
          channel_id: string | null
          channel_platform: string | null
          channel_status: string | null
          decision: string | null
          decision_reason: string | null
          follower_date: string | null
          followers: number | null
          found_in: string | null
          grp: string | null
          handle: string | null
          label: string | null
          lane_labels: string[] | null
          needed: boolean | null
          platforms: string[] | null
          playbook_key: string | null
          priority: number | null
          setup_minutes: number | null
          state: string | null
          unlocks: string | null
          url: string | null
          venue_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_brand_mix_status: {
        Row: {
          actual_pct: number | null
          brand: string | null
          bucket: string | null
          content_mode: string | null
          gap_pts: number | null
          pieces_30d: number | null
          tagged_30d: number | null
          target_pct: number | null
          untagged_30d: number | null
          venue_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "brand_kits_project_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "brand_kits_project_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "brand_kits_project_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      v_brand_setup_summary: {
        Row: {
          brand: string | null
          extra_on_file: number | null
          gaps: number | null
          in_place: number | null
          later: number | null
          missing: number | null
          needed_count: number | null
          needs_access: number | null
          planned: number | null
          setup_gate: string | null
          setup_score: number | null
          skipped: number | null
          venue_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_content_slots: {
        Row: {
          backup_agent: string | null
          brand_name: string | null
          choice: string | null
          chosen_at: string | null
          chosen_by: string | null
          chosen_piece_id: string | null
          chosen_stage: string | null
          chosen_title: string | null
          created_at: string | null
          display_state: string | null
          drive_brief: Json | null
          drive_brief_status: string | null
          exception: string | null
          history: Json | null
          id: string | null
          job_agent: string | null
          job_id: string | null
          job_status: string | null
          kind: string | null
          lock_at: string | null
          locked_at: string | null
          maker: string | null
          options: Json | null
          planned_at: string | null
          planned_by: string | null
          post_date: string | null
          project_id: string | null
          recommended_piece_id: string | null
          recommended_title: string | null
          slot_no: number | null
          state: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      venue_sync_status: {
        Row: {
          bar_id: string | null
          completed_at: string | null
          error_message: string | null
          records_created: number | null
          records_processed: number | null
          records_updated: number | null
          started_at: string | null
          status: string | null
          sync_type: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "sync_runs_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "sync_runs_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "sync_runs_bar_id_fkey"
            columns: ["bar_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_core_computed: {
        Row: {
          check_avg: number | null
          comps_amount: number | null
          comps_pct: number | null
          days_with_data: number | null
          discounts_amount: number | null
          gross_sales: number | null
          labor_cost_total: number | null
          labor_hours_total: number | null
          labor_pct: number | null
          net_sales: number | null
          overtime_hours: number | null
          refunds_amount: number | null
          scheduled_hours: number | null
          splh: number | null
          ticket_time_avg_minutes: number | null
          tips_amount: number | null
          tips_pct: number | null
          transactions: number | null
          venue_id: string | null
          voids_amount: number | null
          voids_pct: number | null
          week_end: string | null
          week_id: string | null
          week_start: string | null
          weekly_guests: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "weeks_bar_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_asset_map"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "weeks_bar_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "v_brand_setup_summary"
            referencedColumns: ["venue_id"]
          },
          {
            foreignKeyName: "weeks_bar_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      agent_desk_answer: {
        Args: { p_answer: string; p_id: string }
        Returns: Json
      }
      agent_desk_append_note: {
        Args: { _line: string; _notes: string }
        Returns: string
      }
      agent_desk_cancel: {
        Args: { p_id: string; p_reason?: string }
        Returns: Json
      }
      agent_desk_guard: {
        Args: { _id: string }
        Returns: {
          action_item_id: string | null
          attempts: number
          brand_ids: string[]
          claimed_at: string | null
          completed_at: string | null
          content_item_id: string | null
          created_at: string
          due_at: string | null
          fallback_agent: string | null
          from_agent: string
          id: string
          kind: string
          last_run_at: string | null
          notes: string | null
          owner_question: string | null
          parent_id: string | null
          result: Json | null
          result_links: NonNullable<Json>
          schedule: string | null
          spec: NonNullable<Json>
          status: string
          studio_claim_token: string | null
          studio_claimed_by: string | null
          studio_lease_expires_at: string | null
          title: string
          to_agent: string
          updated_at: string
          venue_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "agent_handoffs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      agent_desk_log: {
        Args: {
          _extra?: Json
          _note: string
          _r: Omit<
            Database["public"]["Tables"]["agent_handoffs"]["Row"],
            Database["public"]["Tables"]["agent_handoffs"]["ComputedFields"]
          >
          _title: string
        }
        Returns: undefined
      }
      agent_desk_mark_done: {
        Args: {
          p_id: string
          p_label?: string
          p_summary?: string
          p_url: string
        }
        Returns: Json
      }
      agent_desk_mark_posted: {
        Args: { p_id: string; p_platform: string; p_url: string }
        Returns: Json
      }
      agent_desk_reassign: {
        Args: { p_id: string; p_note?: string; p_to_agent: string }
        Returns: Json
      }
      agent_desk_retry: {
        Args: { p_ids: string[]; p_note?: string }
        Returns: Json
      }
      agent_desk_send_back: {
        Args: { p_id: string; p_note: string }
        Returns: Json
      }
      agent_handoff_resolve_brands: {
        Args: { _spec: Json; _venue: string }
        Returns: string[]
      }
      brand_setup_summaries: {
        Args: { p_venue_ids: string[] }
        Returns: {
          brand: string | null
          extra_on_file: number | null
          gaps: number | null
          in_place: number | null
          later: number | null
          missing: number | null
          needed_count: number | null
          needs_access: number | null
          planned: number | null
          setup_gate: string | null
          setup_score: number | null
          skipped: number | null
          venue_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "v_brand_setup_summary"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      can_view_log_type: {
        Args: {
          _log_type: Database["public"]["Enums"]["log_type"]
          _user_id: string
        }
        Returns: boolean
      }
      collect_hq_numbers: {
        Args: { p_run_key?: string; p_week_start?: string }
        Returns: Json
      }
      compute_setup_scores: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      consume_public_rate_limit: {
        Args: {
          p_key: string
          p_limit: number
          p_scope: string
          p_window_seconds: number
        }
        Returns: Json
      }
      crew_http_harvest: { Args: Record<PropertyKey, never>; Returns: number }
      crew_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          crew_key: string
          crew_kind: string
          crew_name: string
          due_by: string
          failures_7d: number
          last_done: string
          last_finished_at: string
          last_flagged: string
          last_started_at: string
          last_status: string
          last_tried: string
          problem: string
          report_to: string
          runs_7d: number
          schedule: string
          sort_order: number
          state: string
          what_it_does: string
        }[]
      }
      crew_track_request: {
        Args: { p_crew: string; p_request_id: number }
        Returns: number
      }
      get_grade: {
        Args: { score: number }
        Returns: Database["public"]["Enums"]["grade_letter"]
      }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      get_user_venue_role: {
        Args: { _user_id: string; _venue_id: string }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hq_agent_name: { Args: { x: string }; Returns: string }
      hq_apply_inbound_reply: {
        Args: { p_inbound_id: string }
        Returns: number
      }
      hq_can_inspect_user: { Args: { _user_id: string }; Returns: boolean }
      hq_cancel_made_piece: { Args: { _job: string }; Returns: Json }
      hq_check_product_recipe: { Args: { r: Json }; Returns: undefined }
      hq_choose_slot: {
        Args: { _own_title?: string; _piece?: string; _slot: string }
        Returns: Json
      }
      hq_claim_automation_send: {
        Args: { p_expected_attempted_at?: string; p_queue_id: string }
        Returns: Json
      }
      hq_claim_worker: {
        Args: { p_key: string; p_lease_seconds?: number }
        Returns: Json
      }
      hq_contact_gate: {
        Args: {
          p_channel: string
          p_project_id: string
          p_queue_id: string
          p_subject_id?: string
          p_subject_type?: string
          p_to: string
        }
        Returns: Json
      }
      hq_contact_opt_out: {
        Args: {
          p_actor?: string
          p_channel: string
          p_prospect_id?: string
          p_summary?: string
          p_value?: string
        }
        Returns: Json
      }
      hq_create_pipeline: {
        Args: { p_job: Json; p_new_content?: Json; p_steps: Json }
        Returns: string
      }
      hq_daily_post_status: {
        Args: { _before: string; _item: string; _raw: string }
        Returns: string
      }
      hq_daily_post_sync: { Args: { _item_id: string }; Returns: boolean }
      hq_dispatch_edge_function: {
        Args: { p_body?: Json; p_function: string }
        Returns: number
      }
      hq_drive_pass_ok: {
        Args: { _project_id: string; _user_id: string }
        Returns: boolean
      }
      hq_drive_stored_link_hits: { Args: { _ids: string[] }; Returns: string[] }
      hq_ensure_slots: { Args: { _days?: number }; Returns: number }
      hq_export_key: { Args: { ref: string }; Returns: string }
      hq_export_review_decision: {
        Args: {
          p_exclude?: string
          p_item: string
          p_job?: Json
          p_maker: string
          p_platforms?: string[]
          p_review?: Json
        }
        Returns: boolean
      }
      hq_finish_automation_send: {
        Args: {
          p_attempted_at: string
          p_queue_id: string
          p_result: Json
          p_to: string
        }
        Returns: Json
      }
      hq_halt_person_sequences: {
        Args: {
          p_inbound_lead_id: string
          p_prospect_id: string
          p_reason: string
        }
        Returns: number
      }
      hq_handoff_piece_changed: {
        Args: {
          n: Omit<
            Database["public"]["Tables"]["agent_handoffs"]["Row"],
            Database["public"]["Tables"]["agent_handoffs"]["ComputedFields"]
          >
          o: Omit<
            Database["public"]["Tables"]["agent_handoffs"]["Row"],
            Database["public"]["Tables"]["agent_handoffs"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      hq_is_email_suppressed: {
        Args: { p_email: string; p_project_id: string }
        Returns: boolean
      }
      hq_item_independently_passed: {
        Args: { p_default_maker: string; p_exclude?: string; p_item: string }
        Returns: boolean
      }
      hq_keep_recommended: {
        Args: { _project: string; _through: string }
        Returns: number
      }
      hq_lead_bulk_update: {
        Args: {
          p_action: string
          p_handoff_note?: string
          p_ids: string[]
          p_lead_type?: string
          p_target_user?: string
        }
        Returns: Json
      }
      hq_lead_claim: { Args: { p_prospect_id: string }; Returns: Json }
      hq_lead_confirm_won: {
        Args: {
          p_closed_by: string
          p_deal_id?: string
          p_monthly: number
          p_package_id: string
          p_pay_level: string
          p_prospect_id: string
          p_setup: number
        }
        Returns: undefined
      }
      hq_lead_import: {
        Args: {
          p_brought_by?: string
          p_commit?: boolean
          p_found_by?: string
          p_lead_type?: string
          p_rows: Json
        }
        Returns: Json
      }
      hq_lead_log_result: {
        Args: { p_details?: Json; p_prospect_id: string; p_result: string }
        Returns: Json
      }
      hq_lead_mark_cancelled: {
        Args: { p_at: string; p_prospect_id: string }
        Returns: undefined
      }
      hq_lead_record_refund: {
        Args: { p_amount: number; p_note: string; p_prospect_id: string }
        Returns: undefined
      }
      hq_lead_release: { Args: { p_prospect_id: string }; Returns: undefined }
      hq_lead_set_preview_link: {
        Args: { p_link: string; p_prospect_id: string }
        Returns: undefined
      }
      hq_lead_stage_event: {
        Args: {
          p_actor?: string
          p_channel?: string
          p_event: string
          p_prospect_id: string
          p_summary?: string
        }
        Returns: Json
      }
      hq_lead_stage_rank: { Args: { p_status: string }; Returns: number }
      hq_lead_stale_sweep: { Args: Record<PropertyKey, never>; Returns: Json }
      hq_lock_due_slots: { Args: Record<PropertyKey, never>; Returns: Json }
      hq_lock_slots_core: { Args: { _only?: string }; Returns: Json }
      hq_long_video_hold_on: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      hq_make_day_free: {
        Args: { _date: string; _kind: string; _piece: string; _project: string }
        Returns: boolean
      }
      hq_make_piece: {
        Args: { _piece: string; _post_date?: string }
        Returns: Json
      }
      hq_make_piece_core: {
        Args: {
          _auto_next?: boolean
          _by: string
          _piece: string
          _post_date: string
        }
        Returns: Json
      }
      hq_mark_daily_post_posted: {
        Args: { _live_url?: string; _note?: string; _placement_id: string }
        Returns: Json
      }
      hq_mark_drive_daily_post_posted: {
        Args: {
          _actor_id: string
          _channel: string
          _folder_id: string
          _live_url?: string
          _note?: string
          _post_date: string
          _project_id: string
          _snapshot: Json
        }
        Returns: Json
      }
      hq_move_slot: {
        Args: { _slot: string; _to_date: string }
        Returns: string
      }
      hq_normalize_domain: { Args: { p_url: string }; Returns: string }
      hq_normalize_email: { Args: { p_raw: string }; Returns: string }
      hq_normalize_phone: { Args: { p_raw: string }; Returns: string }
      hq_numbers_fixture_lead: {
        Args: { p_data: Json; p_email: string; p_source: string }
        Returns: boolean
      }
      hq_numbers_reporting_window: {
        Args: { p_observed_at?: string; p_week_start?: string }
        Returns: {
          current_week_start: string
          period_complete: boolean
          week_start: string
          window_end: string
          window_start: string
        }[]
      }
      hq_pause_pipeline: {
        Args: { p_job_id: string; p_paused: boolean }
        Returns: undefined
      }
      hq_piece_held: { Args: { _piece: string }; Returns: boolean }
      hq_piece_kind: {
        Args: { _format: string; _gp: Json; _purpose: string }
        Returns: string
      }
      hq_plan_slots: { Args: { _p: Json }; Returns: Json }
      hq_post_key: {
        Args: { _platform: string; _url: string }
        Returns: string
      }
      hq_product_run_event: {
        Args: {
          p_action: string
          p_details?: Json
          p_job_id: string
          p_revision: number
          p_stage_key: string
        }
        Returns: Json
      }
      hq_product_run_outlets: { Args: { r: Json; state: Json }; Returns: Json }
      hq_promote_inbound_lead: { Args: { p_lead_id: string }; Returns: string }
      hq_record_delivery_event: {
        Args: {
          p_event_id: string
          p_message_id: string
          p_occurred_at: string
          p_state: string
          p_type: string
        }
        Returns: undefined
      }
      hq_review_passes: {
        Args: { released_platforms?: string[]; rv: Json }
        Returns: boolean
      }
      hq_route_capture: {
        Args: { p_capture_id: string; p_project_id: string; p_type: string }
        Returns: Json
      }
      hq_sales_activity_summary: {
        Args: { p_from?: string; p_to?: string }
        Returns: Json
      }
      hq_sales_business_add: {
        Args: { p_day: string; p_days: number }
        Returns: string
      }
      hq_sales_business_elapsed: {
        Args: { p_from: string; p_to: string }
        Returns: number
      }
      hq_sales_owner_ask: {
        Args: {
          p_due?: string
          p_id: string
          p_spec: Json
          p_title: string
          p_type: string
        }
        Returns: string
      }
      hq_sales_require: { Args: { p_admin?: boolean }; Returns: undefined }
      hq_sales_team: { Args: Record<PropertyKey, never>; Returns: boolean }
      hq_sales_weekday: { Args: { p_day: string }; Returns: string }
      hq_save_idea_prompts: { Args: { _p: Json }; Returns: Json }
      hq_save_recovery_draft: {
        Args: {
          p_basis: Json
          p_dollars: number
          p_end: string
          p_metrics: Json
          p_narrative: string
          p_project_id: string
          p_start: string
        }
        Returns: string
      }
      hq_save_worker: {
        Args: {
          p_key: string
          p_release?: boolean
          p_state: Json
          p_token: string
        }
        Returns: boolean
      }
      hq_set_crew_default_brands: {
        Args: { p_brand_ids: string[]; p_crew_key: string }
        Returns: undefined
      }
      hq_slot_agent: {
        Args: { _date: string; _maker: string }
        Returns: string
      }
      hq_slot_backup: {
        Args: { _backup: string; _date: string; _maker: string }
        Returns: string
      }
      hq_slot_can_edit: { Args: { _project: string }; Returns: boolean }
      hq_slot_existing_piece: {
        Args: {
          _exclude?: string
          _kind: string
          _post_date: string
          _project: string
        }
        Returns: string
      }
      hq_slot_find_open_job: {
        Args: {
          _kind: string
          _post_date: string
          _project: string
          _slot_id: string
        }
        Returns: string
      }
      hq_slot_format: { Args: { _kind: string }; Returns: string }
      hq_slot_is_planner: { Args: Record<PropertyKey, never>; Returns: boolean }
      hq_slot_lock_at: {
        Args: { _kind: string; _post_date: string }
        Returns: string
      }
      hq_slot_put_prompt: {
        Args: { _agent: string; _o: Json; _overwrite: boolean; _piece: string }
        Returns: boolean
      }
      hq_slot_resolve_brand: { Args: { _b: string }; Returns: string }
      hq_studio_can_access: { Args: { p_project_id: string }; Returns: boolean }
      hq_studio_cancel: { Args: { p_handoff_id: string }; Returns: Json }
      hq_studio_claim: {
        Args: { p_handoff_id: string; p_worker?: string }
        Returns: Json
      }
      hq_studio_complete: {
        Args: {
          p_claim_token: string
          p_expected_revision: number
          p_handoff_id: string
          p_result: Json
          p_result_links?: Json
          p_status?: string
        }
        Returns: Json
      }
      hq_studio_record_result: {
        Args: { p_content_id: string; p_metrics: Json; p_placement_id: string }
        Returns: Json
      }
      hq_studio_request: {
        Args: {
          p_action_item_id?: string
          p_content_id: string
          p_expected_revision: number
          p_idempotency_key: string
          p_instructions?: string
          p_task_type: string
        }
        Returns: Json
      }
      hq_studio_results: {
        Args: { p_content_id: string }
        Returns: {
          account_followers: number | null
          account_handle: string | null
          account_size: string | null
          account_url: string | null
          angle: string | null
          baseline_views: number | null
          captured_on: string
          comments: number | null
          content_item_id: string | null
          created_at: string
          data: NonNullable<Json>
          follows_gained: number | null
          format: string | null
          hook_text: string | null
          hook_type: string | null
          id: string
          likes: number | null
          notes: string | null
          outlier_multiple: number | null
          owner: string
          placement_id: string | null
          platform: string
          post_url: string
          posted_at: string | null
          reach: number | null
          saves: number | null
          shares: number | null
          snapshot_day: number | null
          source: string
          structure: string | null
          style: string | null
          top_questions: string[] | null
          topic: string | null
          venue_id: string | null
          views: number | null
          why_it_spread: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "post_results"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      hq_studio_save: {
        Args: {
          p_content_id: string
          p_expected_revision: number
          p_patch: Json
        }
        Returns: Json
      }
      hq_studio_tasks: {
        Args: { p_content_id: string }
        Returns: {
          action_item_id: string | null
          attempts: number
          brand_ids: string[]
          claimed_at: string | null
          completed_at: string | null
          content_item_id: string | null
          created_at: string
          due_at: string | null
          fallback_agent: string | null
          from_agent: string
          id: string
          kind: string
          last_run_at: string | null
          notes: string | null
          owner_question: string | null
          parent_id: string | null
          result: Json | null
          result_links: NonNullable<Json>
          schedule: string | null
          spec: NonNullable<Json>
          status: string
          studio_claim_token: string | null
          studio_claimed_by: string | null
          studio_lease_expires_at: string | null
          title: string
          to_agent: string
          updated_at: string
          venue_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "agent_handoffs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      hq_subject_person: {
        Args: { p_subject_id: string; p_subject_type: string }
        Returns: Record<string, unknown>
      }
      hq_team_names: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          is_active: boolean
          name: string
        }[]
      }
      hq_try_jsonb: { Args: { _t: string }; Returns: Json }
      hq_undo_daily_post: {
        Args: { _placement_id: string; _posted_at: string }
        Returns: Json
      }
      hq_upsert_daily_post: { Args: { _p: Json }; Returns: Json }
      hq_verify_job_token: {
        Args: { p_function: string; p_token: string }
        Returns: boolean
      }
      ingest_hq_external_observation: {
        Args: {
          p_actual: number
          p_evidence: Json
          p_idempotency_key?: string
          p_mapping_id: string
          p_observed_at: string
          p_receipt_ref: string
          p_week_start: string
          p_window_end: string
          p_window_start: string
        }
        Returns: Json
      }
      is_channel_member: {
        Args: { _channel_id: string; _user_id: string }
        Returns: boolean
      }
      log_crew_run: {
        Args: {
          p_crew: string
          p_details?: Json
          p_done?: string
          p_flagged?: string
          p_started_at?: string
          p_status: string
          p_tried?: string
        }
        Returns: string
      }
      net_http_post: {
        Args: { body_json?: string; headers_json?: string; url: string }
        Returns: number
      }
      toast_submit_lock: {
        Args: { p_key: number; p_spacing_ms: number }
        Returns: undefined
      }
      trace_content_source: {
        Args: { _source_id: string }
        Returns: {
          entity_id: string
          entity_kind: string
          entity_label: string
          entity_status: string
          parent_id: string
        }[]
      }
      trend_urlencode: { Args: { t: string }; Returns: string }
      trend_watch_collect: {
        Args: { p_autocomplete?: boolean }
        Returns: number
      }
      trend_watch_ingest: { Args: Record<PropertyKey, never>; Returns: Json }
      unlock_public_audit_once: {
        Args: {
          p_email: string
          p_message: string
          p_name: string
          p_phone: string
          p_token: string
        }
        Returns: Json
      }
      user_can_access_kit: { Args: { _kit_id: string }; Returns: boolean }
      user_can_access_page: {
        Args: { _page_key: string; _user_id: string }
        Returns: boolean
      }
      user_can_access_project: {
        Args: { _project_id: string }
        Returns: boolean
      }
      user_can_approve_project_message: {
        Args: { _automation_key: string; _project_id: string }
        Returns: boolean
      }
      user_can_edit_brand_product: {
        Args: { _product_id: string }
        Returns: boolean
      }
      user_can_manage_brand: { Args: { _project_id: string }; Returns: boolean }
      user_can_manage_project: {
        Args: { _project_id: string }
        Returns: boolean
      }
      user_can_read_step_guide: {
        Args: { _guide_id: string }
        Returns: boolean
      }
      user_has_bar_access: {
        Args: { _bar_id: string; _user_id: string }
        Returns: boolean
      }
      user_has_position: {
        Args: {
          _position: Database["public"]["Enums"]["log_position"]
          _user_id: string
        }
        Returns: boolean
      }
      user_venue_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
      verify_hq_external_metric_mapping: {
        Args: {
          p_account_ref: string
          p_currency?: string
          p_enabled?: boolean
          p_kpi_key: string
          p_measurement_kind: string
          p_pillar_key: string
          p_project_id: string
          p_provider: string
          p_source_ref: string
          p_verification_ref: string
          p_window_basis: string
        }
        Returns: Json
      }
      verify_job_token: {
        Args: { p_job: string; p_token: string }
        Returns: boolean
      }
    }
    Enums: {
      access_level: "all_staff" | "managers_only" | "gm_only" | "owner_only"
      action_taken_type:
        | "verbal_warning"
        | "written_warning"
        | "final_warning"
        | "suspension"
        | "termination"
        | "coaching"
        | "recognition"
        | "other"
      app_role:
        | "admin"
        | "manager"
        | "staff"
        | "owner"
        | "gm"
        | "shift_lead"
        | "client"
      approval_status:
        | "unreviewed"
        | "approved"
        | "dismissed"
        | "snoozed"
        | "modified"
      automation_channel:
        | "email"
        | "sms"
        | "linkedin_dm"
        | "instagram_dm"
        | "review_reply"
      automation_key:
        | "followup_sequence"
        | "reactivation"
        | "review_request"
        | "emergency_lead_alert"
      automation_queue_status:
        | "pending_review"
        | "approved"
        | "sending"
        | "sent"
        | "rejected"
        | "failed"
        | "canceled"
      capture_ai_status:
        | "none"
        | "pending"
        | "suggested"
        | "accepted"
        | "rejected"
      capture_item_status: "inbox" | "routed" | "archived"
      capture_routed_type:
        | "task"
        | "idea"
        | "note"
        | "brand_asset"
        | "crm_lead"
        | "content_idea"
      chat_channel_type: "team" | "dm"
      confidence_level: "high" | "medium" | "low"
      crm_company_status: "prospect" | "active" | "past" | "archived"
      crm_deal_stage: "lead" | "pitch" | "proposal" | "won" | "lost"
      crm_interaction_type: "call" | "email" | "meeting" | "note"
      dismiss_reason:
        | "already_addressed"
        | "not_relevant"
        | "will_address_later"
        | "other"
      doc_category:
        | "sop"
        | "policy"
        | "training"
        | "menu"
        | "recipe"
        | "safety"
        | "compliance"
        | "onboarding"
        | "reference"
        | "other"
      doc_scope: "company_wide" | "venue_specific"
      doc_status:
        | "draft"
        | "active"
        | "under_review"
        | "archived"
        | "superseded"
      effort_level_enum: "quick" | "short" | "medium" | "long" | "project"
      employment_status:
        | "active"
        | "inactive"
        | "terminated"
        | "on_leave"
        | "suspended"
      employment_type: "full_time" | "part_time" | "seasonal" | "temporary"
      event_type_enum:
        | "live_music"
        | "trivia"
        | "sports_viewing"
        | "holiday"
        | "private_event"
        | "community"
        | "promotion"
        | "other"
      execution_status:
        | "todo"
        | "in_progress"
        | "done"
        | "blocked"
        | "cancelled"
      feedback_vote: "up" | "down"
      field_type:
        | "short_text"
        | "long_text"
        | "number"
        | "boolean"
        | "select"
        | "date"
        | "time"
        | "rating_1_10"
      grade_letter: "A" | "B" | "C" | "D" | "F"
      inbound_lead_status: "new" | "reviewed" | "promoted" | "archived"
      incident_type:
        | "late_arrival"
        | "no_show"
        | "callout"
        | "early_leave"
        | "policy_violation"
        | "guest_complaint"
        | "cash_handling"
        | "insubordination"
        | "dress_code"
        | "safety"
        | "positive"
        | "other"
      ingestion_status:
        | "pending"
        | "running"
        | "completed"
        | "failed"
        | "partial"
      insight_sentiment: "positive" | "neutral" | "negative"
      insight_source: "ai_daily" | "ai_weekly" | "system" | "manual"
      insight_type_enum:
        | "anomaly"
        | "trend"
        | "comparison"
        | "prediction"
        | "threshold"
        | "correlation"
        | "recommendation"
        | "celebration"
      log_intent:
        | "incident"
        | "accident"
        | "maintenance"
        | "guest_issue"
        | "shift_notes"
        | "shoutout"
        | "end_of_shift"
        | "voice_note"
      log_position: "general_manager" | "shift_lead" | "staff"
      log_severity: "critical" | "high" | "medium" | "low" | "positive" | "info"
      log_status: "draft" | "submitted"
      log_type: "gm_log" | "lead_log" | "staff_quick_log"
      pacing_type: "above" | "at" | "below"
      performance_label:
        | "excellent"
        | "good"
        | "average"
        | "below_average"
        | "poor"
      performance_rating: "exceeds" | "meets" | "below" | "unsatisfactory"
      pillar_type: "revenue" | "labor" | "operations" | "guest_experience"
      post_type:
        | "photo"
        | "video"
        | "reel"
        | "story"
        | "carousel"
        | "text"
        | "other"
      promo_type:
        | "happy_hour"
        | "special"
        | "seasonal"
        | "event_based"
        | "loyalty"
        | "other"
      review_platform:
        | "google"
        | "yelp"
        | "tripadvisor"
        | "facebook"
        | "opentable"
        | "other"
      review_type:
        | "30_day"
        | "60_day"
        | "90_day"
        | "annual"
        | "promotion"
        | "pip"
        | "exit"
        | "other"
      run_type:
        | "toast_daily"
        | "toast_weekly"
        | "sevenshifts_daily"
        | "asana_sync"
        | "ai_daily"
        | "ai_weekly"
        | "manual_import"
        | "migration"
      sales_vs_forecast: "above" | "at" | "below"
      service_subscription_status: "active" | "paused" | "ended"
      severity_level: "critical" | "high" | "medium" | "low"
      shift_rating: "great" | "good" | "okay" | "rough" | "disaster"
      shift_type_enum: "am" | "pm" | "night" | "double"
      social_platform:
        | "instagram"
        | "facebook"
        | "tiktok"
        | "google"
        | "yelp"
        | "x"
        | "other"
        | "youtube"
        | "pinterest"
      staff_context: "foh" | "boh"
      staffing_level: "overstaffed" | "adequate" | "understaffed" | "critical"
      task_priority: "Critical" | "High" | "Medium" | "Low"
      task_status: "Todo" | "In Progress" | "Done"
      termination_reason:
        | "voluntary_resignation"
        | "involuntary_termination"
        | "job_abandonment"
        | "end_of_season"
        | "mutual_agreement"
        | "layoff"
        | "retirement"
        | "other"
      trend_direction: "up" | "down" | "flat"
      weather_type: "sunny" | "cloudy" | "rainy" | "stormy" | "cold" | "hot"
      week_rating: "excellent" | "good" | "average" | "below_average" | "poor"
      week_status: "open" | "closed" | "locked" | "in_review"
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
      access_level: ["all_staff", "managers_only", "gm_only", "owner_only"],
      action_taken_type: [
        "verbal_warning",
        "written_warning",
        "final_warning",
        "suspension",
        "termination",
        "coaching",
        "recognition",
        "other",
      ],
      app_role: [
        "admin",
        "manager",
        "staff",
        "owner",
        "gm",
        "shift_lead",
        "client",
      ],
      approval_status: [
        "unreviewed",
        "approved",
        "dismissed",
        "snoozed",
        "modified",
      ],
      automation_channel: [
        "email",
        "sms",
        "linkedin_dm",
        "instagram_dm",
        "review_reply",
      ],
      automation_key: [
        "followup_sequence",
        "reactivation",
        "review_request",
        "emergency_lead_alert",
      ],
      automation_queue_status: [
        "pending_review",
        "approved",
        "sending",
        "sent",
        "rejected",
        "failed",
        "canceled",
      ],
      capture_ai_status: [
        "none",
        "pending",
        "suggested",
        "accepted",
        "rejected",
      ],
      capture_item_status: ["inbox", "routed", "archived"],
      capture_routed_type: [
        "task",
        "idea",
        "note",
        "brand_asset",
        "crm_lead",
        "content_idea",
      ],
      chat_channel_type: ["team", "dm"],
      confidence_level: ["high", "medium", "low"],
      crm_company_status: ["prospect", "active", "past", "archived"],
      crm_deal_stage: ["lead", "pitch", "proposal", "won", "lost"],
      crm_interaction_type: ["call", "email", "meeting", "note"],
      dismiss_reason: [
        "already_addressed",
        "not_relevant",
        "will_address_later",
        "other",
      ],
      doc_category: [
        "sop",
        "policy",
        "training",
        "menu",
        "recipe",
        "safety",
        "compliance",
        "onboarding",
        "reference",
        "other",
      ],
      doc_scope: ["company_wide", "venue_specific"],
      doc_status: ["draft", "active", "under_review", "archived", "superseded"],
      effort_level_enum: ["quick", "short", "medium", "long", "project"],
      employment_status: [
        "active",
        "inactive",
        "terminated",
        "on_leave",
        "suspended",
      ],
      employment_type: ["full_time", "part_time", "seasonal", "temporary"],
      event_type_enum: [
        "live_music",
        "trivia",
        "sports_viewing",
        "holiday",
        "private_event",
        "community",
        "promotion",
        "other",
      ],
      execution_status: ["todo", "in_progress", "done", "blocked", "cancelled"],
      feedback_vote: ["up", "down"],
      field_type: [
        "short_text",
        "long_text",
        "number",
        "boolean",
        "select",
        "date",
        "time",
        "rating_1_10",
      ],
      grade_letter: ["A", "B", "C", "D", "F"],
      inbound_lead_status: ["new", "reviewed", "promoted", "archived"],
      incident_type: [
        "late_arrival",
        "no_show",
        "callout",
        "early_leave",
        "policy_violation",
        "guest_complaint",
        "cash_handling",
        "insubordination",
        "dress_code",
        "safety",
        "positive",
        "other",
      ],
      ingestion_status: [
        "pending",
        "running",
        "completed",
        "failed",
        "partial",
      ],
      insight_sentiment: ["positive", "neutral", "negative"],
      insight_source: ["ai_daily", "ai_weekly", "system", "manual"],
      insight_type_enum: [
        "anomaly",
        "trend",
        "comparison",
        "prediction",
        "threshold",
        "correlation",
        "recommendation",
        "celebration",
      ],
      log_intent: [
        "incident",
        "accident",
        "maintenance",
        "guest_issue",
        "shift_notes",
        "shoutout",
        "end_of_shift",
        "voice_note",
      ],
      log_position: ["general_manager", "shift_lead", "staff"],
      log_severity: ["critical", "high", "medium", "low", "positive", "info"],
      log_status: ["draft", "submitted"],
      log_type: ["gm_log", "lead_log", "staff_quick_log"],
      pacing_type: ["above", "at", "below"],
      performance_label: [
        "excellent",
        "good",
        "average",
        "below_average",
        "poor",
      ],
      performance_rating: ["exceeds", "meets", "below", "unsatisfactory"],
      pillar_type: ["revenue", "labor", "operations", "guest_experience"],
      post_type: [
        "photo",
        "video",
        "reel",
        "story",
        "carousel",
        "text",
        "other",
      ],
      promo_type: [
        "happy_hour",
        "special",
        "seasonal",
        "event_based",
        "loyalty",
        "other",
      ],
      review_platform: [
        "google",
        "yelp",
        "tripadvisor",
        "facebook",
        "opentable",
        "other",
      ],
      review_type: [
        "30_day",
        "60_day",
        "90_day",
        "annual",
        "promotion",
        "pip",
        "exit",
        "other",
      ],
      run_type: [
        "toast_daily",
        "toast_weekly",
        "sevenshifts_daily",
        "asana_sync",
        "ai_daily",
        "ai_weekly",
        "manual_import",
        "migration",
      ],
      sales_vs_forecast: ["above", "at", "below"],
      service_subscription_status: ["active", "paused", "ended"],
      severity_level: ["critical", "high", "medium", "low"],
      shift_rating: ["great", "good", "okay", "rough", "disaster"],
      shift_type_enum: ["am", "pm", "night", "double"],
      social_platform: [
        "instagram",
        "facebook",
        "tiktok",
        "google",
        "yelp",
        "x",
        "other",
        "youtube",
        "pinterest",
      ],
      staff_context: ["foh", "boh"],
      staffing_level: ["overstaffed", "adequate", "understaffed", "critical"],
      task_priority: ["Critical", "High", "Medium", "Low"],
      task_status: ["Todo", "In Progress", "Done"],
      termination_reason: [
        "voluntary_resignation",
        "involuntary_termination",
        "job_abandonment",
        "end_of_season",
        "mutual_agreement",
        "layoff",
        "retirement",
        "other",
      ],
      trend_direction: ["up", "down", "flat"],
      weather_type: ["sunny", "cloudy", "rainy", "stormy", "cold", "hot"],
      week_rating: ["excellent", "good", "average", "below_average", "poor"],
      week_status: ["open", "closed", "locked", "in_review"],
    },
  },
} as const
