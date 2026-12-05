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
      assignment_submissions: {
        Row: {
          assignment_id: string
          content: string | null
          feedback: string | null
          file_path: string | null
          graded_at: string | null
          id: string
          link: string | null
          score: number | null
          submitted_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          content?: string | null
          feedback?: string | null
          file_path?: string | null
          graded_at?: string | null
          id?: string
          link?: string | null
          score?: number | null
          submitted_at?: string
          user_id: string
        }
        Update: {
          assignment_id?: string
          content?: string | null
          feedback?: string | null
          file_path?: string | null
          graded_at?: string | null
          id?: string
          link?: string | null
          score?: number | null
          submitted_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignment_submissions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      assignments: {
        Row: {
          course_id: string
          created_at: string
          due_date: string | null
          id: string
          instructions: string | null
          is_graduation_project: boolean
          is_visible: boolean
          max_score: number
          module_id: string
          reference_url: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          due_date?: string | null
          id?: string
          instructions?: string | null
          is_graduation_project?: boolean
          is_visible?: boolean
          max_score?: number
          module_id: string
          reference_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          due_date?: string | null
          id?: string
          instructions?: string | null
          is_graduation_project?: boolean
          is_visible?: boolean
          max_score?: number
          module_id?: string
          reference_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "course_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_settings: {
        Row: {
          break_end: string | null
          break_start: string | null
          buffer_minutes: number
          default_meeting_url: string | null
          end_time: string
          id: string
          singleton: boolean
          slot_minutes: number
          start_time: string
          timezone: string
          updated_at: string
          work_days: number[]
        }
        ComputedFields: never
        Insert: {
          break_end?: string | null
          break_start?: string | null
          buffer_minutes?: number
          default_meeting_url?: string | null
          end_time?: string
          id?: string
          singleton?: boolean
          slot_minutes?: number
          start_time?: string
          timezone?: string
          updated_at?: string
          work_days?: number[]
        }
        Update: {
          break_end?: string | null
          break_start?: string | null
          buffer_minutes?: number
          default_meeting_url?: string | null
          end_time?: string
          id?: string
          singleton?: boolean
          slot_minutes?: number
          start_time?: string
          timezone?: string
          updated_at?: string
          work_days?: number[]
        }
        Relationships: []
      }
      consultation_package_purchases: {
        Row: {
          admin_notes: string | null
          approved_at: string | null
          created_at: string
          id: string
          package_id: string
          payment_proof_url: string | null
          sessions_remaining: number
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          approved_at?: string | null
          created_at?: string
          id?: string
          package_id: string
          payment_proof_url?: string | null
          sessions_remaining?: number
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          approved_at?: string | null
          created_at?: string
          id?: string
          package_id?: string
          payment_proof_url?: string | null
          sessions_remaining?: number
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultation_package_purchases_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "consultation_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      consultation_packages: {
        Row: {
          active: boolean
          created_at: string
          currency: string
          description_ar: string | null
          description_en: string | null
          id: string
          name_ar: string
          name_en: string
          price: number
          sessions_count: number
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          currency?: string
          description_ar?: string | null
          description_en?: string | null
          id?: string
          name_ar: string
          name_en: string
          price?: number
          sessions_count: number
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          currency?: string
          description_ar?: string | null
          description_en?: string | null
          id?: string
          name_ar?: string
          name_en?: string
          price?: number
          sessions_count?: number
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      consultation_slots: {
        Row: {
          admin_notes: string | null
          booked_at: string | null
          booked_by: string | null
          booker_email: string | null
          booker_name: string | null
          booker_phone: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          created_at: string
          details: string | null
          duration_minutes: number
          id: string
          meeting_url: string | null
          package_purchase_id: string | null
          starts_at: string
          status: string
          topic: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          booked_at?: string | null
          booked_by?: string | null
          booker_email?: string | null
          booker_name?: string | null
          booker_phone?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          details?: string | null
          duration_minutes?: number
          id?: string
          meeting_url?: string | null
          package_purchase_id?: string | null
          starts_at: string
          status?: string
          topic?: string | null
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          booked_at?: string | null
          booked_by?: string | null
          booker_email?: string | null
          booker_name?: string | null
          booker_phone?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          details?: string | null
          duration_minutes?: number
          id?: string
          meeting_url?: string | null
          package_purchase_id?: string | null
          starts_at?: string
          status?: string
          topic?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultation_slots_package_purchase_id_fkey"
            columns: ["package_purchase_id"]
            isOneToOne: false
            referencedRelation: "consultation_package_purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      contracts: {
        Row: {
          country_ar: string | null
          country_code: string
          country_en: string | null
          created_at: string
          description_ar: string | null
          description_en: string | null
          display_order: number
          id: string
          industry_ar: string | null
          industry_en: string | null
          is_active: boolean
          is_current: boolean
          org_ar: string
          org_en: string | null
          role_ar: string | null
          role_en: string | null
          updated_at: string
          year: string | null
        }
        ComputedFields: never
        Insert: {
          country_ar?: string | null
          country_code?: string
          country_en?: string | null
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          display_order?: number
          id?: string
          industry_ar?: string | null
          industry_en?: string | null
          is_active?: boolean
          is_current?: boolean
          org_ar: string
          org_en?: string | null
          role_ar?: string | null
          role_en?: string | null
          updated_at?: string
          year?: string | null
        }
        Update: {
          country_ar?: string | null
          country_code?: string
          country_en?: string | null
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          display_order?: number
          id?: string
          industry_ar?: string | null
          industry_en?: string | null
          is_active?: boolean
          is_current?: boolean
          org_ar?: string
          org_en?: string | null
          role_ar?: string | null
          role_en?: string | null
          updated_at?: string
          year?: string | null
        }
        Relationships: []
      }
      coupon_redemptions: {
        Row: {
          coupon_id: string
          discount_amount: number
          enrollment_id: string
          id: string
          redeemed_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          coupon_id: string
          discount_amount: number
          enrollment_id: string
          id?: string
          redeemed_at?: string
          user_id: string
        }
        Update: {
          coupon_id?: string
          discount_amount?: number
          enrollment_id?: string
          id?: string
          redeemed_at?: string
          user_id?: string
        }
        Relationships: []
      }
      coupons: {
        Row: {
          active: boolean
          code: string
          course_id: string | null
          created_at: string
          discount_type: Database["public"]["Enums"]["coupon_discount_type"]
          discount_value: number
          expires_at: string | null
          id: string
          max_uses: number | null
          note: string | null
          updated_at: string
          used_count: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          course_id?: string | null
          created_at?: string
          discount_type?: Database["public"]["Enums"]["coupon_discount_type"]
          discount_value: number
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          note?: string | null
          updated_at?: string
          used_count?: number
        }
        Update: {
          active?: boolean
          code?: string
          course_id?: string | null
          created_at?: string
          discount_type?: Database["public"]["Enums"]["coupon_discount_type"]
          discount_value?: number
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          note?: string | null
          updated_at?: string
          used_count?: number
        }
        Relationships: []
      }
      course_feedback: {
        Row: {
          answers: NonNullable<Json>
          comments: string | null
          content_rating: number | null
          course_id: string
          created_at: string
          expectations_rating: number | null
          id: string
          is_featured: boolean
          pace: string | null
          trainer_rating: number | null
          updated_at: string
          user_id: string
          would_recommend: boolean | null
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          comments?: string | null
          content_rating?: number | null
          course_id: string
          created_at?: string
          expectations_rating?: number | null
          id?: string
          is_featured?: boolean
          pace?: string | null
          trainer_rating?: number | null
          updated_at?: string
          user_id: string
          would_recommend?: boolean | null
        }
        Update: {
          answers?: NonNullable<Json>
          comments?: string | null
          content_rating?: number | null
          course_id?: string
          created_at?: string
          expectations_rating?: number | null
          id?: string
          is_featured?: boolean
          pace?: string | null
          trainer_rating?: number | null
          updated_at?: string
          user_id?: string
          would_recommend?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "course_feedback_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_interests: {
        Row: {
          admin_notes: string | null
          country_code: string | null
          course_id: string | null
          course_title: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          language: string
          notes: string | null
          phone: string | null
          status: string
          updated_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          country_code?: string | null
          course_id?: string | null
          course_title?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          language?: string
          notes?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          admin_notes?: string | null
          country_code?: string | null
          course_id?: string | null
          course_title?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          language?: string
          notes?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "course_interests_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_leads: {
        Row: {
          created_at: string
          email: string
          id: string
          language: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          language?: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          language?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      course_modules: {
        Row: {
          completed_by_admin: boolean
          course_id: string
          created_at: string
          id: string
          online_url: string | null
          order_index: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_by_admin?: boolean
          course_id: string
          created_at?: string
          id?: string
          online_url?: string | null
          order_index?: number
          title: string
          updated_at?: string
        }
        Update: {
          completed_by_admin?: boolean
          course_id?: string
          created_at?: string
          id?: string
          online_url?: string | null
          order_index?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_sessions: {
        Row: {
          course_id: string
          created_at: string
          duration_minutes: number
          id: string
          online_url: string | null
          starts_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          duration_minutes?: number
          id?: string
          online_url?: string | null
          starts_at: string
          title: string
        }
        Update: {
          course_id?: string
          created_at?: string
          duration_minutes?: number
          id?: string
          online_url?: string | null
          starts_at?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_sessions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_share_codes: {
        Row: {
          attempts: number
          code_hash: string
          created_at: string
          expires_at: string
          link_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          created_at?: string
          expires_at: string
          link_id: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          created_at?: string
          expires_at?: string
          link_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_share_codes_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: true
            referencedRelation: "course_share_links"
            referencedColumns: ["id"]
          },
        ]
      }
      course_share_links: {
        Row: {
          auto_close: boolean
          bind_first: boolean
          bound_email: string | null
          claim_hash: string | null
          closed_at: string | null
          course_id: string
          created_at: string
          created_by: string
          expires_at: string | null
          id: string
          revoked_at: string | null
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          auto_close?: boolean
          bind_first?: boolean
          bound_email?: string | null
          claim_hash?: string | null
          closed_at?: string | null
          course_id: string
          created_at?: string
          created_by: string
          expires_at?: string | null
          id?: string
          revoked_at?: string | null
          token_hash: string
        }
        Update: {
          auto_close?: boolean
          bind_first?: boolean
          bound_email?: string | null
          claim_hash?: string | null
          closed_at?: string | null
          course_id?: string
          created_at?: string
          created_by?: string
          expires_at?: string | null
          id?: string
          revoked_at?: string | null
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_share_links_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_trainers: {
        Row: {
          course_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_trainers_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          active: boolean
          brand_name: string | null
          brand_primary_color: string | null
          brand_tagline_ar: string | null
          brand_tagline_en: string | null
          certificate_settings: NonNullable<Json>
          course_goals: string | null
          cover_emoji: string | null
          created_at: string
          currency: string
          delivery_mode: string
          description: string | null
          ends_at: string | null
          finished_at: string | null
          id: string
          installments_count: number
          is_archived: boolean
          is_upcoming: boolean
          logo_url: string | null
          online_url: string | null
          phase: number
          price: number | null
          slug: string | null
          starts_at: string | null
          target_audience: string | null
          title: string
          total_hours: number
          track_key: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          brand_name?: string | null
          brand_primary_color?: string | null
          brand_tagline_ar?: string | null
          brand_tagline_en?: string | null
          certificate_settings?: NonNullable<Json>
          course_goals?: string | null
          cover_emoji?: string | null
          created_at?: string
          currency?: string
          delivery_mode?: string
          description?: string | null
          ends_at?: string | null
          finished_at?: string | null
          id?: string
          installments_count?: number
          is_archived?: boolean
          is_upcoming?: boolean
          logo_url?: string | null
          online_url?: string | null
          phase?: number
          price?: number | null
          slug?: string | null
          starts_at?: string | null
          target_audience?: string | null
          title: string
          total_hours?: number
          track_key?: string | null
        }
        Update: {
          active?: boolean
          brand_name?: string | null
          brand_primary_color?: string | null
          brand_tagline_ar?: string | null
          brand_tagline_en?: string | null
          certificate_settings?: NonNullable<Json>
          course_goals?: string | null
          cover_emoji?: string | null
          created_at?: string
          currency?: string
          delivery_mode?: string
          description?: string | null
          ends_at?: string | null
          finished_at?: string | null
          id?: string
          installments_count?: number
          is_archived?: boolean
          is_upcoming?: boolean
          logo_url?: string | null
          online_url?: string | null
          phase?: number
          price?: number | null
          slug?: string | null
          starts_at?: string | null
          target_audience?: string | null
          title?: string
          total_hours?: number
          track_key?: string | null
        }
        Relationships: []
      }
      custom_countries: {
        Row: {
          created_at: string
          created_by: string | null
          dial: string | null
          flag: string | null
          id: string
          name_ar: string
          name_en: string
          normalized: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          dial?: string | null
          flag?: string | null
          id?: string
          name_ar: string
          name_en: string
          normalized: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          dial?: string | null
          flag?: string | null
          id?: string
          name_ar?: string
          name_en?: string
          normalized?: string
        }
        Relationships: []
      }
      enrollments: {
        Row: {
          blocked: boolean
          certificate_issued: boolean
          certificate_issued_at: string | null
          certificate_requested_at: string | null
          certificate_url: string | null
          certificate_url_ar: string | null
          certificate_url_en: string | null
          coupon_code: string | null
          course_id: string
          created_at: string
          discount_amount: number
          grace_until: string | null
          id: string
          name_ar: string | null
          name_en: string | null
          notes: string | null
          payment_reminder_dismissed_at: string | null
          status: Database["public"]["Enums"]["enrollment_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          blocked?: boolean
          certificate_issued?: boolean
          certificate_issued_at?: string | null
          certificate_requested_at?: string | null
          certificate_url?: string | null
          certificate_url_ar?: string | null
          certificate_url_en?: string | null
          coupon_code?: string | null
          course_id: string
          created_at?: string
          discount_amount?: number
          grace_until?: string | null
          id?: string
          name_ar?: string | null
          name_en?: string | null
          notes?: string | null
          payment_reminder_dismissed_at?: string | null
          status?: Database["public"]["Enums"]["enrollment_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          blocked?: boolean
          certificate_issued?: boolean
          certificate_issued_at?: string | null
          certificate_requested_at?: string | null
          certificate_url?: string | null
          certificate_url_ar?: string | null
          certificate_url_en?: string | null
          coupon_code?: string | null
          course_id?: string
          created_at?: string
          discount_amount?: number
          grace_until?: string | null
          id?: string
          name_ar?: string | null
          name_en?: string | null
          notes?: string | null
          payment_reminder_dismissed_at?: string | null
          status?: Database["public"]["Enums"]["enrollment_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_answers: {
        Row: {
          attempt_id: string
          chosen: number | null
          flagged: boolean | null
          question_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_id: string
          chosen?: number | null
          flagged?: boolean | null
          question_id: string
        }
        Update: {
          attempt_id?: string
          chosen?: number | null
          flagged?: boolean | null
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_answers_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "exam_attempts"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_attempts: {
        Row: {
          count: number
          domain_scores: Json | null
          duration_s: number
          id: string
          option_orders: NonNullable<Json>
          question_ids: string[]
          score: number | null
          standard_scores: Json | null
          started_at: string
          submitted_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          count: number
          domain_scores?: Json | null
          duration_s: number
          id?: string
          option_orders: NonNullable<Json>
          question_ids: string[]
          score?: number | null
          standard_scores?: Json | null
          started_at?: string
          submitted_at?: string | null
          user_id: string
        }
        Update: {
          count?: number
          domain_scores?: Json | null
          duration_s?: number
          id?: string
          option_orders?: NonNullable<Json>
          question_ids?: string[]
          score?: number | null
          standard_scores?: Json | null
          started_at?: string
          submitted_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      exam_questions: {
        Row: {
          approved: boolean
          correct: number
          difficulty: string | null
          domain: string
          explanation: string | null
          id: string
          official_item: boolean
          options: NonNullable<Json>
          refs: Json | null
          source_status: string | null
          standard: string | null
          standard_title: string | null
          stem: string
          weight_pct: number | null
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          correct: number
          difficulty?: string | null
          domain: string
          explanation?: string | null
          id: string
          official_item?: boolean
          options: NonNullable<Json>
          refs?: Json | null
          source_status?: string | null
          standard?: string | null
          standard_title?: string | null
          stem: string
          weight_pct?: number | null
        }
        Update: {
          approved?: boolean
          correct?: number
          difficulty?: string | null
          domain?: string
          explanation?: string | null
          id?: string
          official_item?: boolean
          options?: NonNullable<Json>
          refs?: Json | null
          source_status?: string | null
          standard?: string | null
          standard_title?: string | null
          stem?: string
          weight_pct?: number | null
        }
        Relationships: []
      }
      feedback_questions: {
        Row: {
          created_at: string
          id: string
          is_default: boolean
          is_required: boolean
          is_visible: boolean
          key: string | null
          kind: string
          label_ar: string
          label_en: string
          options: NonNullable<Json>
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_default?: boolean
          is_required?: boolean
          is_visible?: boolean
          key?: string | null
          kind: string
          label_ar: string
          label_en: string
          options?: NonNullable<Json>
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_default?: boolean
          is_required?: boolean
          is_visible?: boolean
          key?: string | null
          kind?: string
          label_ar?: string
          label_en?: string
          options?: NonNullable<Json>
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      graduation_approval_log: {
        Row: {
          action: string
          actor: string
          assignment_id: string
          at: string
          id: number
          note: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor: string
          assignment_id: string
          at?: string
          id?: never
          note?: string | null
          user_id: string
        }
        Update: {
          action?: string
          actor?: string
          assignment_id?: string
          at?: string
          id?: never
          note?: string | null
          user_id?: string
        }
        Relationships: []
      }
      graduation_approvals: {
        Row: {
          approved_at: string
          approved_by: string
          assignment_id: string
          note: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string
          approved_by: string
          assignment_id: string
          note?: string | null
          user_id: string
        }
        Update: {
          approved_at?: string
          approved_by?: string
          assignment_id?: string
          note?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "graduation_approvals_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      guest_access: {
        Row: {
          created_at: string
          created_by: string
          email: string
          enabled: boolean
          failed_count: number
          id: string
          locked_until: string | null
          name: string
          password_hash: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          email: string
          enabled?: boolean
          failed_count?: number
          id?: string
          locked_until?: string | null
          name?: string
          password_hash: string
          updated_at?: string
          version?: number
        }
        Update: {
          created_at?: string
          created_by?: string
          email?: string
          enabled?: boolean
          failed_count?: number
          id?: string
          locked_until?: string | null
          name?: string
          password_hash?: string
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      guest_course_access: {
        Row: {
          course_id: string
          created_at: string
          guest_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          guest_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          guest_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guest_course_access_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guest_course_access_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guest_access"
            referencedColumns: ["id"]
          },
        ]
      }
      inquiries: {
        Row: {
          created_at: string
          id: string
          message: string
          replied_at: string | null
          reply: string | null
          status: string
          subject: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          replied_at?: string | null
          reply?: string | null
          status?: string
          subject: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          replied_at?: string | null
          reply?: string | null
          status?: string
          subject?: string
          user_id?: string
        }
        Relationships: []
      }
      inquiry_files: {
        Row: {
          created_at: string
          id: string
          inquiry_id: string
          mime: string
          name: string
          path: string
          size: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inquiry_id: string
          mime: string
          name: string
          path: string
          size: number
        }
        Update: {
          created_at?: string
          id?: string
          inquiry_id?: string
          mime?: string
          name?: string
          path?: string
          size?: number
        }
        Relationships: [
          {
            foreignKeyName: "inquiry_files_inquiry_id_fkey"
            columns: ["inquiry_id"]
            isOneToOne: false
            referencedRelation: "inquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      installments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          due_date: string | null
          enrollment_id: string
          id: string
          note: string | null
          paid: boolean
          paid_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          due_date?: string | null
          enrollment_id: string
          id?: string
          note?: string | null
          paid?: boolean
          paid_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          due_date?: string | null
          enrollment_id?: string
          id?: string
          note?: string | null
          paid?: boolean
          paid_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "installments_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "installments_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "trainer_enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      interviews: {
        Row: {
          cover_url: string | null
          created_at: string
          description_ar: string | null
          description_en: string | null
          id: string
          is_published: boolean
          resource_url: string
          sort_order: number
          title_ar: string
          title_en: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cover_url?: string | null
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          id?: string
          is_published?: boolean
          resource_url: string
          sort_order?: number
          title_ar: string
          title_en?: string | null
          updated_at?: string
        }
        Update: {
          cover_url?: string | null
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          id?: string
          is_published?: boolean
          resource_url?: string
          sort_order?: number
          title_ar?: string
          title_en?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      latest_addition_contacts: {
        Row: {
          addition_id: string
          created_at: string
          email: string
          full_name: string
          id: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          addition_id: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          phone: string
        }
        Update: {
          addition_id?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          phone?: string
        }
        Relationships: [
          {
            foreignKeyName: "latest_addition_contacts_addition_id_fkey"
            columns: ["addition_id"]
            isOneToOne: false
            referencedRelation: "latest_additions"
            referencedColumns: ["id"]
          },
        ]
      }
      latest_additions: {
        Row: {
          collect_contacts: boolean
          created_at: string
          custom_label: string | null
          id: string
          kind: string
          subtitle_ar: string | null
          subtitle_en: string | null
          title_ar: string
          title_en: string
          url: string
        }
        ComputedFields: never
        Insert: {
          collect_contacts?: boolean
          created_at?: string
          custom_label?: string | null
          id?: string
          kind: string
          subtitle_ar?: string | null
          subtitle_en?: string | null
          title_ar: string
          title_en: string
          url: string
        }
        Update: {
          collect_contacts?: boolean
          created_at?: string
          custom_label?: string | null
          id?: string
          kind?: string
          subtitle_ar?: string | null
          subtitle_en?: string | null
          title_ar?: string
          title_en?: string
          url?: string
        }
        Relationships: []
      }
      latest_additions_settings: {
        Row: {
          id: string
          subtitle_ar: string | null
          subtitle_en: string | null
          title_ar: string
          title_en: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          subtitle_ar?: string | null
          subtitle_en?: string | null
          title_ar?: string
          title_en?: string
          updated_at?: string
        }
        Update: {
          id?: string
          subtitle_ar?: string | null
          subtitle_en?: string | null
          title_ar?: string
          title_en?: string
          updated_at?: string
        }
        Relationships: []
      }
      learner_item_progress: {
        Row: {
          completed_at: string | null
          first_seen_at: string | null
          item_id: string
          opened_at: string | null
          user_id: string
          watched_seconds: number[]
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          first_seen_at?: string | null
          item_id: string
          opened_at?: string | null
          user_id: string
          watched_seconds?: number[]
        }
        Update: {
          completed_at?: string | null
          first_seen_at?: string | null
          item_id?: string
          opened_at?: string | null
          user_id?: string
          watched_seconds?: number[]
        }
        Relationships: [
          {
            foreignKeyName: "learner_item_progress_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "module_items"
            referencedColumns: ["id"]
          },
        ]
      }
      module_items: {
        Row: {
          content: string | null
          created_at: string
          duration_seconds: number | null
          id: string
          kind: string
          module_id: string
          order_index: number
          title: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          duration_seconds?: number | null
          id?: string
          kind: string
          module_id: string
          order_index?: number
          title: string
          url?: string | null
        }
        Update: {
          content?: string | null
          created_at?: string
          duration_seconds?: number | null
          id?: string
          kind?: string
          module_id?: string
          order_index?: number
          title?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "module_items_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "course_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          link: string | null
          read: boolean
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read?: boolean
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read?: boolean
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      page_access: {
        Row: {
          mode: string
          page_key: string
          password_hash: string | null
          password_version: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          mode?: string
          page_key: string
          password_hash?: string | null
          password_version?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          mode?: string
          page_key?: string
          password_hash?: string | null
          password_version?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      page_access_grants: {
        Row: {
          page_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          page_key: string
          user_id: string
        }
        Update: {
          page_key?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_access_grants_page_key_fkey"
            columns: ["page_key"]
            isOneToOne: false
            referencedRelation: "page_access"
            referencedColumns: ["page_key"]
          },
        ]
      }
      page_unlock_attempts: {
        Row: {
          at: string
          id: number
          page_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          at?: string
          id?: number
          page_key: string
          user_id: string
        }
        Update: {
          at?: string
          id?: number
          page_key?: string
          user_id?: string
        }
        Relationships: []
      }
      page_unlocks: {
        Row: {
          expires_at: string
          page_key: string
          password_version: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          page_key: string
          password_version: number
          user_id: string
        }
        Update: {
          expires_at?: string
          page_key?: string
          password_version?: number
          user_id?: string
        }
        Relationships: []
      }
      partners: {
        Row: {
          created_at: string
          description_ar: string | null
          description_en: string | null
          display_order: number
          id: string
          industry_ar: string | null
          industry_en: string | null
          is_active: boolean
          logo_url: string | null
          name_ar: string
          name_en: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          display_order?: number
          id?: string
          industry_ar?: string | null
          industry_en?: string | null
          is_active?: boolean
          logo_url?: string | null
          name_ar: string
          name_en?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          display_order?: number
          id?: string
          industry_ar?: string | null
          industry_en?: string | null
          is_active?: boolean
          logo_url?: string | null
          name_ar?: string
          name_en?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      payment_methods: {
        Row: {
          active: boolean
          created_at: string
          details_ar: string | null
          details_en: string | null
          id: string
          name_ar: string
          name_en: string
          order_index: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          details_ar?: string | null
          details_en?: string | null
          id?: string
          name_ar: string
          name_en: string
          order_index?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          details_ar?: string | null
          details_en?: string | null
          id?: string
          name_ar?: string
          name_en?: string
          order_index?: number
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          enrollment_id: string
          id: string
          note: string | null
          paid_at: string
          payment_method_id: string | null
          payment_method_name: string | null
          proof_url: string | null
          status: Database["public"]["Enums"]["payment_status"]
          submitted_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          enrollment_id: string
          id?: string
          note?: string | null
          paid_at?: string
          payment_method_id?: string | null
          payment_method_name?: string | null
          proof_url?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          submitted_by?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          enrollment_id?: string
          id?: string
          note?: string | null
          paid_at?: string
          payment_method_id?: string | null
          payment_method_name?: string | null
          proof_url?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          submitted_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "trainer_enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          activation_request_template_ar: string
          activation_request_template_en: string
          admin_whatsapp_e164: string | null
          id: string
          singleton: boolean
          updated_at: string
          welcome_message_template_ar: string
          welcome_message_template_en: string
        }
        ComputedFields: never
        Insert: {
          activation_request_template_ar?: string
          activation_request_template_en?: string
          admin_whatsapp_e164?: string | null
          id?: string
          singleton?: boolean
          updated_at?: string
          welcome_message_template_ar?: string
          welcome_message_template_en?: string
        }
        Update: {
          activation_request_template_ar?: string
          activation_request_template_en?: string
          admin_whatsapp_e164?: string | null
          id?: string
          singleton?: boolean
          updated_at?: string
          welcome_message_template_ar?: string
          welcome_message_template_en?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_blocked: boolean
          activated_at: string | null
          activation_status: string
          avatar_url: string | null
          country: string | null
          country_code: string | null
          created_at: string
          email: string | null
          force_password_reset: boolean
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_blocked?: boolean
          activated_at?: string | null
          activation_status?: string
          avatar_url?: string | null
          country?: string | null
          country_code?: string | null
          created_at?: string
          email?: string | null
          force_password_reset?: boolean
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          account_blocked?: boolean
          activated_at?: string | null
          activation_status?: string
          avatar_url?: string | null
          country?: string | null
          country_code?: string | null
          created_at?: string
          email?: string | null
          force_password_reset?: boolean
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      site_content: {
        Row: {
          content: NonNullable<Json>
          id: string
          is_visible: boolean
          label: string | null
          section_key: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          id?: string
          is_visible?: boolean
          label?: string | null
          section_key: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          content?: NonNullable<Json>
          id?: string
          is_visible?: boolean
          label?: string | null
          section_key?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      site_popups: {
        Row: {
          body_ar: string | null
          body_en: string | null
          created_at: string
          cta_label_ar: string | null
          cta_label_en: string | null
          cta_url: string | null
          delay_seconds: number
          ends_at: string | null
          frequency: string
          frequency_days: number
          id: string
          image_url: string | null
          is_active: boolean
          starts_at: string | null
          title_ar: string
          title_en: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body_ar?: string | null
          body_en?: string | null
          created_at?: string
          cta_label_ar?: string | null
          cta_label_en?: string | null
          cta_url?: string | null
          delay_seconds?: number
          ends_at?: string | null
          frequency?: string
          frequency_days?: number
          id?: string
          image_url?: string | null
          is_active?: boolean
          starts_at?: string | null
          title_ar: string
          title_en?: string | null
          updated_at?: string
        }
        Update: {
          body_ar?: string | null
          body_en?: string | null
          created_at?: string
          cta_label_ar?: string | null
          cta_label_en?: string | null
          cta_url?: string | null
          delay_seconds?: number
          ends_at?: string | null
          frequency?: string
          frequency_days?: number
          id?: string
          image_url?: string | null
          is_active?: boolean
          starts_at?: string | null
          title_ar?: string
          title_en?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      snapshots: {
        Row: {
          caption_ar: string | null
          caption_en: string | null
          created_at: string
          display_order: number
          id: string
          image_url: string
          is_visible: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          caption_ar?: string | null
          caption_en?: string | null
          created_at?: string
          display_order?: number
          id?: string
          image_url: string
          is_visible?: boolean
          updated_at?: string
        }
        Update: {
          caption_ar?: string | null
          caption_en?: string | null
          created_at?: string
          display_order?: number
          id?: string
          image_url?: string
          is_visible?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      success_cases: {
        Row: {
          challenges_ar: string | null
          challenges_en: string | null
          cover_image_url: string | null
          created_at: string
          description_ar: string | null
          description_en: string | null
          display_order: number
          external_url: string | null
          gallery_urls: string[] | null
          id: string
          is_visible: boolean
          name_ar: string
          name_en: string | null
          results_ar: string | null
          results_en: string | null
          slug: string | null
          solutions_ar: string | null
          solutions_en: string | null
          tools: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          challenges_ar?: string | null
          challenges_en?: string | null
          cover_image_url?: string | null
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          display_order?: number
          external_url?: string | null
          gallery_urls?: string[] | null
          id?: string
          is_visible?: boolean
          name_ar: string
          name_en?: string | null
          results_ar?: string | null
          results_en?: string | null
          slug?: string | null
          solutions_ar?: string | null
          solutions_en?: string | null
          tools?: string[] | null
          updated_at?: string
        }
        Update: {
          challenges_ar?: string | null
          challenges_en?: string | null
          cover_image_url?: string | null
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          display_order?: number
          external_url?: string | null
          gallery_urls?: string[] | null
          id?: string
          is_visible?: boolean
          name_ar?: string
          name_en?: string | null
          results_ar?: string | null
          results_en?: string | null
          slug?: string | null
          solutions_ar?: string | null
          solutions_en?: string | null
          tools?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      support_ticket_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          sender_id: string
          sender_role: string
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          sender_id: string
          sender_role: string
          ticket_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          sender_id?: string
          sender_role?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          course_id: string | null
          created_at: string
          id: string
          last_message_at: string
          status: Database["public"]["Enums"]["support_ticket_status"]
          subject: string
          unread_for_admin: boolean
          unread_for_user: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          created_at?: string
          id?: string
          last_message_at?: string
          status?: Database["public"]["Enums"]["support_ticket_status"]
          subject: string
          unread_for_admin?: boolean
          unread_for_user?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          course_id?: string | null
          created_at?: string
          id?: string
          last_message_at?: string
          status?: Database["public"]["Enums"]["support_ticket_status"]
          subject?: string
          unread_for_admin?: boolean
          unread_for_user?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      testimonials: {
        Row: {
          avatar_url: string | null
          company: string | null
          created_at: string
          display_order: number
          id: string
          is_visible: boolean
          name: string
          quote: string
          rating: number | null
          role: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          company?: string | null
          created_at?: string
          display_order?: number
          id?: string
          is_visible?: boolean
          name: string
          quote: string
          rating?: number | null
          role?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          company?: string | null
          created_at?: string
          display_order?: number
          id?: string
          is_visible?: boolean
          name?: string
          quote?: string
          rating?: number | null
          role?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      tool_access: {
        Row: {
          granted_at: string
          granted_by: string | null
          tool: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          granted_at?: string
          granted_by?: string | null
          tool: string
          user_id: string
        }
        Update: {
          granted_at?: string
          granted_by?: string | null
          tool?: string
          user_id?: string
        }
        Relationships: []
      }
      tool_access_requests: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          status: string
          tool: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          status?: string
          tool: string
          user_id: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          status?: string
          tool?: string
          user_id?: string
        }
        Relationships: []
      }
      tool_workspace_versions: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          tool: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: NonNullable<Json>
          id?: string
          tool: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          tool?: string
          user_id?: string
        }
        Relationships: []
      }
      tool_workspaces: {
        Row: {
          data: NonNullable<Json>
          revision: number
          tool: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          revision?: number
          tool: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          data?: NonNullable<Json>
          revision?: number
          tool?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      trainee_notes: {
        Row: {
          content: string
          created_at: string
          id: string
          module_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          id?: string
          module_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          module_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trainee_notes_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "course_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      trainer_permissions: {
        Row: {
          can_approve_enrollments: boolean
          can_archive_course: boolean
          can_edit_content: boolean
          can_grade_assignments: boolean
          can_grade_graduation: boolean
          can_view_trainees: boolean
          course_trainer_id: string
          created_at: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          can_approve_enrollments?: boolean
          can_archive_course?: boolean
          can_edit_content?: boolean
          can_grade_assignments?: boolean
          can_grade_graduation?: boolean
          can_view_trainees?: boolean
          course_trainer_id: string
          created_at?: string
          id?: string
          updated_at?: string
        }
        Update: {
          can_approve_enrollments?: boolean
          can_archive_course?: boolean
          can_edit_content?: boolean
          can_grade_assignments?: boolean
          can_grade_graduation?: boolean
          can_view_trainees?: boolean
          course_trainer_id?: string
          created_at?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      trainings: {
        Row: {
          challenge_ar: string | null
          challenge_en: string | null
          cover_url: string | null
          created_at: string
          gallery: NonNullable<Json>
          id: string
          is_featured: boolean
          is_published: boolean
          period_ar: string | null
          period_en: string | null
          result_ar: string | null
          result_en: string | null
          role_ar: string | null
          role_en: string | null
          solution_ar: string | null
          solution_en: string | null
          sort_order: number
          tags: string[]
          title_ar: string
          title_en: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          challenge_ar?: string | null
          challenge_en?: string | null
          cover_url?: string | null
          created_at?: string
          gallery?: NonNullable<Json>
          id?: string
          is_featured?: boolean
          is_published?: boolean
          period_ar?: string | null
          period_en?: string | null
          result_ar?: string | null
          result_en?: string | null
          role_ar?: string | null
          role_en?: string | null
          solution_ar?: string | null
          solution_en?: string | null
          sort_order?: number
          tags?: string[]
          title_ar: string
          title_en?: string | null
          updated_at?: string
        }
        Update: {
          challenge_ar?: string | null
          challenge_en?: string | null
          cover_url?: string | null
          created_at?: string
          gallery?: NonNullable<Json>
          id?: string
          is_featured?: boolean
          is_published?: boolean
          period_ar?: string | null
          period_en?: string | null
          result_ar?: string | null
          result_en?: string | null
          role_ar?: string | null
          role_en?: string | null
          solution_ar?: string | null
          solution_en?: string | null
          sort_order?: number
          tags?: string[]
          title_ar?: string
          title_en?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          is_suspended: boolean
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_suspended?: boolean
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_suspended?: boolean
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      trainer_enrollments: {
        Row: {
          blocked: boolean | null
          certificate_issued: boolean | null
          certificate_requested_at: string | null
          course_id: string | null
          created_at: string | null
          id: string | null
          name_ar: string | null
          name_en: string | null
          status: Database["public"]["Enums"]["enrollment_status"] | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          blocked?: boolean | null
          certificate_issued?: boolean | null
          certificate_requested_at?: string | null
          course_id?: string | null
          created_at?: string | null
          id?: string | null
          name_ar?: string | null
          name_en?: string | null
          status?: Database["public"]["Enums"]["enrollment_status"] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          blocked?: boolean | null
          certificate_issued?: boolean | null
          certificate_requested_at?: string | null
          course_id?: string | null
          created_at?: string | null
          id?: string | null
          name_ar?: string | null
          name_en?: string | null
          status?: Database["public"]["Enums"]["enrollment_status"] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      _cancel_slot: {
        Args: {
          _reason: string
          _slot: Omit<
            Database["public"]["Tables"]["consultation_slots"]["Row"],
            Database["public"]["Tables"]["consultation_slots"]["ComputedFields"]
          >
        }
        Returns: undefined
      }
      admin_approve_graduation: {
        Args: { _assignment: string; _note?: string; _user: string }
        Returns: Json
      }
      admin_certificate_finance_unknown: {
        Args: Record<PropertyKey, never>
        Returns: {
          course_id: string
          enrollment_id: string
          user_id: string
        }[]
      }
      admin_revoke_graduation_approval: {
        Args: { _assignment: string; _user: string }
        Returns: Json
      }
      admin_set_item_duration: {
        Args: { _item: string; _seconds: number }
        Returns: undefined
      }
      admin_videos_missing_duration: {
        Args: Record<PropertyKey, never>
        Returns: {
          item_id: string
          media_class: string
          module_id: string
        }[]
      }
      apply_coupon_to_enrollment: {
        Args: { _code: string; _enrollment_id: string }
        Returns: Json
      }
      can_view_page: { Args: { p_key: string }; Returns: boolean }
      cancel_my_booking: {
        Args: { _reason?: string; _slot_id: string }
        Returns: Json
      }
      certificate_finance_state: {
        Args: { _enrollment: string }
        Returns: string
      }
      extra_lock_ok: { Args: { p_key: string }; Returns: boolean }
      generate_booking_slots: {
        Args: { _from: string; _to: string }
        Returns: number
      }
      get_activation_contact: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_course_featured_reviews: {
        Args: Record<PropertyKey, never>
        Returns: {
          comments: string
          content_rating: number
          course_id: string
          created_at: string
          id: string
          rating: number
          trainee_name: string
          trainer_rating: number
          would_recommend: boolean
        }[]
      }
      get_featured_feedback: {
        Args: Record<PropertyKey, never>
        Returns: {
          comments: string
          course_title: string
          created_at: string
          id: string
          rating: number
          trainee_name: string
        }[]
      }
      get_my_tools: { Args: Record<PropertyKey, never>; Returns: string[] }
      get_public_custom_countries: {
        Args: Record<PropertyKey, never>
        Returns: {
          dial: string
          flag: string
          id: string
          name_ar: string
          name_en: string
        }[]
      }
      get_public_site_visibility: {
        Args: Record<PropertyKey, never>
        Returns: {
          is_visible: boolean
          section_key: string
        }[]
      }
      guest_record_failure:
        | {
            Args: { _id: string; _lock_seconds: number; _max: number }
            Returns: undefined
          }
        | { Args: { _lock_seconds: number; _max: number }; Returns: undefined }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_tool_access: { Args: { _tool: string }; Returns: boolean }
      homepage_locked: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_trainer_of_course: { Args: { _course_id: string }; Returns: boolean }
      issue_my_certificate: { Args: { _enrollment: string }; Returns: Json }
      item_media_class: {
        Args: { _kind: string; _url: string }
        Returns: string
      }
      list_page_access: {
        Args: Record<PropertyKey, never>
        Returns: {
          grants: number
          has_password: boolean
          mode: string
          page_key: string
        }[]
      }
      my_certificate_courses: {
        Args: Record<PropertyKey, never>
        Returns: {
          course_id: string
          title: string
          total_hours: number
        }[]
      }
      my_certificate_gate: { Args: { _enrollment: string }; Returns: Json }
      my_eval_ready: { Args: { _course: string }; Returns: boolean }
      my_tool_request_status: { Args: { p_tool: string }; Returns: string }
      notify_admins: {
        Args: { _body: string; _link: string; _title: string }
        Returns: undefined
      }
      notify_course_enrollees: {
        Args: {
          _body: string
          _course_id: string
          _link: string
          _title: string
        }
        Returns: undefined
      }
      page_mode: { Args: { p_key: string }; Returns: string }
      password_reset_cleared: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      request_tool_access: { Args: { p_tool: string }; Returns: string }
      reschedule_my_booking: {
        Args: { _new_slot_id: string; _slot_id: string }
        Returns: Json
      }
      review_tool_request: {
        Args: { p_approve: boolean; p_id: string }
        Returns: string
      }
      save_my_item_progress: {
        Args: {
          _completed: boolean
          _item: string
          _opened: boolean
          _seconds: number[]
        }
        Returns: Json
      }
      set_page_access: {
        Args: { p_key: string; p_mode: string; p_password?: string }
        Returns: undefined
      }
      start_exam: {
        Args: { p_count: number; p_domains?: string[]; p_duration_s: number }
        Returns: Json
      }
      submit_exam: {
        Args: { p_answers: Json; p_attempt: string }
        Returns: Json
      }
      trainer_has_perm: {
        Args: { _course_id: string; _perm: string }
        Returns: boolean
      }
      unlock_page: {
        Args: { p_key: string; p_password: string }
        Returns: boolean
      }
      validate_coupon: {
        Args: { _code: string; _course_id: string }
        Returns: Json
      }
      verify_certificate: { Args: { _enrollment_id: string }; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "trainee" | "trainer"
      coupon_discount_type: "percent" | "fixed"
      enrollment_status: "pending" | "approved" | "rejected"
      payment_status: "pending" | "approved" | "rejected"
      support_ticket_status:
        | "open"
        | "pending_admin"
        | "pending_user"
        | "closed"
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
      app_role: ["admin", "trainee", "trainer"],
      coupon_discount_type: ["percent", "fixed"],
      enrollment_status: ["pending", "approved", "rejected"],
      payment_status: ["pending", "approved", "rejected"],
      support_ticket_status: [
        "open",
        "pending_admin",
        "pending_user",
        "closed",
      ],
    },
  },
} as const
