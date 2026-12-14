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
      access_control: {
        Row: {
          area_id: string | null
          arl: string
          arl_document_url: string | null
          bloque: string | null
          companion_user_id: string | null
          company_name: string
          created_at: string
          created_by: string | null
          document_id: string
          entry_datetime: string
          estimated_exit_time: string | null
          exit_datetime: string | null
          has_activity: boolean | null
          id: string
          photo_url: string | null
          requester_user_id: string | null
          review_notes: string | null
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          subarea_id: string | null
          visitor_name: string
          zone_requirement: string
        }
        ComputedFields: never
        Insert: {
          area_id?: string | null
          arl?: string
          arl_document_url?: string | null
          bloque?: string | null
          companion_user_id?: string | null
          company_name: string
          created_at?: string
          created_by?: string | null
          document_id: string
          entry_datetime?: string
          estimated_exit_time?: string | null
          exit_datetime?: string | null
          has_activity?: boolean | null
          id?: string
          photo_url?: string | null
          requester_user_id?: string | null
          review_notes?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          subarea_id?: string | null
          visitor_name: string
          zone_requirement?: string
        }
        Update: {
          area_id?: string | null
          arl?: string
          arl_document_url?: string | null
          bloque?: string | null
          companion_user_id?: string | null
          company_name?: string
          created_at?: string
          created_by?: string | null
          document_id?: string
          entry_datetime?: string
          estimated_exit_time?: string | null
          exit_datetime?: string | null
          has_activity?: boolean | null
          id?: string
          photo_url?: string | null
          requester_user_id?: string | null
          review_notes?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          subarea_id?: string | null
          visitor_name?: string
          zone_requirement?: string
        }
        Relationships: [
          {
            foreignKeyName: "access_control_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_control_companion_user_id_fkey"
            columns: ["companion_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_control_companion_user_id_fkey"
            columns: ["companion_user_id"]
            isOneToOne: false
            referencedRelation: "profiles_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_control_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_control_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_control_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_control_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_control_subarea_id_fkey"
            columns: ["subarea_id"]
            isOneToOne: false
            referencedRelation: "subareas"
            referencedColumns: ["id"]
          },
        ]
      }
      access_status_history: {
        Row: {
          access_id: string
          changed_at: string
          changed_by: string | null
          changed_by_name: string | null
          id: string
          new_status: string
          previous_status: string | null
        }
        ComputedFields: never
        Insert: {
          access_id: string
          changed_at?: string
          changed_by?: string | null
          changed_by_name?: string | null
          id?: string
          new_status: string
          previous_status?: string | null
        }
        Update: {
          access_id?: string
          changed_at?: string
          changed_by?: string | null
          changed_by_name?: string | null
          id?: string
          new_status?: string
          previous_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "access_status_history_access_id_fkey"
            columns: ["access_id"]
            isOneToOne: false
            referencedRelation: "access_control"
            referencedColumns: ["id"]
          },
        ]
      }
      activity_log: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity: string
          entity_id: string | null
          id: string
          table_name: string | null
          user_id: string | null
          user_name: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity: string
          entity_id?: string | null
          id?: string
          table_name?: string | null
          user_id?: string | null
          user_name?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity?: string
          entity_id?: string | null
          id?: string
          table_name?: string | null
          user_id?: string | null
          user_name?: string | null
        }
        Relationships: []
      }
      areas: {
        Row: {
          created_at: string
          description: string | null
          id: string
          leader_user_id: string | null
          name: string
          status: Database["public"]["Enums"]["entity_status"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          leader_user_id?: string | null
          name: string
          status?: Database["public"]["Enums"]["entity_status"]
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          leader_user_id?: string | null
          name?: string
          status?: Database["public"]["Enums"]["entity_status"]
        }
        Relationships: [
          {
            foreignKeyName: "areas_leader_user_id_fkey"
            columns: ["leader_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "areas_leader_user_id_fkey"
            columns: ["leader_user_id"]
            isOneToOne: false
            referencedRelation: "profiles_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_candidate_competencies: {
        Row: {
          candidate_id: string
          competency_id: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          candidate_id: string
          competency_id: string
          created_at?: string
          id?: string
        }
        Update: {
          candidate_id?: string
          competency_id?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_candidate_competencies_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "assessment_candidates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_candidate_competencies_competency_id_fkey"
            columns: ["competency_id"]
            isOneToOne: false
            referencedRelation: "assessment_competencies"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_candidates: {
        Row: {
          anos_experiencia: number | null
          application_date: string
          area_id: string | null
          created_at: string
          created_by: string | null
          direccion: string | null
          document_id: string | null
          email: string | null
          evaluator_user_id: string | null
          fecha_nacimiento: string | null
          full_name: string
          id: string
          nivel_ingles: string | null
          notes: string | null
          phone: string | null
          position: string | null
          profession: string | null
          salario_aspiracion: number | null
          status: string
          subarea_id: string | null
          university: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anos_experiencia?: number | null
          application_date?: string
          area_id?: string | null
          created_at?: string
          created_by?: string | null
          direccion?: string | null
          document_id?: string | null
          email?: string | null
          evaluator_user_id?: string | null
          fecha_nacimiento?: string | null
          full_name: string
          id?: string
          nivel_ingles?: string | null
          notes?: string | null
          phone?: string | null
          position?: string | null
          profession?: string | null
          salario_aspiracion?: number | null
          status?: string
          subarea_id?: string | null
          university?: string | null
          updated_at?: string
        }
        Update: {
          anos_experiencia?: number | null
          application_date?: string
          area_id?: string | null
          created_at?: string
          created_by?: string | null
          direccion?: string | null
          document_id?: string | null
          email?: string | null
          evaluator_user_id?: string | null
          fecha_nacimiento?: string | null
          full_name?: string
          id?: string
          nivel_ingles?: string | null
          notes?: string | null
          phone?: string | null
          position?: string | null
          profession?: string | null
          salario_aspiracion?: number | null
          status?: string
          subarea_id?: string | null
          university?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_candidates_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_candidates_subarea_id_fkey"
            columns: ["subarea_id"]
            isOneToOne: false
            referencedRelation: "subareas"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_competencies: {
        Row: {
          behavior: string | null
          color: string | null
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          name: string
          position_name: string | null
          sort_order: number
          subtitle: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          behavior?: string | null
          color?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name: string
          position_name?: string | null
          sort_order?: number
          subtitle?: string | null
          updated_at?: string
        }
        Update: {
          behavior?: string | null
          color?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name?: string
          position_name?: string | null
          sort_order?: number
          subtitle?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      assessment_competency_scores: {
        Row: {
          competency_id: string
          created_at: string
          evaluation_id: string
          evaluator_user_id: string | null
          id: string
          observation: string | null
          observation_at: string | null
          observation_by: string | null
          score: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          competency_id: string
          created_at?: string
          evaluation_id: string
          evaluator_user_id?: string | null
          id?: string
          observation?: string | null
          observation_at?: string | null
          observation_by?: string | null
          score?: number | null
          updated_at?: string
        }
        Update: {
          competency_id?: string
          created_at?: string
          evaluation_id?: string
          evaluator_user_id?: string | null
          id?: string
          observation?: string | null
          observation_at?: string | null
          observation_by?: string | null
          score?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_competency_scores_competency_id_fkey"
            columns: ["competency_id"]
            isOneToOne: false
            referencedRelation: "assessment_competencies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_competency_scores_evaluation_id_fkey"
            columns: ["evaluation_id"]
            isOneToOne: false
            referencedRelation: "assessment_evaluations"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_evaluations: {
        Row: {
          area_id: string | null
          candidate_id: string | null
          candidate_name: string
          completed_at: string | null
          created_at: string
          created_by: string | null
          evaluation_date: string
          evaluator_user_id: string | null
          fastpool_marked_at: string | null
          id: string
          is_fastpool: boolean
          is_selected: boolean
          notes: string | null
          position: string | null
          profession: string | null
          score_creatividad: number | null
          score_pensamiento_analitico: number | null
          score_trabajo_equipo: number | null
          selected_marked_at: string | null
          subarea_id: string | null
          updated_at: string
          weighted_score: number | null
        }
        ComputedFields: never
        Insert: {
          area_id?: string | null
          candidate_id?: string | null
          candidate_name: string
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          evaluation_date?: string
          evaluator_user_id?: string | null
          fastpool_marked_at?: string | null
          id?: string
          is_fastpool?: boolean
          is_selected?: boolean
          notes?: string | null
          position?: string | null
          profession?: string | null
          score_creatividad?: number | null
          score_pensamiento_analitico?: number | null
          score_trabajo_equipo?: number | null
          selected_marked_at?: string | null
          subarea_id?: string | null
          updated_at?: string
          weighted_score?: number | null
        }
        Update: {
          area_id?: string | null
          candidate_id?: string | null
          candidate_name?: string
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          evaluation_date?: string
          evaluator_user_id?: string | null
          fastpool_marked_at?: string | null
          id?: string
          is_fastpool?: boolean
          is_selected?: boolean
          notes?: string | null
          position?: string | null
          profession?: string | null
          score_creatividad?: number | null
          score_pensamiento_analitico?: number | null
          score_trabajo_equipo?: number | null
          selected_marked_at?: string | null
          subarea_id?: string | null
          updated_at?: string
          weighted_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "assessment_evaluations_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_evaluations_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "assessment_candidates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_evaluations_subarea_id_fkey"
            columns: ["subarea_id"]
            isOneToOne: false
            referencedRelation: "subareas"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_movements: {
        Row: {
          area_id: string | null
          asset_serial: string
          asset_type: string
          collaborator_user_id: string | null
          created_at: string
          created_by: string | null
          entry_datetime: string | null
          exit_datetime: string | null
          id: string
          movement_type: string
          photo_url: string | null
          reason: string
          status: string
          subarea_id: string | null
        }
        ComputedFields: never
        Insert: {
          area_id?: string | null
          asset_serial?: string
          asset_type: string
          collaborator_user_id?: string | null
          created_at?: string
          created_by?: string | null
          entry_datetime?: string | null
          exit_datetime?: string | null
          id?: string
          movement_type: string
          photo_url?: string | null
          reason?: string
          status?: string
          subarea_id?: string | null
        }
        Update: {
          area_id?: string | null
          asset_serial?: string
          asset_type?: string
          collaborator_user_id?: string | null
          created_at?: string
          created_by?: string | null
          entry_datetime?: string | null
          exit_datetime?: string | null
          id?: string
          movement_type?: string
          photo_url?: string | null
          reason?: string
          status?: string
          subarea_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asset_movements_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_movements_collaborator_user_id_fkey"
            columns: ["collaborator_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_movements_collaborator_user_id_fkey"
            columns: ["collaborator_user_id"]
            isOneToOne: false
            referencedRelation: "profiles_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_movements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_movements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_movements_subarea_id_fkey"
            columns: ["subarea_id"]
            isOneToOne: false
            referencedRelation: "subareas"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_comments: {
        Row: {
          comment: string
          created_at: string
          finding_id: string
          id: string
          role_label: string
          user_id: string
          user_name: string | null
        }
        ComputedFields: never
        Insert: {
          comment: string
          created_at?: string
          finding_id: string
          id?: string
          role_label?: string
          user_id: string
          user_name?: string | null
        }
        Update: {
          comment?: string
          created_at?: string
          finding_id?: string
          id?: string
          role_label?: string
          user_id?: string
          user_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_comments_finding_id_fkey"
            columns: ["finding_id"]
            isOneToOne: false
            referencedRelation: "audit_findings"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_findings: {
        Row: {
          action_description: string | null
          audit_plan_id: string
          created_at: string
          description: string
          due_date: string | null
          finding_type: Database["public"]["Enums"]["finding_status"]
          id: string
          responsible_user_id: string | null
          severity: Database["public"]["Enums"]["finding_severity"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_description?: string | null
          audit_plan_id: string
          created_at?: string
          description: string
          due_date?: string | null
          finding_type?: Database["public"]["Enums"]["finding_status"]
          id?: string
          responsible_user_id?: string | null
          severity?: Database["public"]["Enums"]["finding_severity"]
          updated_at?: string
        }
        Update: {
          action_description?: string | null
          audit_plan_id?: string
          created_at?: string
          description?: string
          due_date?: string | null
          finding_type?: Database["public"]["Enums"]["finding_status"]
          id?: string
          responsible_user_id?: string | null
          severity?: Database["public"]["Enums"]["finding_severity"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_findings_audit_plan_id_fkey"
            columns: ["audit_plan_id"]
            isOneToOne: false
            referencedRelation: "audit_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_plans: {
        Row: {
          area_id: string
          audit_type: string
          auditor_user_id: string
          created_at: string
          description: string | null
          id: string
          planned_date: string
          responsible_user_id: string
          status: Database["public"]["Enums"]["audit_plan_status"]
          subarea_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area_id: string
          audit_type?: string
          auditor_user_id: string
          created_at?: string
          description?: string | null
          id?: string
          planned_date?: string
          responsible_user_id: string
          status?: Database["public"]["Enums"]["audit_plan_status"]
          subarea_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          area_id?: string
          audit_type?: string
          auditor_user_id?: string
          created_at?: string
          description?: string | null
          id?: string
          planned_date?: string
          responsible_user_id?: string
          status?: Database["public"]["Enums"]["audit_plan_status"]
          subarea_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_plans_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_plans_subarea_id_fkey"
            columns: ["subarea_id"]
            isOneToOne: false
            referencedRelation: "subareas"
            referencedColumns: ["id"]
          },
        ]
      }
      bpm_action_plan: {
        Row: {
          action_evidence_url: string | null
          action_plan: string | null
          assigned_to: string | null
          audited_personnel: string | null
          closure_status: string | null
          company: string | null
          condition_type: string | null
          created_at: string
          created_by: string | null
          estimated_close_date: string | null
          finding_date: string | null
          finding_description: string | null
          finding_evidence_url: string | null
          id: string
          real_close_date: string | null
          reported_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_evidence_url?: string | null
          action_plan?: string | null
          assigned_to?: string | null
          audited_personnel?: string | null
          closure_status?: string | null
          company?: string | null
          condition_type?: string | null
          created_at?: string
          created_by?: string | null
          estimated_close_date?: string | null
          finding_date?: string | null
          finding_description?: string | null
          finding_evidence_url?: string | null
          id?: string
          real_close_date?: string | null
          reported_by?: string | null
          updated_at?: string
        }
        Update: {
          action_evidence_url?: string | null
          action_plan?: string | null
          assigned_to?: string | null
          audited_personnel?: string | null
          closure_status?: string | null
          company?: string | null
          condition_type?: string | null
          created_at?: string
          created_by?: string | null
          estimated_close_date?: string | null
          finding_date?: string | null
          finding_description?: string | null
          finding_evidence_url?: string | null
          id?: string
          real_close_date?: string | null
          reported_by?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      bpm_inspections: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          month: number
          notes: string | null
          percentage: number | null
          updated_at: string
          year: number
          zone: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          month: number
          notes?: string | null
          percentage?: number | null
          updated_at?: string
          year: number
          zone: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          month?: number
          notes?: string | null
          percentage?: number | null
          updated_at?: string
          year?: number
          zone?: string
        }
        Relationships: []
      }
      comfort_assignments: {
        Row: {
          assigned_user_id: string | null
          assignment_date: string
          completed_at: string | null
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          room_id: string
          status: string
          task_type: string
        }
        ComputedFields: never
        Insert: {
          assigned_user_id?: string | null
          assignment_date?: string
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          room_id: string
          status?: string
          task_type: string
        }
        Update: {
          assigned_user_id?: string | null
          assignment_date?: string
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          room_id?: string
          status?: string
          task_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "comfort_assignments_assigned_user_id_fkey"
            columns: ["assigned_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comfort_assignments_assigned_user_id_fkey"
            columns: ["assigned_user_id"]
            isOneToOne: false
            referencedRelation: "profiles_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comfort_assignments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comfort_assignments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comfort_assignments_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "comfort_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      comfort_rooms: {
        Row: {
          created_at: string
          floor: number
          id: string
          room_number: string
          status: string
          tower: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          floor: number
          id?: string
          room_number: string
          status?: string
          tower: string
        }
        Update: {
          created_at?: string
          floor?: number
          id?: string
          room_number?: string
          status?: string
          tower?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      evaluation_criteria: {
        Row: {
          created_at: string
          criterion_name: string
          id: string
          is_comment: boolean
          position_name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          criterion_name: string
          id?: string
          is_comment?: boolean
          position_name: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          criterion_name?: string
          id?: string
          is_comment?: boolean
          position_name?: string
          sort_order?: number
        }
        Relationships: []
      }
      evaluation_scores: {
        Row: {
          comment: string | null
          created_at: string
          criterion_id: string
          evaluation_id: string
          id: string
          score: number | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          criterion_id: string
          evaluation_id: string
          id?: string
          score?: number | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          criterion_id?: string
          evaluation_id?: string
          id?: string
          score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "evaluation_scores_criterion_id_fkey"
            columns: ["criterion_id"]
            isOneToOne: false
            referencedRelation: "evaluation_criteria"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluation_scores_evaluation_id_fkey"
            columns: ["evaluation_id"]
            isOneToOne: false
            referencedRelation: "evaluations"
            referencedColumns: ["id"]
          },
        ]
      }
      evaluations: {
        Row: {
          collaborator_user_id: string
          created_at: string
          description: string | null
          evaluation_date: string
          evaluator_user_id: string
          id: string
          notes: string | null
          period: string | null
          score: number | null
          title: string
          type: Database["public"]["Enums"]["evaluation_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          collaborator_user_id: string
          created_at?: string
          description?: string | null
          evaluation_date?: string
          evaluator_user_id: string
          id?: string
          notes?: string | null
          period?: string | null
          score?: number | null
          title: string
          type: Database["public"]["Enums"]["evaluation_type"]
          updated_at?: string
        }
        Update: {
          collaborator_user_id?: string
          created_at?: string
          description?: string | null
          evaluation_date?: string
          evaluator_user_id?: string
          id?: string
          notes?: string | null
          period?: string | null
          score?: number | null
          title?: string
          type?: Database["public"]["Enums"]["evaluation_type"]
          updated_at?: string
        }
        Relationships: []
      }
      evidences: {
        Row: {
          created_at: string
          entity_id: string
          entity_type: string
          file_name: string
          file_path: string
          file_size: number | null
          file_type: string | null
          id: string
          period: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          uploaded_by: string
          uploaded_by_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id: string
          entity_type: string
          file_name: string
          file_path: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          period?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          uploaded_by: string
          uploaded_by_name?: string | null
        }
        Update: {
          created_at?: string
          entity_id?: string
          entity_type?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          period?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          uploaded_by?: string
          uploaded_by_name?: string | null
        }
        Relationships: []
      }
      hotel_zones: {
        Row: {
          bloque: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bloque?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          bloque?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      it_asset_inventory: {
        Row: {
          asset_name: string
          collaborator_name: string
          created_at: string
          created_by: string | null
          id: string
          osh_code: string | null
          position_name: string | null
          serial_number: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asset_name: string
          collaborator_name: string
          created_at?: string
          created_by?: string | null
          id?: string
          osh_code?: string | null
          position_name?: string | null
          serial_number?: string | null
          updated_at?: string
        }
        Update: {
          asset_name?: string
          collaborator_name?: string
          created_at?: string
          created_by?: string | null
          id?: string
          osh_code?: string | null
          position_name?: string | null
          serial_number?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      kpi_measurement_history: {
        Row: {
          action: string
          changed_at: string
          changed_by: string | null
          changed_by_name: string | null
          field: string
          id: string
          kpi_id: string
          measurement_id: string | null
          new_value: number | null
          old_value: number | null
          period_date: string
        }
        ComputedFields: never
        Insert: {
          action: string
          changed_at?: string
          changed_by?: string | null
          changed_by_name?: string | null
          field: string
          id?: string
          kpi_id: string
          measurement_id?: string | null
          new_value?: number | null
          old_value?: number | null
          period_date: string
        }
        Update: {
          action?: string
          changed_at?: string
          changed_by?: string | null
          changed_by_name?: string | null
          field?: string
          id?: string
          kpi_id?: string
          measurement_id?: string | null
          new_value?: number | null
          old_value?: number | null
          period_date?: string
        }
        Relationships: []
      }
      kpi_measurements: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          kpi_id: string
          notes: string | null
          period_date: string
          target: number | null
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          kpi_id: string
          notes?: string | null
          period_date: string
          target?: number | null
          value?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          kpi_id?: string
          notes?: string | null
          period_date?: string
          target?: number | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "kpi_measurements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kpi_measurements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kpi_measurements_kpi_id_fkey"
            columns: ["kpi_id"]
            isOneToOne: false
            referencedRelation: "kpis"
            referencedColumns: ["id"]
          },
        ]
      }
      kpi_month_locks: {
        Row: {
          id: string
          is_locked: boolean
          month: number
          updated_at: string
          updated_by: string | null
          year: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_locked?: boolean
          month: number
          updated_at?: string
          updated_by?: string | null
          year: number
        }
        Update: {
          id?: string
          is_locked?: boolean
          month?: number
          updated_at?: string
          updated_by?: string | null
          year?: number
        }
        Relationships: []
      }
      kpi_total_overrides: {
        Row: {
          actual: number | null
          id: string
          kpi_id: string
          target: number | null
          updated_at: string
          updated_by: string | null
          year: number
        }
        ComputedFields: never
        Insert: {
          actual?: number | null
          id?: string
          kpi_id: string
          target?: number | null
          updated_at?: string
          updated_by?: string | null
          year: number
        }
        Update: {
          actual?: number | null
          id?: string
          kpi_id?: string
          target?: number | null
          updated_at?: string
          updated_by?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "kpi_total_overrides_kpi_id_fkey"
            columns: ["kpi_id"]
            isOneToOne: false
            referencedRelation: "kpis"
            referencedColumns: ["id"]
          },
        ]
      }
      kpis: {
        Row: {
          baseline: number
          calc_method: string
          created_at: string
          current_value: number
          definition: string | null
          frequency: Database["public"]["Enums"]["kpi_frequency"]
          id: string
          inverse_thresholds: boolean
          name: string
          objective_id: string
          review_actual: number | null
          review_target: number | null
          target: number
          threshold_green: number
          threshold_red: number
          threshold_yellow: number
          total_target_method: string
          unit: string | null
          weight_percent: number
        }
        ComputedFields: never
        Insert: {
          baseline?: number
          calc_method?: string
          created_at?: string
          current_value?: number
          definition?: string | null
          frequency?: Database["public"]["Enums"]["kpi_frequency"]
          id?: string
          inverse_thresholds?: boolean
          name: string
          objective_id: string
          review_actual?: number | null
          review_target?: number | null
          target?: number
          threshold_green?: number
          threshold_red?: number
          threshold_yellow?: number
          total_target_method?: string
          unit?: string | null
          weight_percent?: number
        }
        Update: {
          baseline?: number
          calc_method?: string
          created_at?: string
          current_value?: number
          definition?: string | null
          frequency?: Database["public"]["Enums"]["kpi_frequency"]
          id?: string
          inverse_thresholds?: boolean
          name?: string
          objective_id?: string
          review_actual?: number | null
          review_target?: number | null
          target?: number
          threshold_green?: number
          threshold_red?: number
          threshold_yellow?: number
          total_target_method?: string
          unit?: string | null
          weight_percent?: number
        }
        Relationships: [
          {
            foreignKeyName: "kpis_objective_id_fkey"
            columns: ["objective_id"]
            isOneToOne: false
            referencedRelation: "objectives"
            referencedColumns: ["id"]
          },
        ]
      }
      leader_pass_activities: {
        Row: {
          created_at: string
          description: string | null
          frequency: string
          id: string
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          frequency: string
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          frequency?: string
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      leader_pass_records: {
        Row: {
          activity_id: string
          completed: boolean
          completed_at: string | null
          compliance_is_percent: boolean
          compliance_value: number | null
          created_at: string
          id: string
          notes: string | null
          period: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_id: string
          completed?: boolean
          completed_at?: string | null
          compliance_is_percent?: boolean
          compliance_value?: number | null
          created_at?: string
          id?: string
          notes?: string | null
          period: string
          updated_at?: string
          user_id: string
        }
        Update: {
          activity_id?: string
          completed?: boolean
          completed_at?: string | null
          compliance_is_percent?: boolean
          compliance_value?: number | null
          created_at?: string
          id?: string
          notes?: string | null
          period?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leader_pass_records_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "leader_pass_activities"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          area_id: string
          created_at: string
          id: string
          subarea_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          area_id: string
          created_at?: string
          id?: string
          subarea_id?: string | null
          user_id: string
        }
        Update: {
          area_id?: string
          created_at?: string
          id?: string
          subarea_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_subarea_id_fkey"
            columns: ["subarea_id"]
            isOneToOne: false
            referencedRelation: "subareas"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_permissions: {
        Row: {
          created_at: string
          id: string
          is_visible: boolean
          menu_key: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_visible?: boolean
          menu_key: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_visible?: boolean
          menu_key?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
        }
        Relationships: []
      }
      mision_cerosh_reports: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          area_id: string
          completed: boolean
          count: number
          created_at: string
          created_by: string | null
          evidence_status: string
          evidence_url: string | null
          id: string
          notes: string | null
          rejection_reason: string | null
          report_date: string
          report_type: Database["public"]["Enums"]["mision_cerosh_report_type"]
          subarea_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          area_id: string
          completed?: boolean
          count?: number
          created_at?: string
          created_by?: string | null
          evidence_status?: string
          evidence_url?: string | null
          id?: string
          notes?: string | null
          rejection_reason?: string | null
          report_date?: string
          report_type: Database["public"]["Enums"]["mision_cerosh_report_type"]
          subarea_id?: string | null
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          area_id?: string
          completed?: boolean
          count?: number
          created_at?: string
          created_by?: string | null
          evidence_status?: string
          evidence_url?: string | null
          id?: string
          notes?: string | null
          rejection_reason?: string | null
          report_date?: string
          report_type?: Database["public"]["Enums"]["mision_cerosh_report_type"]
          subarea_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mision_cerosh_reports_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mision_cerosh_reports_subarea_id_fkey"
            columns: ["subarea_id"]
            isOneToOne: false
            referencedRelation: "subareas"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_comments: {
        Row: {
          avatar: string | null
          comment: string
          created_at: string
          id: string
          post_id: string
          user_id: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          avatar?: string | null
          comment: string
          created_at?: string
          id?: string
          post_id: string
          user_id: string
          user_name?: string
        }
        Update: {
          avatar?: string | null
          comment?: string
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
          user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "newsletter_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "newsletter_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_posts: {
        Row: {
          content: string
          created_at: string
          created_by: string | null
          id: string
          image_url: string | null
          target_user_id: string | null
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          image_url?: string | null
          target_user_id?: string | null
          title: string
          type: string
        }
        Update: {
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          image_url?: string | null
          target_user_id?: string | null
          title?: string
          type?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          created_by: string | null
          id: string
          is_read: boolean
          link: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_read?: boolean
          link?: string | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_read?: boolean
          link?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      objective_monthly_notes: {
        Row: {
          created_at: string
          id: string
          note: string
          objective_id: string
          period: string
          updated_at: string
          updated_by: string | null
          updated_by_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          note?: string
          objective_id: string
          period: string
          updated_at?: string
          updated_by?: string | null
          updated_by_name?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          note?: string
          objective_id?: string
          period?: string
          updated_at?: string
          updated_by?: string | null
          updated_by_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "objective_monthly_notes_objective_id_fkey"
            columns: ["objective_id"]
            isOneToOne: false
            referencedRelation: "objectives"
            referencedColumns: ["id"]
          },
        ]
      }
      objective_owner_exclusions: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      objectives: {
        Row: {
          created_at: string
          description: string | null
          end_date: string | null
          id: string
          owner_user_id: string | null
          period: string | null
          priority: Database["public"]["Enums"]["priority_level"]
          progress_percent: number
          scope_id: string
          scope_type: string
          short_title: string | null
          start_date: string | null
          status: Database["public"]["Enums"]["objective_status"]
          title: string
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          owner_user_id?: string | null
          period?: string | null
          priority?: Database["public"]["Enums"]["priority_level"]
          progress_percent?: number
          scope_id: string
          scope_type: string
          short_title?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["objective_status"]
          title: string
          year?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          owner_user_id?: string | null
          period?: string | null
          priority?: Database["public"]["Enums"]["priority_level"]
          progress_percent?: number
          scope_id?: string
          scope_type?: string
          short_title?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["objective_status"]
          title?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "objectives_owner_user_id_fkey"
            columns: ["owner_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "objectives_owner_user_id_fkey"
            columns: ["owner_user_id"]
            isOneToOne: false
            referencedRelation: "profiles_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      positions: {
        Row: {
          area_id: string | null
          created_at: string
          id: string
          name: string
          status: string
          subarea_id: string | null
        }
        ComputedFields: never
        Insert: {
          area_id?: string | null
          created_at?: string
          id?: string
          name: string
          status?: string
          subarea_id?: string | null
        }
        Update: {
          area_id?: string | null
          created_at?: string
          id?: string
          name?: string
          status?: string
          subarea_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "positions_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "positions_subarea_id_fkey"
            columns: ["subarea_id"]
            isOneToOne: false
            referencedRelation: "subareas"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          arl: string | null
          avatar: string | null
          birthday: string | null
          calidad_global_access: boolean
          correo_personal: string | null
          created_at: string
          direccion: string | null
          email: string
          entidad_salud: string | null
          estado_civil: string | null
          fecha_ingreso: string | null
          fondo_cesantias: string | null
          fondo_pensiones: string | null
          id: string
          identificacion: string | null
          is_active: boolean
          jefe_inmediato: string | null
          lugar_nacimiento: string | null
          mision_cerosh_admin: boolean
          municipio: string | null
          name: string
          nivel_educativo: string | null
          phone: string | null
          position: string | null
          rh: string | null
          sexo: string | null
          talla_camisa: string | null
          talla_pantalon: string | null
          talla_zapatos: string | null
          tipo_contrato: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arl?: string | null
          avatar?: string | null
          birthday?: string | null
          calidad_global_access?: boolean
          correo_personal?: string | null
          created_at?: string
          direccion?: string | null
          email: string
          entidad_salud?: string | null
          estado_civil?: string | null
          fecha_ingreso?: string | null
          fondo_cesantias?: string | null
          fondo_pensiones?: string | null
          id: string
          identificacion?: string | null
          is_active?: boolean
          jefe_inmediato?: string | null
          lugar_nacimiento?: string | null
          mision_cerosh_admin?: boolean
          municipio?: string | null
          name: string
          nivel_educativo?: string | null
          phone?: string | null
          position?: string | null
          rh?: string | null
          sexo?: string | null
          talla_camisa?: string | null
          talla_pantalon?: string | null
          talla_zapatos?: string | null
          tipo_contrato?: string | null
          updated_at?: string
        }
        Update: {
          arl?: string | null
          avatar?: string | null
          birthday?: string | null
          calidad_global_access?: boolean
          correo_personal?: string | null
          created_at?: string
          direccion?: string | null
          email?: string
          entidad_salud?: string | null
          estado_civil?: string | null
          fecha_ingreso?: string | null
          fondo_cesantias?: string | null
          fondo_pensiones?: string | null
          id?: string
          identificacion?: string | null
          is_active?: boolean
          jefe_inmediato?: string | null
          lugar_nacimiento?: string | null
          mision_cerosh_admin?: boolean
          municipio?: string | null
          name?: string
          nivel_educativo?: string | null
          phone?: string | null
          position?: string | null
          rh?: string | null
          sexo?: string | null
          talla_camisa?: string | null
          talla_pantalon?: string | null
          talla_zapatos?: string | null
          tipo_contrato?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      provider_assets: {
        Row: {
          asset_type: string
          brand: string | null
          company_name: string
          created_at: string
          created_by: string | null
          document_id: string | null
          entry_datetime: string
          exit_datetime: string | null
          id: string
          notes: string | null
          provider_name: string
          quantity: number
          serial_number: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asset_type: string
          brand?: string | null
          company_name: string
          created_at?: string
          created_by?: string | null
          document_id?: string | null
          entry_datetime?: string
          exit_datetime?: string | null
          id?: string
          notes?: string | null
          provider_name: string
          quantity?: number
          serial_number?: string | null
          updated_at?: string
        }
        Update: {
          asset_type?: string
          brand?: string | null
          company_name?: string
          created_at?: string
          created_by?: string | null
          document_id?: string | null
          entry_datetime?: string
          exit_datetime?: string | null
          id?: string
          notes?: string | null
          provider_name?: string
          quantity?: number
          serial_number?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      recognition_posts: {
        Row: {
          category: string
          created_at: string
          id: string
          message: string
          nominated_by: string | null
          nominee_user_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: string
          message?: string
          nominated_by?: string | null
          nominee_user_id?: string | null
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          message?: string
          nominated_by?: string | null
          nominee_user_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recognition_posts_nominated_by_fkey"
            columns: ["nominated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recognition_posts_nominated_by_fkey"
            columns: ["nominated_by"]
            isOneToOne: false
            referencedRelation: "profiles_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recognition_posts_nominee_user_id_fkey"
            columns: ["nominee_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recognition_posts_nominee_user_id_fkey"
            columns: ["nominee_user_id"]
            isOneToOne: false
            referencedRelation: "profiles_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      recruitment_candidates: {
        Row: {
          application_date: string
          code: string
          created_at: string
          created_by: string | null
          hire_date: string | null
          id: string
          name: string
          stage: string | null
          status: string
          talent_candidate_id: string | null
          updated_at: string
          vacancy_id: string
        }
        ComputedFields: never
        Insert: {
          application_date?: string
          code?: string
          created_at?: string
          created_by?: string | null
          hire_date?: string | null
          id?: string
          name: string
          stage?: string | null
          status?: string
          talent_candidate_id?: string | null
          updated_at?: string
          vacancy_id: string
        }
        Update: {
          application_date?: string
          code?: string
          created_at?: string
          created_by?: string | null
          hire_date?: string | null
          id?: string
          name?: string
          stage?: string | null
          status?: string
          talent_candidate_id?: string | null
          updated_at?: string
          vacancy_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recruitment_candidates_talent_candidate_id_fkey"
            columns: ["talent_candidate_id"]
            isOneToOne: true
            referencedRelation: "talent_candidates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recruitment_candidates_vacancy_id_fkey"
            columns: ["vacancy_id"]
            isOneToOne: false
            referencedRelation: "recruitment_vacancies"
            referencedColumns: ["id"]
          },
        ]
      }
      recruitment_vacancies: {
        Row: {
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          area_id: string | null
          city: string | null
          closing_date: string | null
          code: string
          created_at: string
          created_by: string | null
          id: string
          opening_date: string
          position: string
          positions_required: number
          rejection_reason: string | null
          requesting_leader_id: string | null
          status: string
          subarea_id: string | null
          updated_at: string
          vacancy_type: string
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          area_id?: string | null
          city?: string | null
          closing_date?: string | null
          code?: string
          created_at?: string
          created_by?: string | null
          id?: string
          opening_date?: string
          position: string
          positions_required?: number
          rejection_reason?: string | null
          requesting_leader_id?: string | null
          status?: string
          subarea_id?: string | null
          updated_at?: string
          vacancy_type?: string
        }
        Update: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          area_id?: string | null
          city?: string | null
          closing_date?: string | null
          code?: string
          created_at?: string
          created_by?: string | null
          id?: string
          opening_date?: string
          position?: string
          positions_required?: number
          rejection_reason?: string | null
          requesting_leader_id?: string | null
          status?: string
          subarea_id?: string | null
          updated_at?: string
          vacancy_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "recruitment_vacancies_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recruitment_vacancies_subarea_id_fkey"
            columns: ["subarea_id"]
            isOneToOne: false
            referencedRelation: "subareas"
            referencedColumns: ["id"]
          },
        ]
      }
      recurring_providers: {
        Row: {
          arl: string | null
          arl_document_url: string | null
          company_name: string
          contact_name: string | null
          created_at: string
          created_by: string | null
          document_id: string
          full_name: string
          id: string
          nit: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arl?: string | null
          arl_document_url?: string | null
          company_name: string
          contact_name?: string | null
          created_at?: string
          created_by?: string | null
          document_id: string
          full_name: string
          id?: string
          nit?: string | null
          updated_at?: string
        }
        Update: {
          arl?: string | null
          arl_document_url?: string | null
          company_name?: string
          contact_name?: string | null
          created_at?: string
          created_by?: string | null
          document_id?: string
          full_name?: string
          id?: string
          nit?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      safe_moment_observations: {
        Row: {
          action_required: string | null
          activity_observed: string | null
          ambassador_at: string | null
          area_id: string | null
          associated_risk: string | null
          behavior_category: string | null
          category: string
          closed_at: string | null
          contributing_factors: string[]
          created_at: string
          created_by: string | null
          description: string
          evidence_urls: string[]
          followup_due_date: string | null
          followup_notes: string | null
          followup_required: boolean
          followup_responsible_user_id: string | null
          hazard: string | null
          hotel_area: string | null
          id: string
          immediate_actions: string | null
          intervention_comments: string | null
          intervention_options: string[]
          is_ambassador: boolean
          location: string | null
          observation_date: string
          observation_time: string | null
          observation_type: string | null
          observed_document: string | null
          observed_name: string | null
          observed_position: string | null
          observed_user_id: string | null
          observer_name: string | null
          observer_user_id: string | null
          process: string | null
          risk_level: string
          signature_observed: string | null
          signature_observer: string | null
          status: string
          subarea_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_required?: string | null
          activity_observed?: string | null
          ambassador_at?: string | null
          area_id?: string | null
          associated_risk?: string | null
          behavior_category?: string | null
          category?: string
          closed_at?: string | null
          contributing_factors?: string[]
          created_at?: string
          created_by?: string | null
          description?: string
          evidence_urls?: string[]
          followup_due_date?: string | null
          followup_notes?: string | null
          followup_required?: boolean
          followup_responsible_user_id?: string | null
          hazard?: string | null
          hotel_area?: string | null
          id?: string
          immediate_actions?: string | null
          intervention_comments?: string | null
          intervention_options?: string[]
          is_ambassador?: boolean
          location?: string | null
          observation_date?: string
          observation_time?: string | null
          observation_type?: string | null
          observed_document?: string | null
          observed_name?: string | null
          observed_position?: string | null
          observed_user_id?: string | null
          observer_name?: string | null
          observer_user_id?: string | null
          process?: string | null
          risk_level?: string
          signature_observed?: string | null
          signature_observer?: string | null
          status?: string
          subarea_id?: string | null
          updated_at?: string
        }
        Update: {
          action_required?: string | null
          activity_observed?: string | null
          ambassador_at?: string | null
          area_id?: string | null
          associated_risk?: string | null
          behavior_category?: string | null
          category?: string
          closed_at?: string | null
          contributing_factors?: string[]
          created_at?: string
          created_by?: string | null
          description?: string
          evidence_urls?: string[]
          followup_due_date?: string | null
          followup_notes?: string | null
          followup_required?: boolean
          followup_responsible_user_id?: string | null
          hazard?: string | null
          hotel_area?: string | null
          id?: string
          immediate_actions?: string | null
          intervention_comments?: string | null
          intervention_options?: string[]
          is_ambassador?: boolean
          location?: string | null
          observation_date?: string
          observation_time?: string | null
          observation_type?: string | null
          observed_document?: string | null
          observed_name?: string | null
          observed_position?: string | null
          observed_user_id?: string | null
          observer_name?: string | null
          observer_user_id?: string | null
          process?: string | null
          risk_level?: string
          signature_observed?: string | null
          signature_observer?: string | null
          status?: string
          subarea_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "safe_moment_observations_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "safe_moment_observations_subarea_id_fkey"
            columns: ["subarea_id"]
            isOneToOne: false
            referencedRelation: "subareas"
            referencedColumns: ["id"]
          },
        ]
      }
      sampling_grid_rows: {
        Row: {
          area_name: string
          created_at: string
          created_by: string | null
          id: string
          indicator_name: string
          sort_order: number
          updated_at: string
          zone_name: string
        }
        ComputedFields: never
        Insert: {
          area_name: string
          created_at?: string
          created_by?: string | null
          id?: string
          indicator_name: string
          sort_order?: number
          updated_at?: string
          zone_name: string
        }
        Update: {
          area_name?: string
          created_at?: string
          created_by?: string | null
          id?: string
          indicator_name?: string
          sort_order?: number
          updated_at?: string
          zone_name?: string
        }
        Relationships: []
      }
      sampling_records: {
        Row: {
          area_name: string
          created_at: string
          created_by: string | null
          id: string
          indicator_name: string
          notes: string | null
          numeric_value: number | null
          period: string
          sampling_type: string
          status: string
          unit: string | null
          updated_at: string
          zone_name: string
        }
        ComputedFields: never
        Insert: {
          area_name: string
          created_at?: string
          created_by?: string | null
          id?: string
          indicator_name: string
          notes?: string | null
          numeric_value?: number | null
          period: string
          sampling_type?: string
          status?: string
          unit?: string | null
          updated_at?: string
          zone_name: string
        }
        Update: {
          area_name?: string
          created_at?: string
          created_by?: string | null
          id?: string
          indicator_name?: string
          notes?: string | null
          numeric_value?: number | null
          period?: string
          sampling_type?: string
          status?: string
          unit?: string | null
          updated_at?: string
          zone_name?: string
        }
        Relationships: []
      }
      subareas: {
        Row: {
          area_id: string
          created_at: string
          description: string | null
          id: string
          leader_user_id: string | null
          name: string
          status: Database["public"]["Enums"]["entity_status"]
        }
        ComputedFields: never
        Insert: {
          area_id: string
          created_at?: string
          description?: string | null
          id?: string
          leader_user_id?: string | null
          name: string
          status?: Database["public"]["Enums"]["entity_status"]
        }
        Update: {
          area_id?: string
          created_at?: string
          description?: string | null
          id?: string
          leader_user_id?: string | null
          name?: string
          status?: Database["public"]["Enums"]["entity_status"]
        }
        Relationships: [
          {
            foreignKeyName: "subareas_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subareas_leader_user_id_fkey"
            columns: ["leader_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subareas_leader_user_id_fkey"
            columns: ["leader_user_id"]
            isOneToOne: false
            referencedRelation: "profiles_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      system_parameters: {
        Row: {
          key: string
          label: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          label: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          label?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      talent_candidates: {
        Row: {
          anos_experiencia: number | null
          created_at: string
          created_by: string | null
          direccion: string | null
          document_id: string | null
          email: string | null
          fecha_nacimiento: string | null
          full_name: string
          id: string
          nivel_ingles: string | null
          notes: string | null
          phone: string | null
          profession: string | null
          recruitment_vacancy_id: string | null
          salario_aspiracion: number | null
          university: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anos_experiencia?: number | null
          created_at?: string
          created_by?: string | null
          direccion?: string | null
          document_id?: string | null
          email?: string | null
          fecha_nacimiento?: string | null
          full_name: string
          id?: string
          nivel_ingles?: string | null
          notes?: string | null
          phone?: string | null
          profession?: string | null
          recruitment_vacancy_id?: string | null
          salario_aspiracion?: number | null
          university?: string | null
          updated_at?: string
        }
        Update: {
          anos_experiencia?: number | null
          created_at?: string
          created_by?: string | null
          direccion?: string | null
          document_id?: string | null
          email?: string | null
          fecha_nacimiento?: string | null
          full_name?: string
          id?: string
          nivel_ingles?: string | null
          notes?: string | null
          phone?: string | null
          profession?: string | null
          recruitment_vacancy_id?: string | null
          salario_aspiracion?: number | null
          university?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "talent_candidates_recruitment_vacancy_id_fkey"
            columns: ["recruitment_vacancy_id"]
            isOneToOne: false
            referencedRelation: "recruitment_vacancies"
            referencedColumns: ["id"]
          },
        ]
      }
      user_menu_overrides: {
        Row: {
          created_at: string
          id: string
          is_visible: boolean
          menu_key: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_visible?: boolean
          menu_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_visible?: boolean
          menu_key?: string
          updated_at?: string
          user_id?: string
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
    }
    Views: {
      profiles_directory: {
        Row: {
          avatar: string | null
          calidad_global_access: boolean | null
          created_at: string | null
          email: string | null
          id: string | null
          is_active: boolean | null
          jefe_inmediato: string | null
          name: string | null
          phone: string | null
          position: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar?: string | null
          calidad_global_access?: boolean | null
          created_at?: string | null
          email?: string | null
          id?: string | null
          is_active?: boolean | null
          jefe_inmediato?: string | null
          name?: string | null
          phone?: string | null
          position?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar?: string | null
          calidad_global_access?: boolean | null
          created_at?: string | null
          email?: string | null
          id?: string | null
          is_active?: boolean | null
          jefe_inmediato?: string | null
          name?: string | null
          phone?: string | null
          position?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      get_user_area_id: { Args: { _user_id: string }; Returns: string }
      get_user_subarea_id: { Args: { _user_id: string }; Returns: string }
      has_calidad_global: { Args: { _user_id: string }; Returns: boolean }
      has_mision_cerosh_admin: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_assessment_evaluator: {
        Args: { _evaluation_id: string; _user_id: string }
        Returns: boolean
      }
      is_assessment_manager: {
        Args: { _evaluation_id: string; _user_id: string }
        Returns: boolean
      }
      is_direccion_general_objective: {
        Args: { _scope_id: string; _scope_type: string }
        Returns: boolean
      }
      is_hr: { Args: { _user_id: string }; Returns: boolean }
      is_seguridad_fisica: { Args: { _user_id: string }; Returns: boolean }
      is_vacancy_approver: { Args: { _user_id: string }; Returns: boolean }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      sync_leader_pass_accidentes: {
        Args: { _period: string }
        Returns: undefined
      }
      sync_leader_pass_orden_limpieza_area: {
        Args: { _area_id: string; _creator: string; _period: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "admin_area"
        | "lider_subarea"
        | "gestor_area"
        | "colaborador"
        | "solo_lectura"
      audit_plan_status:
        | "pendiente"
        | "en_proceso"
        | "cumple"
        | "no_cumple"
        | "pendiente_cierre"
      entity_status: "activo" | "inactivo"
      evaluation_type: "feedback" | "desempeno" | "performance" | "one_to_one"
      finding_severity: "critico" | "leve" | "bajo"
      finding_status: "abierta" | "cerrada"
      kpi_frequency: "semanal" | "mensual" | "trimestral"
      mision_cerosh_report_type:
        | "orden_aseo"
        | "accion_preventiva"
        | "accidente_trabajo"
      objective_status:
        | "borrador"
        | "activo"
        | "en_riesgo"
        | "cerrado"
        | "cumplido"
        | "no_cumplido"
      priority_level: "alta" | "media" | "baja"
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
      app_role: [
        "super_admin",
        "admin_area",
        "lider_subarea",
        "gestor_area",
        "colaborador",
        "solo_lectura",
      ],
      audit_plan_status: [
        "pendiente",
        "en_proceso",
        "cumple",
        "no_cumple",
        "pendiente_cierre",
      ],
      entity_status: ["activo", "inactivo"],
      evaluation_type: ["feedback", "desempeno", "performance", "one_to_one"],
      finding_severity: ["critico", "leve", "bajo"],
      finding_status: ["abierta", "cerrada"],
      kpi_frequency: ["semanal", "mensual", "trimestral"],
      mision_cerosh_report_type: [
        "orden_aseo",
        "accion_preventiva",
        "accidente_trabajo",
      ],
      objective_status: [
        "borrador",
        "activo",
        "en_riesgo",
        "cerrado",
        "cumplido",
        "no_cumplido",
      ],
      priority_level: ["alta", "media", "baja"],
    },
  },
} as const
