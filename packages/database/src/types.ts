import type {
  BudgetPaymentStatus,
  CheckoutContext,
  DeviceType,
  EntitlementStatus,
  FeatureFlags,
  InvitationData,
  InvitationStatus,
  OrderStatus,
  ProductMetadata,
  ProductType,
  RsvpAttendance,
  SectionConfig,
  UserRole,
} from "@adans/shared";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          role: UserRole;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          role?: UserRole;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          role?: UserRole;
          created_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          slug: string;
          type: ProductType;
          name: string;
          description: string | null;
          price: number;
          thumbnail_url: string | null;
          is_public: boolean;
          is_active: boolean;
          metadata: ProductMetadata;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          type: ProductType;
          name: string;
          description?: string | null;
          price: number;
          thumbnail_url?: string | null;
          is_public?: boolean;
          is_active?: boolean;
          metadata?: ProductMetadata;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          type?: ProductType;
          name?: string;
          description?: string | null;
          price?: number;
          thumbnail_url?: string | null;
          is_public?: boolean;
          is_active?: boolean;
          metadata?: ProductMetadata;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          midtrans_order_id: string;
          snap_token: string | null;
          total_amount: number;
          status: OrderStatus;
          checkout_context: CheckoutContext;
          paid_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          midtrans_order_id: string;
          snap_token?: string | null;
          total_amount: number;
          status?: OrderStatus;
          checkout_context?: CheckoutContext;
          paid_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          midtrans_order_id?: string;
          snap_token?: string | null;
          total_amount?: number;
          status?: OrderStatus;
          checkout_context?: CheckoutContext;
          paid_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string;
          quantity: number;
          unit_price: number;
          product_snapshot: Record<string, unknown>;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id: string;
          quantity?: number;
          unit_price: number;
          product_snapshot?: Record<string, unknown>;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string;
          quantity?: number;
          unit_price?: number;
          product_snapshot?: Record<string, unknown>;
        };
        Relationships: [];
      };
      invitations: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          template_slug: string;
          subdomain: string | null;
          status: InvitationStatus;
          expires_at: string | null;
          schema_version: number;
          content_data: InvitationData;
          active_sections: SectionConfig;
          features: FeatureFlags;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
          template_slug: string;
          subdomain?: string | null;
          status?: InvitationStatus;
          expires_at?: string | null;
          schema_version?: number;
          content_data: InvitationData;
          active_sections?: SectionConfig;
          features?: FeatureFlags;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          product_id?: string;
          template_slug?: string;
          subdomain?: string | null;
          status?: InvitationStatus;
          expires_at?: string | null;
          schema_version?: number;
          content_data?: InvitationData;
          active_sections?: SectionConfig;
          features?: FeatureFlags;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      entitlements: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          invitation_id: string | null;
          order_id: string | null;
          status: EntitlementStatus;
          unlocked_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
          invitation_id?: string | null;
          order_id?: string | null;
          status?: EntitlementStatus;
          unlocked_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          product_id?: string;
          invitation_id?: string | null;
          order_id?: string | null;
          status?: EntitlementStatus;
          unlocked_at?: string;
        };
        Relationships: [];
      };
      guests: {
        Row: {
          id: string;
          invitation_id: string;
          name: string;
          slug_name: string;
          phone_number: string | null;
          visit_count: number;
          last_visited_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          invitation_id: string;
          name: string;
          slug_name: string;
          phone_number?: string | null;
          visit_count?: number;
          last_visited_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          invitation_id?: string;
          name?: string;
          slug_name?: string;
          phone_number?: string | null;
          visit_count?: number;
          last_visited_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      rsvps: {
        Row: {
          id: string;
          invitation_id: string;
          guest_name: string;
          attendance: RsvpAttendance;
          pax: number;
          message: string | null;
          is_hidden: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          invitation_id: string;
          guest_name: string;
          attendance: RsvpAttendance;
          pax?: number;
          message?: string | null;
          is_hidden?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          invitation_id?: string;
          guest_name?: string;
          attendance?: RsvpAttendance;
          pax?: number;
          message?: string | null;
          is_hidden?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      visit_logs: {
        Row: {
          id: number;
          invitation_id: string;
          guest_id: string | null;
          visited_at: string;
          device_type: DeviceType | null;
          user_agent: string | null;
        };
        Insert: {
          invitation_id: string;
          guest_id?: string | null;
          visited_at?: string;
          device_type?: DeviceType | null;
          user_agent?: string | null;
        };
        Update: {
          invitation_id?: string;
          guest_id?: string | null;
          visited_at?: string;
          device_type?: DeviceType | null;
          user_agent?: string | null;
        };
        Relationships: [];
      };
      budget_items: {
        Row: {
          id: string;
          user_id: string;
          category: string;
          item_name: string;
          estimated_amount: number;
          actual_amount: number;
          status: BudgetPaymentStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          category: string;
          item_name: string;
          estimated_amount?: number;
          actual_amount?: number;
          status?: BudgetPaymentStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          category?: string;
          item_name?: string;
          estimated_amount?: number;
          actual_amount?: number;
          status?: BudgetPaymentStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
