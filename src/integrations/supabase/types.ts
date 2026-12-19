export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: { PostgrestVersion: "17.2" };
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          username: string | null;
          email: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          username?: string | null;
          email?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string | null;
          username?: string | null;
          email?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      orbit_projects: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string;
          category: string;
          color: string;
          progress: number;
          status: string;
          orbit_radius: number;
          orbit_speed: number;
          planet_size: number;
          has_ring: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string;
          category?: string;
          color?: string;
          progress?: number;
          status?: string;
          orbit_radius?: number;
          orbit_speed?: number;
          planet_size?: number;
          has_ring?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          description?: string;
          category?: string;
          color?: string;
          progress?: number;
          status?: string;
          orbit_radius?: number;
          orbit_speed?: number;
          planet_size?: number;
          has_ring?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      orbit_missions: {
        Row: {
          id: string;
          user_id: string;
          project_id: string | null;
          title: string;
          description: string;
          priority: string;
          due_date: string;
          completed: boolean;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id?: string | null;
          title: string;
          description?: string;
          priority?: string;
          due_date?: string;
          completed?: boolean;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          project_id?: string | null;
          title?: string;
          description?: string;
          priority?: string;
          due_date?: string;
          completed?: boolean;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "orbit_missions_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "orbit_projects";
            referencedColumns: ["id"];
          },
        ];
      };
      orbit_ideas: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string;
          category: string;
          tags: string[];
          color: string;
          pos_x: number;
          pos_y: number;
          linked_idea_ids: string[];
          converted_project_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string;
          category?: string;
          tags?: string[];
          color?: string;
          pos_x?: number;
          pos_y?: number;
          linked_idea_ids?: string[];
          converted_project_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string;
          category?: string;
          tags?: string[];
          color?: string;
          pos_x?: number;
          pos_y?: number;
          linked_idea_ids?: string[];
          converted_project_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "orbit_ideas_converted_project_id_fkey";
            columns: ["converted_project_id"];
            isOneToOne: false;
            referencedRelation: "orbit_projects";
            referencedColumns: ["id"];
          },
        ];
      };
      orbit_focus_sessions: {
        Row: {
          id: string;
          user_id: string;
          project_id: string | null;
          mode: string;
          duration_minutes: number;
          completed: boolean;
          label: string;
          completed_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id?: string | null;
          mode?: string;
          duration_minutes: number;
          completed?: boolean;
          label?: string;
          completed_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          project_id?: string | null;
          mode?: string;
          duration_minutes?: number;
          completed?: boolean;
          label?: string;
          completed_at?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "orbit_focus_sessions_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "orbit_projects";
            referencedColumns: ["id"];
          },
        ];
      };
      orbit_user_settings: {
        Row: {
          id: string;
          user_id: string;
          username: string;
          accent_color: string;
          theme: string;
          animations_enabled: boolean;
          notifications_enabled: boolean;
          sound_enabled: boolean;
          focus_duration: number;
          short_break_duration: number;
          long_break_duration: number;
          sidebar_collapsed: boolean;
          has_sample_data: boolean;
          migrated_from_local: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          username?: string;
          accent_color?: string;
          theme?: string;
          animations_enabled?: boolean;
          notifications_enabled?: boolean;
          sound_enabled?: boolean;
          focus_duration?: number;
          short_break_duration?: number;
          long_break_duration?: number;
          sidebar_collapsed?: boolean;
          has_sample_data?: boolean;
          migrated_from_local?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          username?: string;
          accent_color?: string;
          theme?: string;
          animations_enabled?: boolean;
          notifications_enabled?: boolean;
          sound_enabled?: boolean;
          focus_duration?: number;
          short_break_duration?: number;
          long_break_duration?: number;
          sidebar_collapsed?: boolean;
          has_sample_data?: boolean;
          migrated_from_local?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      orbit_notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          detail: string;
          kind: string;
          read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          detail?: string;
          kind?: string;
          read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          detail?: string;
          kind?: string;
          read?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
