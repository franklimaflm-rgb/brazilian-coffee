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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      addresses: {
        Row: {
          city: string
          country: string
          created_at: string
          customer_id: string
          id: string
          latitude: number | null
          longitude: number | null
          postal_code: string
          state: string | null
          street: string
        }
        ComputedFields: never
        Insert: {
          city: string
          country?: string
          created_at?: string
          customer_id: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          postal_code: string
          state?: string | null
          street: string
        }
        Update: {
          city?: string
          country?: string
          created_at?: string
          customer_id?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          postal_code?: string
          state?: string | null
          street?: string
        }
        Relationships: [
          {
            foreignKeyName: "addresses_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      coffee_products: {
        Row: {
          available: boolean
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          name: string
          price: number
          store_id: string
        }
        ComputedFields: never
        Insert: {
          available?: boolean
          created_at?: string
          description?: string | null
          id: string
          image_url?: string | null
          name: string
          price: number
          store_id?: string
        }
        Update: {
          available?: boolean
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name?: string
          price?: number
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coffee_products_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_submissions: {
        Row: {
          cafe_name: string | null
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          cafe_name?: string | null
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
        }
        Update: {
          cafe_name?: string | null
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
        }
        Relationships: []
      }
      customers: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string
          phone: string | null
          store_id: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          name: string
          phone?: string | null
          store_id?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string | null
          store_id?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customers_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          coffee_product_id: string
          created_at: string
          id: string
          order_id: string
          quantity: number
          total_price: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          coffee_product_id: string
          created_at?: string
          id?: string
          order_id: string
          quantity: number
          total_price: number
          unit_price: number
        }
        Update: {
          coffee_product_id?: string
          created_at?: string
          id?: string
          order_id?: string
          quantity?: number
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_coffee_product_id_fkey"
            columns: ["coffee_product_id"]
            isOneToOne: false
            referencedRelation: "coffee_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address_id: string | null
          created_at: string
          customer_id: string | null
          delivery_instructions: string | null
          discount_amount: number
          id: string
          order_number: string
          status: Database["public"]["Enums"]["order_status"]
          store_id: string
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address_id?: string | null
          created_at?: string
          customer_id?: string | null
          delivery_instructions?: string | null
          discount_amount?: number
          id?: string
          order_number: string
          status?: Database["public"]["Enums"]["order_status"]
          store_id?: string
          total_amount: number
          updated_at?: string
        }
        Update: {
          address_id?: string | null
          created_at?: string
          customer_id?: string | null
          delivery_instructions?: string | null
          discount_amount?: number
          id?: string
          order_number?: string
          status?: Database["public"]["Enums"]["order_status"]
          store_id?: string
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_address_id_fkey"
            columns: ["address_id"]
            isOneToOne: false
            referencedRelation: "addresses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_codes: {
        Row: {
          code: string
          created_at: string
          owner_email: string
          store_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          owner_email: string
          store_id?: string
        }
        Update: {
          code?: string
          created_at?: string
          owner_email?: string
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_codes_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          code: string
          created_at: string
          discount_amount: number
          id: string
          order_id: string | null
          referred_email: string
          referrer_email: string
          reward_amount: number
          reward_used_order_id: string | null
          store_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          discount_amount?: number
          id?: string
          order_id?: string | null
          referred_email: string
          referrer_email: string
          reward_amount?: number
          reward_used_order_id?: string | null
          store_id?: string
        }
        Update: {
          code?: string
          created_at?: string
          discount_amount?: number
          id?: string
          order_id?: string | null
          referred_email?: string
          referrer_email?: string
          reward_amount?: number
          reward_used_order_id?: string | null
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referrals_code_fkey"
            columns: ["code"]
            isOneToOne: false
            referencedRelation: "referral_codes"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "referrals_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_reward_used_order_id_fkey"
            columns: ["reward_used_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      store_members: {
        Row: {
          role: string
          store_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          role?: string
          store_id: string
          user_id: string
        }
        Update: {
          role?: string
          store_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_members_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      store_settings: {
        Row: {
          delivery_base_fee: number
          delivery_fee_per_km: number
          id: boolean
          min_order_amount: number
          opening_hours: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          delivery_base_fee?: number
          delivery_fee_per_km?: number
          id?: boolean
          min_order_amount?: number
          opening_hours?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          delivery_base_fee?: number
          delivery_fee_per_km?: number
          id?: boolean
          min_order_amount?: number
          opening_hours?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      stores: {
        Row: {
          active: boolean
          address: string | null
          created_at: string
          delivery_fee: number
          description: string | null
          id: string
          logo_url: string | null
          min_order_amount: number
          name: string
          opening_hours: NonNullable<Json>
          owner_id: string | null
          primary_color: string
          slug: string
          timezone: string
          updated_at: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address?: string | null
          created_at?: string
          delivery_fee?: number
          description?: string | null
          id?: string
          logo_url?: string | null
          min_order_amount?: number
          name: string
          opening_hours?: NonNullable<Json>
          owner_id?: string | null
          primary_color?: string
          slug: string
          timezone?: string
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          active?: boolean
          address?: string | null
          created_at?: string
          delivery_fee?: number
          description?: string | null
          id?: string
          logo_url?: string | null
          min_order_amount?: number
          name?: string
          opening_hours?: NonNullable<Json>
          owner_id?: string | null
          primary_color?: string
          slug?: string
          timezone?: string
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_referral_code: {
        Args: { _code: string; _email: string }
        Returns: boolean
      }
      create_guest_order: {
        Args: {
          _address_data: Json
          _customer_data: Json
          _items: Json
          _order_data: Json
        }
        Returns: string
      }
      create_store: {
        Args: {
          _address: string
          _color: string
          _description: string
          _name: string
          _slug: string
          _whatsapp: string
        }
        Returns: string
      }
      create_store_guest_order: {
        Args: {
          _address_data: Json
          _customer_data: Json
          _items: Json
          _order_data: Json
          _store_id: string
        }
        Returns: string
      }
      create_store_order:
        | {
            Args: {
              _address: Json
              _customer: Json
              _instructions: string
              _items: Json
              _store_id: string
            }
            Returns: string
          }
        | {
            Args: {
              _address: Json
              _customer: Json
              _instructions: string
              _items: Json
              _referral_code: string
              _store_id: string
            }
            Returns: string
          }
      get_or_create_referral_code: { Args: { _email: string }; Returns: string }
      get_order_by_number: {
        Args: { _email: string; _order_number: string }
        Returns: {
          created_at: string
          customer_email: string
          customer_name: string
          customer_phone: string
          delivery_address: string
          delivery_fee: number
          estimated_delivery_time: number
          id: string
          items: Json
          order_number: string
          special_instructions: string
          status: Database["public"]["Enums"]["order_status"]
          total_amount: number
        }[]
      }
      get_referral_stats: {
        Args: { _code: string }
        Returns: {
          referrals_count: number
          rewards_available: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_store_open: { Args: { _at?: string }; Returns: boolean }
      is_store_owner: { Args: { _store_id: string }; Returns: boolean }
      store_is_open: {
        Args: { _at?: string; _store_id: string }
        Returns: boolean
      }
      store_referral_code: {
        Args: { _email: string; _store_id: string }
        Returns: string
      }
      store_referral_stats: {
        Args: { _code: string; _store_id: string }
        Returns: {
          referrals_count: number
          rewards_available: number
        }[]
      }
      track_store_order: {
        Args: { _email: string; _number: string; _store_id: string }
        Returns: {
          created_at: string
          items: Json
          order_number: string
          status: Database["public"]["Enums"]["order_status"]
          total_amount: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
      order_status:
        | "pending"
        | "confirmed"
        | "preparing"
        | "out_for_delivery"
        | "delivered"
        | "cancelled"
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
      app_role: ["admin", "user"],
      order_status: [
        "pending",
        "confirmed",
        "preparing",
        "out_for_delivery",
        "delivered",
        "cancelled",
      ],
    },
  },
} as const
