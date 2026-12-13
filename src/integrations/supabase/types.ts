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
      account_deletion_requests: {
        Row: {
          admin_note: string | null
          created_at: string
          id: string
          reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          created_at?: string
          id?: string
          reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          created_at?: string
          id?: string
          reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      affinity_group_members: {
        Row: {
          group_id: string
          joined_at: string
          person_key: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          joined_at?: string
          person_key: string
        }
        Update: {
          group_id?: string
          joined_at?: string
          person_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "affinity_group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "affinity_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      affinity_groups: {
        Row: {
          category: string
          created_at: string
          description: string
          id: string
          leader_user_id: string | null
          name: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          leader_user_id?: string | null
          name: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          leader_user_id?: string | null
          name?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      attendance_records: {
        Row: {
          attendee_id: string
          created_at: string
          id: string
          notes: string | null
          service_id: string | null
          visit_date: string
        }
        ComputedFields: never
        Insert: {
          attendee_id: string
          created_at?: string
          id?: string
          notes?: string | null
          service_id?: string | null
          visit_date?: string
        }
        Update: {
          attendee_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          service_id?: string | null
          visit_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_records_attendee_id_fkey"
            columns: ["attendee_id"]
            isOneToOne: false
            referencedRelation: "attendees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_records_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      attendee_relationships: {
        Row: {
          created_at: string
          from_attendee_id: string
          id: string
          relationship_type: string
          to_attendee_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_attendee_id: string
          id?: string
          relationship_type: string
          to_attendee_id: string
        }
        Update: {
          created_at?: string
          from_attendee_id?: string
          id?: string
          relationship_type?: string
          to_attendee_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendee_relationships_from_attendee_id_fkey"
            columns: ["from_attendee_id"]
            isOneToOne: false
            referencedRelation: "attendees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendee_relationships_to_attendee_id_fkey"
            columns: ["to_attendee_id"]
            isOneToOne: false
            referencedRelation: "attendees"
            referencedColumns: ["id"]
          },
        ]
      }
      attendees: {
        Row: {
          address: string | null
          created_at: string
          date_of_birth: string | null
          do_not_contact: boolean
          do_not_contact_reason: string | null
          email: string | null
          first_name: string
          first_visit_date: string | null
          how_heard: string | null
          id: string
          is_member: boolean
          last_name: string
          notes: string | null
          phone: string | null
          phone_last10: string | null
          phone_raw: string | null
          prayer_requests: string | null
          sms_opt_in: boolean
          sms_opt_in_at: string | null
          sms_opt_in_source: string | null
          sms_opt_in_text: string | null
          tags: string[] | null
          updated_at: string
          welcome_sms_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          date_of_birth?: string | null
          do_not_contact?: boolean
          do_not_contact_reason?: string | null
          email?: string | null
          first_name: string
          first_visit_date?: string | null
          how_heard?: string | null
          id?: string
          is_member?: boolean
          last_name: string
          notes?: string | null
          phone?: string | null
          phone_last10?: never
          phone_raw?: string | null
          prayer_requests?: string | null
          sms_opt_in?: boolean
          sms_opt_in_at?: string | null
          sms_opt_in_source?: string | null
          sms_opt_in_text?: string | null
          tags?: string[] | null
          updated_at?: string
          welcome_sms_sent_at?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          date_of_birth?: string | null
          do_not_contact?: boolean
          do_not_contact_reason?: string | null
          email?: string | null
          first_name?: string
          first_visit_date?: string | null
          how_heard?: string | null
          id?: string
          is_member?: boolean
          last_name?: string
          notes?: string | null
          phone?: string | null
          phone_last10?: never
          phone_raw?: string | null
          prayer_requests?: string | null
          sms_opt_in?: boolean
          sms_opt_in_at?: string | null
          sms_opt_in_source?: string | null
          sms_opt_in_text?: string | null
          tags?: string[] | null
          updated_at?: string
          welcome_sms_sent_at?: string | null
        }
        Relationships: []
      }
      check_ins: {
        Row: {
          checked_in_at: string
          checked_in_by: string | null
          checked_out_at: string | null
          child_id: string
          id: string
          room_id: string | null
          security_code: string | null
          service_id: string
        }
        ComputedFields: never
        Insert: {
          checked_in_at?: string
          checked_in_by?: string | null
          checked_out_at?: string | null
          child_id: string
          id?: string
          room_id?: string | null
          security_code?: string | null
          service_id: string
        }
        Update: {
          checked_in_at?: string
          checked_in_by?: string | null
          checked_out_at?: string | null
          child_id?: string
          id?: string
          room_id?: string | null
          security_code?: string | null
          service_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "check_ins_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "check_ins_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "check_ins_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      children: {
        Row: {
          allergies: string | null
          created_at: string
          date_of_birth: string | null
          family_id: string
          first_name: string
          grade_group: string | null
          id: string
          last_name: string
          medical_notes: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allergies?: string | null
          created_at?: string
          date_of_birth?: string | null
          family_id: string
          first_name: string
          grade_group?: string | null
          id?: string
          last_name: string
          medical_notes?: string | null
          updated_at?: string
        }
        Update: {
          allergies?: string | null
          created_at?: string
          date_of_birth?: string | null
          family_id?: string
          first_name?: string
          grade_group?: string | null
          id?: string
          last_name?: string
          medical_notes?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "children_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_group_members: {
        Row: {
          created_at: string
          group_id: string
          id: string
          member_id: string
          member_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          member_id: string
          member_type: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          member_id?: string
          member_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "contact_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_groups: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          filter: NonNullable<Json>
          id: string
          kind: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          filter?: NonNullable<Json>
          id?: string
          kind?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          filter?: NonNullable<Json>
          id?: string
          kind?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_log: {
        Row: {
          attachments: Json | null
          body_html: string | null
          created_at: string | null
          error: string | null
          id: string
          related_attendee_id: string | null
          sent_at: string | null
          sent_by: string | null
          status: string | null
          subject: string
          to_email: string
          to_name: string | null
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          body_html?: string | null
          created_at?: string | null
          error?: string | null
          id?: string
          related_attendee_id?: string | null
          sent_at?: string | null
          sent_by?: string | null
          status?: string | null
          subject: string
          to_email: string
          to_name?: string | null
        }
        Update: {
          attachments?: Json | null
          body_html?: string | null
          created_at?: string | null
          error?: string | null
          id?: string
          related_attendee_id?: string | null
          sent_at?: string | null
          sent_by?: string | null
          status?: string | null
          subject?: string
          to_email?: string
          to_name?: string | null
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          body_html: string
          category: string
          created_at: string | null
          id: string
          name: string
          placeholders: string[] | null
          slug: string
          subject: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          body_html: string
          category?: string
          created_at?: string | null
          id?: string
          name: string
          placeholders?: string[] | null
          slug: string
          subject: string
          updated_at?: string | null
        }
        Update: {
          body_html?: string
          category?: string
          created_at?: string | null
          id?: string
          name?: string
          placeholders?: string[] | null
          slug?: string
          subject?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      email_unsubscribes: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token?: string
          unsubscribed_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      event_workflow_steps: {
        Row: {
          active: boolean
          anchor: string
          channel: string
          created_at: string
          email_template_id: string | null
          event_id: string
          id: string
          name: string
          offset_minutes: number
          order_index: number
          requires_approval: boolean
          send_at_local_time: string | null
          sms_template_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          anchor?: string
          channel?: string
          created_at?: string
          email_template_id?: string | null
          event_id: string
          id?: string
          name?: string
          offset_minutes?: number
          order_index?: number
          requires_approval?: boolean
          send_at_local_time?: string | null
          sms_template_id?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          anchor?: string
          channel?: string
          created_at?: string
          email_template_id?: string | null
          event_id?: string
          id?: string
          name?: string
          offset_minutes?: number
          order_index?: number
          requires_approval?: boolean
          send_at_local_time?: string | null
          sms_template_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_workflow_steps_email_template_id_fkey"
            columns: ["email_template_id"]
            isOneToOne: false
            referencedRelation: "email_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_workflow_steps_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_workflow_steps_sms_template_id_fkey"
            columns: ["sms_template_id"]
            isOneToOne: false
            referencedRelation: "sms_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          form_config: NonNullable<Json>
          id: string
          is_template: boolean
          lead_type: string
          location: string | null
          name: string
          slug: string
          start_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          form_config?: NonNullable<Json>
          id?: string
          is_template?: boolean
          lead_type?: string
          location?: string | null
          name: string
          slug: string
          start_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          form_config?: NonNullable<Json>
          id?: string
          is_template?: boolean
          lead_type?: string
          location?: string | null
          name?: string
          slug?: string
          start_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      external_records: {
        Row: {
          attendee_id: string | null
          category: string | null
          created_at: string
          event_date: string | null
          external_id: string
          id: string
          match_reason: string | null
          payload: NonNullable<Json>
          processed_at: string | null
          received_at: string
          source: string
          status: string
          tags: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attendee_id?: string | null
          category?: string | null
          created_at?: string
          event_date?: string | null
          external_id: string
          id?: string
          match_reason?: string | null
          payload?: NonNullable<Json>
          processed_at?: string | null
          received_at?: string
          source: string
          status?: string
          tags?: string[]
          updated_at?: string
        }
        Update: {
          attendee_id?: string | null
          category?: string | null
          created_at?: string
          event_date?: string | null
          external_id?: string
          id?: string
          match_reason?: string | null
          payload?: NonNullable<Json>
          processed_at?: string | null
          received_at?: string
          source?: string
          status?: string
          tags?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      external_source_mappings: {
        Row: {
          event_id: string | null
          source_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          event_id?: string | null
          source_key: string
          updated_at?: string
        }
        Update: {
          event_id?: string | null
          source_key?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "external_source_mappings_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      external_sync_state: {
        Row: {
          last_error: string | null
          last_run_status: string | null
          last_synced_at: string | null
          records_imported: number
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          last_error?: string | null
          last_run_status?: string | null
          last_synced_at?: string | null
          records_imported?: number
          source: string
          updated_at?: string
        }
        Update: {
          last_error?: string | null
          last_run_status?: string | null
          last_synced_at?: string | null
          records_imported?: number
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      families: {
        Row: {
          created_at: string
          family_name: string
          id: string
          parent1_name: string
          parent1_phone: string
          parent2_name: string | null
          parent2_phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          family_name: string
          id?: string
          parent1_name: string
          parent1_phone: string
          parent2_name?: string | null
          parent2_phone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          family_name?: string
          id?: string
          parent1_name?: string
          parent1_phone?: string
          parent2_name?: string | null
          parent2_phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      feedback: {
        Row: {
          admin_response: string | null
          category: string
          created_at: string
          id: string
          message: string
          responded_at: string | null
          responded_by: string | null
          status: string
          subject: string
          team_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_response?: string | null
          category?: string
          created_at?: string
          id?: string
          message: string
          responded_at?: string | null
          responded_by?: string | null
          status?: string
          subject: string
          team_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_response?: string | null
          category?: string
          created_at?: string
          id?: string
          message?: string
          responded_at?: string | null
          responded_by?: string | null
          status?: string
          subject?: string
          team_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      follow_up_activities: {
        Row: {
          activity_type: string
          actor_id: string | null
          content: string | null
          created_at: string
          follow_up_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          actor_id?: string | null
          content?: string | null
          created_at?: string
          follow_up_id: string
          id?: string
        }
        Update: {
          activity_type?: string
          actor_id?: string | null
          content?: string | null
          created_at?: string
          follow_up_id?: string
          id?: string
        }
        Relationships: []
      }
      follow_ups: {
        Row: {
          assigned_to: string | null
          attendee_id: string
          completed_at: string | null
          created_at: string
          due_date: string | null
          id: string
          method: string | null
          notes: string | null
          priority: string | null
          prospect_pipeline_stage: string | null
          status: Database["public"]["Enums"]["followup_status"]
          type: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          attendee_id: string
          completed_at?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          method?: string | null
          notes?: string | null
          priority?: string | null
          prospect_pipeline_stage?: string | null
          status?: Database["public"]["Enums"]["followup_status"]
          type?: string | null
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          attendee_id?: string
          completed_at?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          method?: string | null
          notes?: string | null
          priority?: string | null
          prospect_pipeline_stage?: string | null
          status?: Database["public"]["Enums"]["followup_status"]
          type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "follow_ups_attendee_id_fkey"
            columns: ["attendee_id"]
            isOneToOne: false
            referencedRelation: "attendees"
            referencedColumns: ["id"]
          },
        ]
      }
      funnel_leads: {
        Row: {
          adults_count: number
          attendee_id: string | null
          client_info: NonNullable<Json>
          created_at: string
          custom_answers: NonNullable<Json>
          email: string | null
          event_id: string | null
          first_name: string
          id: string
          kids_ages: string | null
          kids_count: number
          last_name: string
          lead_type: string
          message: string | null
          notes: string | null
          phone: string | null
          phone_last10: string | null
          preferred_team_ids: string[]
          sms_opt_in: boolean
          sms_opt_in_at: string | null
          sms_opt_in_text: string | null
          status: string
          tags: string[]
          updated_at: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          visit_date: string
        }
        ComputedFields: never
        Insert: {
          adults_count?: number
          attendee_id?: string | null
          client_info?: NonNullable<Json>
          created_at?: string
          custom_answers?: NonNullable<Json>
          email?: string | null
          event_id?: string | null
          first_name: string
          id?: string
          kids_ages?: string | null
          kids_count?: number
          last_name?: string
          lead_type?: string
          message?: string | null
          notes?: string | null
          phone?: string | null
          phone_last10?: never
          preferred_team_ids?: string[]
          sms_opt_in?: boolean
          sms_opt_in_at?: string | null
          sms_opt_in_text?: string | null
          status?: string
          tags?: string[]
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          visit_date: string
        }
        Update: {
          adults_count?: number
          attendee_id?: string | null
          client_info?: NonNullable<Json>
          created_at?: string
          custom_answers?: NonNullable<Json>
          email?: string | null
          event_id?: string | null
          first_name?: string
          id?: string
          kids_ages?: string | null
          kids_count?: number
          last_name?: string
          lead_type?: string
          message?: string | null
          notes?: string | null
          phone?: string | null
          phone_last10?: never
          preferred_team_ids?: string[]
          sms_opt_in?: boolean
          sms_opt_in_at?: string | null
          sms_opt_in_text?: string | null
          status?: string
          tags?: string[]
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          visit_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "funnel_leads_attendee_id_fkey"
            columns: ["attendee_id"]
            isOneToOne: false
            referencedRelation: "attendees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funnel_leads_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      funnel_messages: {
        Row: {
          attempts: number
          body: string
          channel: string
          created_at: string
          error: string | null
          event_id: string | null
          id: string
          lead_id: string
          recipient: string
          scheduled_for: string
          sent_at: string | null
          status: string
          step: string
          step_id: string | null
          subject: string | null
          template_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          body: string
          channel: string
          created_at?: string
          error?: string | null
          event_id?: string | null
          id?: string
          lead_id: string
          recipient: string
          scheduled_for: string
          sent_at?: string | null
          status?: string
          step: string
          step_id?: string | null
          subject?: string | null
          template_id?: string | null
        }
        Update: {
          attempts?: number
          body?: string
          channel?: string
          created_at?: string
          error?: string | null
          event_id?: string | null
          id?: string
          lead_id?: string
          recipient?: string
          scheduled_for?: string
          sent_at?: string | null
          status?: string
          step?: string
          step_id?: string | null
          subject?: string | null
          template_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "funnel_messages_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funnel_messages_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "funnel_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funnel_messages_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: false
            referencedRelation: "event_workflow_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      help_feedback: {
        Row: {
          article_slug: string
          comment: string | null
          created_at: string
          helpful: boolean
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          article_slug: string
          comment?: string | null
          created_at?: string
          helpful: boolean
          id?: string
          user_id?: string | null
        }
        Update: {
          article_slug?: string
          comment?: string | null
          created_at?: string
          helpful?: boolean
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      interest_meeting_sessions: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          location: string | null
          notes: string | null
          session_date: string
          start_time: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          location?: string | null
          notes?: string | null
          session_date: string
          start_time?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          location?: string | null
          notes?: string | null
          session_date?: string
          start_time?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      life_group_members: {
        Row: {
          household_id: string
          joined_at: string
          person_key: string
        }
        ComputedFields: never
        Insert: {
          household_id: string
          joined_at?: string
          person_key: string
        }
        Update: {
          household_id?: string
          joined_at?: string
          person_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "life_group_members_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "life_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      life_groups: {
        Row: {
          created_at: string
          id: string
          leader_person_key: string | null
          level: string
          name: string
          parent_id: string | null
          pastor_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          leader_person_key?: string | null
          level: string
          name: string
          parent_id?: string | null
          pastor_user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          leader_person_key?: string | null
          level?: string
          name?: string
          parent_id?: string | null
          pastor_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "life_groups_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "life_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          data: NonNullable<Json>
          id: string
          read_at: string | null
          recipient_id: string
          title: string
          type: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          read_at?: string | null
          recipient_id: string
          title: string
          type: string
          url?: string | null
        }
        Update: {
          body?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          read_at?: string | null
          recipient_id?: string
          title?: string
          type?: string
          url?: string | null
        }
        Relationships: []
      }
      org_positions: {
        Row: {
          created_at: string
          id: string
          parent_id: string | null
          profile_id: string | null
          team_id: string | null
          title: string
          x: number | null
          y: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          parent_id?: string | null
          profile_id?: string | null
          team_id?: string | null
          title: string
          x?: number | null
          y?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          parent_id?: string | null
          profile_id?: string | null
          team_id?: string | null
          title?: string
          x?: number | null
          y?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "org_positions_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "org_positions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "org_positions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "org_positions_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_sequence_runs: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          attempt_count: number
          body: string | null
          channel: string | null
          detail: string | null
          external_record_id: string
          id: string
          recipient: string | null
          scheduled_for: string | null
          sent_at: string | null
          sequence_id: string
          status: string
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          attempt_count?: number
          body?: string | null
          channel?: string | null
          detail?: string | null
          external_record_id: string
          id?: string
          recipient?: string | null
          scheduled_for?: string | null
          sent_at?: string | null
          sequence_id: string
          status?: string
          subject?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          attempt_count?: number
          body?: string | null
          channel?: string | null
          detail?: string | null
          external_record_id?: string
          id?: string
          recipient?: string | null
          scheduled_for?: string | null
          sent_at?: string | null
          sequence_id?: string
          status?: string
          subject?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "outreach_sequence_runs_external_record_id_fkey"
            columns: ["external_record_id"]
            isOneToOne: false
            referencedRelation: "external_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outreach_sequence_runs_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "outreach_sequences"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_sequences: {
        Row: {
          active: boolean
          anchor: string
          audience: string
          body_override: string | null
          channel: string
          created_at: string
          description: string | null
          id: string
          offset_days: number
          requires_approval: boolean
          source: string
          step_order: number
          subject_override: string | null
          template_slug: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          anchor?: string
          audience?: string
          body_override?: string | null
          channel: string
          created_at?: string
          description?: string | null
          id?: string
          offset_days?: number
          requires_approval?: boolean
          source: string
          step_order: number
          subject_override?: string | null
          template_slug?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          anchor?: string
          audience?: string
          body_override?: string | null
          channel?: string
          created_at?: string
          description?: string | null
          id?: string
          offset_days?: number
          requires_approval?: boolean
          source?: string
          step_order?: number
          subject_override?: string | null
          template_slug?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      pending_email_approvals: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          attachments: Json | null
          attempt_count: number
          attendee_id: string | null
          body_html: string
          created_at: string
          error: string | null
          id: string
          notes: string | null
          scheduled_for: string
          sent_at: string | null
          status: string
          subject: string
          template_slug: string | null
          to_email: string
          to_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          attachments?: Json | null
          attempt_count?: number
          attendee_id?: string | null
          body_html: string
          created_at?: string
          error?: string | null
          id?: string
          notes?: string | null
          scheduled_for?: string
          sent_at?: string | null
          status?: string
          subject: string
          template_slug?: string | null
          to_email: string
          to_name?: string | null
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          attachments?: Json | null
          attempt_count?: number
          attendee_id?: string | null
          body_html?: string
          created_at?: string
          error?: string | null
          id?: string
          notes?: string | null
          scheduled_for?: string
          sent_at?: string | null
          status?: string
          subject?: string
          template_slug?: string | null
          to_email?: string
          to_name?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      pending_sms_approvals: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          attempt_count: number
          attendee_id: string | null
          body: string
          consent_note: string | null
          created_at: string
          created_by: string | null
          error: string | null
          id: string
          notes: string | null
          override_consent: boolean
          scheduled_for: string
          sent_at: string | null
          status: string
          template_slug: string | null
          to_name: string | null
          to_phone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          attempt_count?: number
          attendee_id?: string | null
          body: string
          consent_note?: string | null
          created_at?: string
          created_by?: string | null
          error?: string | null
          id?: string
          notes?: string | null
          override_consent?: boolean
          scheduled_for: string
          sent_at?: string | null
          status?: string
          template_slug?: string | null
          to_name?: string | null
          to_phone: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          attempt_count?: number
          attendee_id?: string | null
          body?: string
          consent_note?: string | null
          created_at?: string
          created_by?: string | null
          error?: string | null
          id?: string
          notes?: string | null
          override_consent?: boolean
          scheduled_for?: string
          sent_at?: string | null
          status?: string
          template_slug?: string | null
          to_name?: string | null
          to_phone?: string
          updated_at?: string
        }
        Relationships: []
      }
      phone_normalization_issues: {
        Row: {
          created_at: string
          id: string
          original: string | null
          reason: string | null
          row_id: string
          source_table: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          original?: string | null
          reason?: string | null
          row_id: string
          source_table: string
        }
        Update: {
          created_at?: string
          id?: string
          original?: string | null
          reason?: string | null
          row_id?: string
          source_table?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address: string | null
          attendee_id: string | null
          avatar_url: string | null
          bio: string | null
          created_at: string
          date_of_birth: string | null
          do_not_contact: boolean
          do_not_contact_reason: string | null
          email: string
          full_name: string
          id: string
          is_staff: boolean
          org_sort_order: number
          org_team_id: string | null
          phone: string | null
          phone_last10: string | null
          phone_raw: string | null
          reports_to_user_id: string | null
          sms_opt_in: boolean
          sms_opt_in_at: string | null
          sms_opt_in_source: string | null
          sms_opt_in_text: string | null
          staff_role_id: string | null
          staff_title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          attendee_id?: string | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          date_of_birth?: string | null
          do_not_contact?: boolean
          do_not_contact_reason?: string | null
          email?: string
          full_name?: string
          id?: string
          is_staff?: boolean
          org_sort_order?: number
          org_team_id?: string | null
          phone?: string | null
          phone_last10?: never
          phone_raw?: string | null
          reports_to_user_id?: string | null
          sms_opt_in?: boolean
          sms_opt_in_at?: string | null
          sms_opt_in_source?: string | null
          sms_opt_in_text?: string | null
          staff_role_id?: string | null
          staff_title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          attendee_id?: string | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          date_of_birth?: string | null
          do_not_contact?: boolean
          do_not_contact_reason?: string | null
          email?: string
          full_name?: string
          id?: string
          is_staff?: boolean
          org_sort_order?: number
          org_team_id?: string | null
          phone?: string | null
          phone_last10?: never
          phone_raw?: string | null
          reports_to_user_id?: string | null
          sms_opt_in?: boolean
          sms_opt_in_at?: string | null
          sms_opt_in_source?: string | null
          sms_opt_in_text?: string | null
          staff_role_id?: string | null
          staff_title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_attendee_id_fkey"
            columns: ["attendee_id"]
            isOneToOne: false
            referencedRelation: "attendees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_org_team_id_fkey"
            columns: ["org_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_staff_role_id_fkey"
            columns: ["staff_role_id"]
            isOneToOne: false
            referencedRelation: "staff_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      rooms: {
        Row: {
          capacity: number | null
          created_at: string
          grade_group: string | null
          id: string
          max_age: number | null
          min_age: number | null
          name: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          created_at?: string
          grade_group?: string | null
          id?: string
          max_age?: number | null
          min_age?: number | null
          name: string
        }
        Update: {
          capacity?: number | null
          created_at?: string
          grade_group?: string | null
          id?: string
          max_age?: number | null
          min_age?: number | null
          name?: string
        }
        Relationships: []
      }
      roster_entries: {
        Row: {
          created_at: string
          decline_reason: string | null
          event_id: string | null
          id: string
          notes: string | null
          responded_at: string | null
          response_status: string
          role_description: string | null
          scheduled_date: string
          service_slot_id: string | null
          team_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decline_reason?: string | null
          event_id?: string | null
          id?: string
          notes?: string | null
          responded_at?: string | null
          response_status?: string
          role_description?: string | null
          scheduled_date: string
          service_slot_id?: string | null
          team_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          decline_reason?: string | null
          event_id?: string | null
          id?: string
          notes?: string | null
          responded_at?: string | null
          response_status?: string
          role_description?: string | null
          scheduled_date?: string
          service_slot_id?: string | null
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "roster_entries_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "roster_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roster_entries_service_slot_id_fkey"
            columns: ["service_slot_id"]
            isOneToOne: false
            referencedRelation: "service_instance_slots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roster_entries_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roster_entries_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      roster_event_teams: {
        Row: {
          created_at: string
          event_id: string
          id: string
          team_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          team_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "roster_event_teams_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "roster_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roster_event_teams_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      roster_events: {
        Row: {
          created_at: string
          description: string | null
          event_date: string
          event_time: string | null
          id: string
          name: string
          team_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_date: string
          event_time?: string | null
          id?: string
          name: string
          team_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          event_date?: string
          event_time?: string | null
          id?: string
          name?: string
          team_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "roster_events_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      service_instance_slots: {
        Row: {
          created_at: string
          duration_minutes: number
          id: string
          instance_id: string
          is_song_slot: boolean
          notes: string | null
          order_index: number
          role_type_id: string | null
          song_items: NonNullable<Json>
          songs: string[]
          team_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_minutes?: number
          id?: string
          instance_id: string
          is_song_slot?: boolean
          notes?: string | null
          order_index?: number
          role_type_id?: string | null
          song_items?: NonNullable<Json>
          songs?: string[]
          team_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          duration_minutes?: number
          id?: string
          instance_id?: string
          is_song_slot?: boolean
          notes?: string | null
          order_index?: number
          role_type_id?: string | null
          song_items?: NonNullable<Json>
          songs?: string[]
          team_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_instance_slots_instance_id_fkey"
            columns: ["instance_id"]
            isOneToOne: false
            referencedRelation: "service_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_instance_slots_role_type_id_fkey"
            columns: ["role_type_id"]
            isOneToOne: false
            referencedRelation: "team_role_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_instance_slots_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      service_instances: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          published_at: string | null
          roster_event_id: string | null
          service_date: string
          start_time: string | null
          status: string
          template_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          published_at?: string | null
          roster_event_id?: string | null
          service_date: string
          start_time?: string | null
          status?: string
          template_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          published_at?: string | null
          roster_event_id?: string | null
          service_date?: string
          start_time?: string | null
          status?: string
          template_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_instances_roster_event_id_fkey"
            columns: ["roster_event_id"]
            isOneToOne: false
            referencedRelation: "roster_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_instances_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "service_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      service_reminder_deliveries: {
        Row: {
          error: string | null
          id: string
          recipient_id: string
          sent_at: string | null
          service_date: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          error?: string | null
          id?: string
          recipient_id: string
          sent_at?: string | null
          service_date: string
          status?: string
          updated_at?: string
        }
        Update: {
          error?: string | null
          id?: string
          recipient_id?: string
          sent_at?: string | null
          service_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      service_slot_assignments: {
        Row: {
          assignee_type: string
          attendee_id: string | null
          created_at: string
          created_by: string | null
          guest_name: string | null
          id: string
          profile_id: string | null
          role_label: string | null
          roster_entry_id: string | null
          slot_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignee_type: string
          attendee_id?: string | null
          created_at?: string
          created_by?: string | null
          guest_name?: string | null
          id?: string
          profile_id?: string | null
          role_label?: string | null
          roster_entry_id?: string | null
          slot_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          assignee_type?: string
          attendee_id?: string | null
          created_at?: string
          created_by?: string | null
          guest_name?: string | null
          id?: string
          profile_id?: string | null
          role_label?: string | null
          roster_entry_id?: string | null
          slot_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_slot_assignments_attendee_id_fkey"
            columns: ["attendee_id"]
            isOneToOne: false
            referencedRelation: "attendees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_slot_assignments_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_slot_assignments_roster_entry_id_fkey"
            columns: ["roster_entry_id"]
            isOneToOne: false
            referencedRelation: "roster_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_slot_assignments_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "service_instance_slots"
            referencedColumns: ["id"]
          },
        ]
      }
      service_template_slots: {
        Row: {
          created_at: string
          default_profile_ids: string[]
          default_role_type_id: string | null
          default_team_id: string | null
          duration_minutes: number
          id: string
          is_song_slot: boolean
          notes: string | null
          order_index: number
          song_items: NonNullable<Json>
          songs: string[]
          template_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_profile_ids?: string[]
          default_role_type_id?: string | null
          default_team_id?: string | null
          duration_minutes?: number
          id?: string
          is_song_slot?: boolean
          notes?: string | null
          order_index?: number
          song_items?: NonNullable<Json>
          songs?: string[]
          template_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          default_profile_ids?: string[]
          default_role_type_id?: string | null
          default_team_id?: string | null
          duration_minutes?: number
          id?: string
          is_song_slot?: boolean
          notes?: string | null
          order_index?: number
          song_items?: NonNullable<Json>
          songs?: string[]
          template_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_template_slots_default_role_type_id_fkey"
            columns: ["default_role_type_id"]
            isOneToOne: false
            referencedRelation: "team_role_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_template_slots_default_team_id_fkey"
            columns: ["default_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_template_slots_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "service_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      service_templates: {
        Row: {
          created_at: string
          created_by: string | null
          default_duration_minutes: number | null
          default_start_time: string | null
          description: string | null
          id: string
          is_active: boolean
          is_default: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          default_duration_minutes?: number | null
          default_start_time?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          default_duration_minutes?: number | null
          default_start_time?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          service_date: string
          service_time: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          service_date?: string
          service_time?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          service_date?: string
          service_time?: string | null
        }
        Relationships: []
      }
      sms_inbound: {
        Row: {
          body: string
          created_at: string
          from_name: string | null
          from_phone: string
          id: string
          media_urls: string[] | null
          num_media: number | null
          provider_message_id: string | null
          received_at: string
          related_attendee_id: string | null
          status: string
          to_phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          from_name?: string | null
          from_phone: string
          id?: string
          media_urls?: string[] | null
          num_media?: number | null
          provider_message_id?: string | null
          received_at?: string
          related_attendee_id?: string | null
          status?: string
          to_phone?: string | null
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          from_name?: string | null
          from_phone?: string
          id?: string
          media_urls?: string[] | null
          num_media?: number | null
          provider_message_id?: string | null
          received_at?: string
          related_attendee_id?: string | null
          status?: string
          to_phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      sms_log: {
        Row: {
          body: string
          created_at: string
          error: string | null
          id: string
          provider_message_id: string | null
          related_attendee_id: string | null
          sent_at: string
          sent_by: string | null
          status: string
          to_name: string | null
          to_phone: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          error?: string | null
          id?: string
          provider_message_id?: string | null
          related_attendee_id?: string | null
          sent_at?: string
          sent_by?: string | null
          status?: string
          to_name?: string | null
          to_phone: string
        }
        Update: {
          body?: string
          created_at?: string
          error?: string | null
          id?: string
          provider_message_id?: string | null
          related_attendee_id?: string | null
          sent_at?: string
          sent_by?: string | null
          status?: string
          to_name?: string | null
          to_phone?: string
        }
        Relationships: []
      }
      sms_opt_outs: {
        Row: {
          created_at: string
          id: string
          opted_out_at: string
          phone_e164: string | null
          phone_last10: string
          reason: string | null
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          opted_out_at?: string
          phone_e164?: string | null
          phone_last10: string
          reason?: string | null
          source?: string
        }
        Update: {
          created_at?: string
          id?: string
          opted_out_at?: string
          phone_e164?: string | null
          phone_last10?: string
          reason?: string | null
          source?: string
        }
        Relationships: []
      }
      sms_templates: {
        Row: {
          body: string
          category: string
          created_at: string
          id: string
          name: string
          placeholders: string[] | null
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          category?: string
          created_at?: string
          id?: string
          name: string
          placeholders?: string[] | null
          slug: string
          updated_at?: string
        }
        Update: {
          body?: string
          category?: string
          created_at?: string
          id?: string
          name?: string
          placeholders?: string[] | null
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      social_media_photos: {
        Row: {
          caption: string | null
          created_at: string
          drive_file_id: string
          folder_date: string | null
          id: string
          mime_type: string | null
          name: string
          uploaded_by: string | null
          web_view_link: string | null
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          drive_file_id: string
          folder_date?: string | null
          id?: string
          mime_type?: string | null
          name: string
          uploaded_by?: string | null
          web_view_link?: string | null
        }
        Update: {
          caption?: string | null
          created_at?: string
          drive_file_id?: string
          folder_date?: string | null
          id?: string
          mime_type?: string | null
          name?: string
          uploaded_by?: string | null
          web_view_link?: string | null
        }
        Relationships: []
      }
      staff_roles: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      team_members: {
        Row: {
          created_at: string
          custom_role: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          team_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          custom_role?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          team_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          custom_role?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_members_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      team_role_types: {
        Row: {
          created_at: string
          id: string
          name: string
          team_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          team_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_role_types_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          slug: string
          team_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          slug: string
          team_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          slug?: string
          team_type?: string
          updated_at?: string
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
      volunteer_blocked_dates: {
        Row: {
          blocked_date: string
          created_at: string
          end_date: string | null
          id: string
          reason: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          blocked_date: string
          created_at?: string
          end_date?: string | null
          id?: string
          reason?: string | null
          user_id: string
        }
        Update: {
          blocked_date?: string
          created_at?: string
          end_date?: string | null
          id?: string
          reason?: string | null
          user_id?: string
        }
        Relationships: []
      }
      volunteer_onboarding: {
        Row: {
          assigned_to: string | null
          attendee_id: string
          completed_at: string | null
          created_at: string
          id: string
          notes: string | null
          preferred_team_ids: string[]
          source: string
          stage: Database["public"]["Enums"]["volunteer_onboarding_stage"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          attendee_id: string
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          preferred_team_ids?: string[]
          source?: string
          stage?: Database["public"]["Enums"]["volunteer_onboarding_stage"]
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          attendee_id?: string
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          preferred_team_ids?: string[]
          source?: string
          stage?: Database["public"]["Enums"]["volunteer_onboarding_stage"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "volunteer_onboarding_attendee_id_fkey"
            columns: ["attendee_id"]
            isOneToOne: false
            referencedRelation: "attendees"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_attendance: {
        Row: {
          attendee_id: string | null
          checked_in_by: string | null
          created_at: string
          id: string
          is_self_reported: boolean
          notes: string | null
          service_date: string
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          attendee_id?: string | null
          checked_in_by?: string | null
          created_at?: string
          id?: string
          is_self_reported?: boolean
          notes?: string | null
          service_date?: string
          status?: string
          user_id?: string | null
        }
        Update: {
          attendee_id?: string | null
          checked_in_by?: string | null
          created_at?: string
          id?: string
          is_self_reported?: boolean
          notes?: string | null
          service_date?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "weekly_attendance_attendee_id_fkey"
            columns: ["attendee_id"]
            isOneToOne: false
            referencedRelation: "attendees"
            referencedColumns: ["id"]
          },
        ]
      }
      welcome_device_tokens: {
        Row: {
          attendee_id: string | null
          created_at: string
          expires_at: string
          id: string
          token_hash: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          attendee_id?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          token_hash: string
          user_id?: string | null
        }
        Update: {
          attendee_id?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          token_hash?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "welcome_device_tokens_attendee_id_fkey"
            columns: ["attendee_id"]
            isOneToOne: false
            referencedRelation: "attendees"
            referencedColumns: ["id"]
          },
        ]
      }
      young_adult_attendance: {
        Row: {
          child_id: string
          created_at: string
          id: string
          marked_by: string | null
          service_date: string
        }
        ComputedFields: never
        Insert: {
          child_id: string
          created_at?: string
          id?: string
          marked_by?: string | null
          service_date?: string
        }
        Update: {
          child_id?: string
          created_at?: string
          id?: string
          marked_by?: string | null
          service_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "young_adult_attendance_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      member_engagement: {
        Row: {
          attendance_90d: number | null
          attendee_id: string | null
          days_since_last_attendance: number | null
          email: string | null
          engagement_band: string | null
          engagement_id: string | null
          full_name: string | null
          last_attendance_date: string | null
          roster_participations_90d: number | null
          source: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      assign_service_person: {
        Args: {
          _guest_name?: string
          _kind: string
          _person_id?: string
          _role?: string
          _slot_id: string
        }
        Returns: undefined
      }
      auto_close_stale_check_ins: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      call_outreach_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      can_manage_affinity_group: { Args: { _id: string }; Returns: boolean }
      can_manage_life_group: { Args: { _id: string }; Returns: boolean }
      can_view_affinity_group: { Args: { _id: string }; Returns: boolean }
      can_view_life_group: { Args: { _id: string }; Returns: boolean }
      can_view_service: { Args: { _id: string }; Returns: boolean }
      children_room_for_dob: {
        Args: { _dob: string; _on: string }
        Returns: string
      }
      create_life_group_with_children: {
        Args: {
          _child_ids: string[]
          _level: string
          _name: string
          _parent_id: string
        }
        Returns: {
          created_at: string
          id: string
          leader_person_key: string | null
          level: string
          name: string
          parent_id: string | null
          pastor_user_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "life_groups"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_service_draft: {
        Args: {
          _copy_notes?: boolean
          _copy_people?: boolean
          _copy_songs?: boolean
          _date: string
          _event_id?: string
          _replace_id?: string
          _source_id?: string
          _template_id?: string
          _time?: string
          _title?: string
        }
        Returns: {
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          published_at: string | null
          roster_event_id: string | null
          service_date: string
          start_time: string | null
          status: string
          template_id: string | null
          title: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "service_instances"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      current_group_person_key: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      ensure_todays_service: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          service_date: string
          service_time: string | null
        }
        SetofOptions: {
          from: "*"
          to: "services"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      group_access_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          can_appoint: boolean
          can_manage: boolean
          id: string
          kind: string
          leader_name: string
        }[]
      }
      group_directory_search: {
        Args: {
          _group_id?: string
          _kind?: string
          _offset?: number
          _search?: string
          _unassigned?: boolean
        }
        Returns: {
          display_name: string
          household_id: string
          person_key: string
          user_id: string
        }[]
      }
      group_member_names: {
        Args: { _group_id: string; _kind?: string }
        Returns: {
          display_name: string
          person_key: string
        }[]
      }
      group_member_names_page: {
        Args: { _group_id: string; _kind?: string; _offset?: number }
        Returns: {
          display_name: string
          person_key: string
        }[]
      }
      group_person_is_self: { Args: { _key: string }; Returns: boolean }
      group_person_key: { Args: { _key: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_any_team_lead: { Args: { _user_id: string }; Returns: boolean }
      is_first_impressions_member: {
        Args: { _user_id: string }
        Returns: boolean
      }
      is_kids_ministry_member: { Args: { _user_id: string }; Returns: boolean }
      is_phone_opted_out: { Args: { _phone: string }; Returns: boolean }
      is_social_media_member: { Args: { _user_id: string }; Returns: boolean }
      is_team_lead: {
        Args: { _team_id: string; _user_id: string }
        Returns: boolean
      }
      is_team_member: {
        Args: { _team_id: string; _user_id: string }
        Returns: boolean
      }
      is_young_adults_member: { Args: { _user_id: string }; Returns: boolean }
      list_staff_role_names: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          name: string
        }[]
      }
      manage_welcome_devices: {
        Args: { _attendee_id?: string; _revoke?: boolean; _user_id?: string }
        Returns: number
      }
      ministry_group_for_dob: {
        Args: { _dob: string; _on?: string }
        Returns: string
      }
      notify_member_campus_pastors: {
        Args: { _attendee_id: string }
        Returns: undefined
      }
      organogram_chart: {
        Args: Record<PropertyKey, never>
        Returns: {
          full_name: string
          id: string
          parent_id: string
          team_id: string
          title: string
          x: number
          y: number
        }[]
      }
      promote_funnel_lead: { Args: { _lead_id: string }; Returns: string }
      public_org_chart: {
        Args: Record<PropertyKey, never>
        Returns: {
          full_name: string
          org_team_id: string
          reports_to_user_id: string
          staff_role_id: string
          staff_title: string
          user_id: string
        }[]
      }
      purge_old_check_ins: { Args: { _days?: number }; Returns: number }
      purge_outreach_runs: {
        Args: { _older_than_days?: number; _status?: string }
        Returns: number
      }
      record_welcome_attendance: {
        Args: { _attendee_id?: string; _user_id?: string }
        Returns: Json
      }
      refresh_children_ministry_groups: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      remove_service_assignment: { Args: { _id: string }; Returns: undefined }
      resolve_contact_group: {
        Args: { _group_id: string }
        Returns: {
          do_not_contact: boolean
          email: string
          first_name: string
          last_name: string
          phone: string
          sms_opt_in: boolean
          source: string
          source_id: string
          tags: string[]
        }[]
      }
      resolve_lead_recipients: {
        Args: { _require_sms?: boolean; _tags_any?: string[] }
        Returns: {
          email: string
          first_name: string
          last_name: string
          phone: string
          sms_opt_in: boolean
          source_id: string
          tags: string[]
        }[]
      }
      save_org_position: {
        Args: {
          _above_id?: string
          _id: string
          _parent_id: string
          _profile_id: string
          _team_id: string
          _title: string
        }
        Returns: string
      }
      save_service_automation: { Args: { _settings: Json }; Returns: undefined }
      sync_service_roster_entry: { Args: { _id: string }; Returns: undefined }
      update_service_slot_song_items: {
        Args: { _items: Json; _slot_id: string }
        Returns: {
          created_at: string
          duration_minutes: number
          id: string
          instance_id: string
          is_song_slot: boolean
          notes: string | null
          order_index: number
          role_type_id: string | null
          song_items: NonNullable<Json>
          songs: string[]
          team_id: string | null
          title: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "service_instance_slots"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_service_slot_songs: {
        Args: { _slot_id: string; _songs: string[] }
        Returns: {
          created_at: string
          duration_minutes: number
          id: string
          instance_id: string
          is_song_slot: boolean
          notes: string | null
          order_index: number
          role_type_id: string | null
          song_items: NonNullable<Json>
          songs: string[]
          team_id: string | null
          title: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "service_instance_slots"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      app_role: "admin" | "team_lead" | "member" | "staff"
      followup_status:
        | "pending"
        | "contacted"
        | "connected"
        | "no_response"
        | "closed"
      volunteer_onboarding_stage: "interested" | "training" | "volunteer"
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
      app_role: ["admin", "team_lead", "member", "staff"],
      followup_status: [
        "pending",
        "contacted",
        "connected",
        "no_response",
        "closed",
      ],
      volunteer_onboarding_stage: ["interested", "training", "volunteer"],
    },
  },
} as const
