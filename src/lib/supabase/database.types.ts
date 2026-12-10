
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "announcement_reads": {
                  Row: {
                    "confirmed_at": string,"post_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "confirmed_at"?: string,"post_id": string,"user_id"?: string
                  }
                  Update: {
                    "confirmed_at"?: string,"post_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "announcement_reads_post_id_fkey"
      columns: ["post_id"]
isOneToOne: false
      referencedRelation: "posts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "announcement_reads_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"comments": {
                  Row: {
                    "author_id": string,"body": string,"created_at": string,"edited_at": string | null,"id": string,"mentioned_user_ids": (string)[],"post_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string,"body": string,"created_at"?: string,"edited_at"?: string | null,"id"?: string,"mentioned_user_ids"?: (string)[],"post_id": string
                  }
                  Update: {
                    "author_id"?: string,"body"?: string,"created_at"?: string,"edited_at"?: string | null,"id"?: string,"mentioned_user_ids"?: (string)[],"post_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "comments_author_id_fkey"
      columns: ["author_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "comments_post_id_fkey"
      columns: ["post_id"]
isOneToOne: false
      referencedRelation: "posts"
      referencedColumns: ["id"]
    }
                  ]
                },"feedback_replies": {
                  Row: {
                    "author_id": string,"body": string,"created_at": string,"feedback_id": string,"id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string,"body": string,"created_at"?: string,"feedback_id": string,"id"?: string
                  }
                  Update: {
                    "author_id"?: string,"body"?: string,"created_at"?: string,"feedback_id"?: string,"id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "feedback_replies_author_id_fkey"
      columns: ["author_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "feedback_replies_feedback_id_fkey"
      columns: ["feedback_id"]
isOneToOne: false
      referencedRelation: "feedbacks"
      referencedColumns: ["id"]
    }
                  ]
                },"feedbacks": {
                  Row: {
                    "author_id": string,"body": string,"created_at": string,"id": string,"kind": string,"recipient_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string,"body": string,"created_at"?: string,"id"?: string,"kind": string,"recipient_id": string
                  }
                  Update: {
                    "author_id"?: string,"body"?: string,"created_at"?: string,"id"?: string,"kind"?: string,"recipient_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "feedbacks_author_id_fkey"
      columns: ["author_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "feedbacks_recipient_id_fkey"
      columns: ["recipient_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"hr_audit_log": {
                  Row: {
                    "action": string,"actor_id": string | null,"created_at": string,"details": NonNullable<Json>,"id": number,"post_id": string | null,"target_profile_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_id"?: string | null,"created_at"?: string,"details"?: NonNullable<Json>,"id"?: never,"post_id"?: string | null,"target_profile_id"?: string | null
                  }
                  Update: {
                    "action"?: string,"actor_id"?: string | null,"created_at"?: string,"details"?: NonNullable<Json>,"id"?: never,"post_id"?: string | null,"target_profile_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "hr_audit_log_actor_id_fkey"
      columns: ["actor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "hr_audit_log_target_profile_id_fkey"
      columns: ["target_profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"mood_checkins": {
                  Row: {
                    "checkin_date": string,"created_at": string,"mood": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "checkin_date"?: string,"created_at"?: string,"mood": number,"user_id"?: string
                  }
                  Update: {
                    "checkin_date"?: string,"created_at"?: string,"mood"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "mood_checkins_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"notifications": {
                  Row: {
                    "actor_id": string,"created_at": string,"feedback_id": string | null,"id": string,"kind": string,"post_id": string | null,"read_at": string | null,"recipient_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id": string,"created_at"?: string,"feedback_id"?: string | null,"id"?: string,"kind": string,"post_id"?: string | null,"read_at"?: string | null,"recipient_id": string
                  }
                  Update: {
                    "actor_id"?: string,"created_at"?: string,"feedback_id"?: string | null,"id"?: string,"kind"?: string,"post_id"?: string | null,"read_at"?: string | null,"recipient_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notifications_actor_id_fkey"
      columns: ["actor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notifications_feedback_id_fkey"
      columns: ["feedback_id"]
isOneToOne: false
      referencedRelation: "feedbacks"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notifications_post_id_fkey"
      columns: ["post_id"]
isOneToOne: false
      referencedRelation: "posts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notifications_recipient_id_fkey"
      columns: ["recipient_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"poll_options": {
                  Row: {
                    "id": string,"label": string,"position": number,"post_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"label": string,"position": number,"post_id": string
                  }
                  Update: {
                    "id"?: string,"label"?: string,"position"?: number,"post_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "poll_options_post_id_fkey"
      columns: ["post_id"]
isOneToOne: false
      referencedRelation: "posts"
      referencedColumns: ["id"]
    }
                  ]
                },"poll_votes": {
                  Row: {
                    "created_at": string,"option_id": string,"post_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"option_id": string,"post_id": string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"option_id"?: string,"post_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "poll_votes_option_id_post_id_fkey"
      columns: ["option_id","post_id"]
isOneToOne: false
      referencedRelation: "poll_options"
      referencedColumns: ["id","post_id"]
    },{
      foreignKeyName: "poll_votes_post_id_fkey"
      columns: ["post_id"]
isOneToOne: false
      referencedRelation: "posts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "poll_votes_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"post_reactions": {
                  Row: {
                    "created_at": string,"kind": string,"post_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"kind": string,"post_id": string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"kind"?: string,"post_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "post_reactions_post_id_fkey"
      columns: ["post_id"]
isOneToOne: false
      referencedRelation: "posts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "post_reactions_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"posts": {
                  Row: {
                    "author_id": string,"body": string,"created_at": string,"edited_at": string | null,"id": string,"image_path": string | null,"is_pinned": boolean,"kind": string,"mentioned_user_ids": (string)[],"praise_value": string | null,"praised_department": string | null,"praised_user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string,"body": string,"created_at"?: string,"edited_at"?: string | null,"id"?: string,"image_path"?: string | null,"is_pinned"?: boolean,"kind"?: string,"mentioned_user_ids"?: (string)[],"praise_value"?: string | null,"praised_department"?: string | null,"praised_user_id"?: string | null
                  }
                  Update: {
                    "author_id"?: string,"body"?: string,"created_at"?: string,"edited_at"?: string | null,"id"?: string,"image_path"?: string | null,"is_pinned"?: boolean,"kind"?: string,"mentioned_user_ids"?: (string)[],"praise_value"?: string | null,"praised_department"?: string | null,"praised_user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "posts_author_id_fkey"
      columns: ["author_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "posts_praised_user_id_fkey"
      columns: ["praised_user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_url": string | null,"birth_date": string | null,"created_at": string,"deactivated_at": string | null,"department": string | null,"email": string,"full_name": string,"hire_date": string | null,"id": string,"job_title": string | null,"role": string,"welcomed_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_url"?: string | null,"birth_date"?: string | null,"created_at"?: string,"deactivated_at"?: string | null,"department"?: string | null,"email": string,"full_name": string,"hire_date"?: string | null,"id": string,"job_title"?: string | null,"role"?: string,"welcomed_at"?: string | null
                  }
                  Update: {
                    "avatar_url"?: string | null,"birth_date"?: string | null,"created_at"?: string,"deactivated_at"?: string | null,"department"?: string | null,"email"?: string,"full_name"?: string,"hire_date"?: string | null,"id"?: string,"job_title"?: string | null,"role"?: string,"welcomed_at"?: string | null
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "canonical_text":
{ Args: { "raw_text": string }; Returns: string
                           },
"complete_welcome":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"count_recent_uploads":
{ Args: { "target_bucket_id": string }; Returns: number
                           },
"create_poll":
{ Args: { "option_labels": (string)[],"question": string }; Returns: string
                           },
"delete_old_read_notifications":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"get_birthdays":
{ Args: Record<PropertyKey, never>; Returns: {
              "birth_day": number,"birth_month": number,"profile_id": string
            }[]
                           },
"get_hr_insights":
{ Args: { "week_count": number }; Returns: Json
                           },
"get_mood_summary":
{ Args: Record<PropertyKey, never>; Returns: {
              "average_mood": number,"checkin_count": number,"department": string,"is_company_total": boolean,"people_count": number
            }[]
                           },
"get_mood_trend":
{ Args: Record<PropertyKey, never>; Returns: {
              "average_mood": number,"week_start": string
            }[]
                           },
"get_people_for_admin":
{ Args: Record<PropertyKey, never>; Returns: {
              "avatar_url": string,"birth_date": string,"deactivated_at": string,"department": string,"email": string,"full_name": string,"has_signed_in": boolean,"hire_date": string,"id": string,"job_title": string,"role": string
            }[]
                           },
"get_poll_results":
{ Args: { "target_post_ids": (string)[] }; Returns: {
              "option_id": string,"vote_count": number
            }[]
                           },
"get_upcoming_celebrations":
{ Args: { "days_ahead"?: number }; Returns: {
              "avatar_url": string,"celebration_date": string,"celebration_kind": string,"full_name": string,"is_today": boolean,"job_title": string,"profile_id": string,"years_completed": number
            }[]
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"notify_comment_mentions":
{ Args: { "comment": Omit<Database["public"]['Tables']["comments"]['Row'], Database["public"]['Tables']["comments"]['ComputedFields']>,"mentioned_user_ids": (string)[] }; Returns: undefined
                           },
"notify_post_mentions":
{ Args: { "mentioned_user_ids": (string)[],"post": Omit<Database["public"]['Tables']["posts"]['Row'], Database["public"]['Tables']["posts"]['ComputedFields']> }; Returns: undefined
                           },
"remind_announcement_readers":
{ Args: { "target_post_id": string }; Returns: number
                           },
"set_access_as_admin":
{ Args: { "has_access": boolean,"target_profile_id": string }; Returns: undefined
                           },
"update_profile_as_admin":
{ Args: { "new_birth_date": string,"new_department": string,"new_full_name": string,"new_hire_date": string,"new_job_title": string,"new_role": string,"target_profile_id": string }; Returns: undefined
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            
          }
        }
} as const
