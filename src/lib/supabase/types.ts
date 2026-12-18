// เขียนมือให้ตรงกับ supabase/migrations/0001_init.sql
// เมื่อเชื่อมต่อโปรเจกต์ Supabase จริงแล้ว ให้รัน
//   npx supabase gen types typescript --linked > src/lib/supabase/types.ts
// เพื่อ sync ให้ตรงกับ schema ล่าสุดเสมอ

export type UserRole = "TECH" | "INSPECTOR" | "INV" | "SUPERVISOR" | "ADMIN";

export type TicketPath =
  | "SELF_REPAIR"
  | "SELF_REPAIR_PARTS"
  | "VENDOR"
  | "UNREPAIRABLE";

export type TicketStep =
  | "AWAITING_TECH"
  | "AWAITING_INSPECTOR"
  | "AWAITING_INV"
  | "AWAITING_SUPERVISOR"
  | "AWAITING_VENDOR_SHIP"
  | "AWAITING_VENDOR_RESULT"
  | "AWAITING_INV_VENDOR_DOCS"
  | "CLOSED";

export type VendorResult = "REPAIRED" | "NOT_REPAIRED";

export type AttachmentKind = "QUOTE" | "SPEC" | "REPORT" | "VENDOR_DOC" | "PHOTO";

export type EquipmentCategory = "COMPUTER" | "PRINTER" | "NETWORK" | "SOFTWARE" | "OTHER";

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string;
          position: string | null;
          roles: UserRole[];
          created_at: string;
        };
        Insert: {
          id: string;
          username: string;
          display_name: string;
          position?: string | null;
          roles?: UserRole[];
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      parts_catalog: {
        Row: {
          id: number;
          name: string;
          unit: string;
          active: boolean;
          created_at: string;
        };
        Insert: {
          id?: number;
          name: string;
          unit: string;
          active?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["parts_catalog"]["Insert"]>;
        Relationships: [];
      };
      tickets: {
        Row: {
          id: string;
          ticket_no: string;
          requester_id: string;
          department: string;
          equipment_name: string;
          asset_no: string | null;
          symptom: string;
          contact_phone: string | null;
          equipment_category: EquipmentCategory | null;
          path: TicketPath | null;
          current_step: TicketStep;
          tech_opinion: string | null;
          reject_reason: string | null;
          inv_requisition_no: string | null;
          unrepairable_reason: string | null;
          vendor_name: string | null;
          vendor_sent_at: string | null;
          vendor_result: VendorResult | null;
          created_at: string;
          closed_at: string | null;
        };
        Insert: {
          id?: string;
          ticket_no?: string;
          requester_id: string;
          department: string;
          equipment_name: string;
          asset_no?: string | null;
          symptom: string;
          contact_phone?: string | null;
          equipment_category?: EquipmentCategory | null;
          path?: TicketPath | null;
          current_step?: TicketStep;
          tech_opinion?: string | null;
          reject_reason?: string | null;
          inv_requisition_no?: string | null;
          unrepairable_reason?: string | null;
          vendor_name?: string | null;
          vendor_sent_at?: string | null;
          vendor_result?: VendorResult | null;
          created_at?: string;
          closed_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["tickets"]["Insert"]>;
        Relationships: [];
      };
      ticket_history: {
        Row: {
          id: number;
          ticket_id: string;
          actor_id: string | null;
          action: string;
          from_step: TicketStep | null;
          to_step: TicketStep | null;
          reason: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          ticket_id: string;
          actor_id?: string | null;
          action: string;
          from_step?: TicketStep | null;
          to_step?: TicketStep | null;
          reason?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["ticket_history"]["Insert"]>;
        Relationships: [];
      };
      ticket_parts: {
        Row: {
          id: number;
          ticket_id: string;
          part_id: number;
          quantity: number;
        };
        Insert: {
          id?: number;
          ticket_id: string;
          part_id: number;
          quantity: number;
        };
        Update: Partial<Database["public"]["Tables"]["ticket_parts"]["Insert"]>;
        Relationships: [];
      };
      attachments: {
        Row: {
          id: number;
          ticket_id: string;
          kind: AttachmentKind;
          storage_path: string;
          uploaded_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          ticket_id: string;
          kind: AttachmentKind;
          storage_path: string;
          uploaded_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["attachments"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_ticket: {
        Args: {
          p_department: string;
          p_equipment_name: string;
          p_symptom: string;
          p_contact_phone: string;
          p_equipment_category: EquipmentCategory;
          p_asset_no?: string | null;
        };
        Returns: Database["public"]["Tables"]["tickets"]["Row"];
      };
      submit_tech_assessment: {
        Args: {
          p_ticket_id: string;
          p_path: TicketPath;
          p_tech_opinion: string;
          p_unrepairable_reason?: string | null;
          p_parts?: Json;
        };
        Returns: Database["public"]["Tables"]["tickets"]["Row"];
      };
      inspector_review: {
        Args: {
          p_ticket_id: string;
          p_approve: boolean;
          p_reject_reason?: string | null;
        };
        Returns: Database["public"]["Tables"]["tickets"]["Row"];
      };
      inv_review: {
        Args: {
          p_ticket_id: string;
          p_approve: boolean;
          p_reject_reason?: string | null;
          p_inv_requisition_no?: string | null;
        };
        Returns: Database["public"]["Tables"]["tickets"]["Row"];
      };
      supervisor_review: {
        Args: {
          p_ticket_id: string;
          p_approve: boolean;
          p_reject_reason?: string | null;
        };
        Returns: Database["public"]["Tables"]["tickets"]["Row"];
      };
      vendor_ship: {
        Args: {
          p_ticket_id: string;
          p_vendor_name: string;
          p_vendor_sent_at?: string | null;
        };
        Returns: Database["public"]["Tables"]["tickets"]["Row"];
      };
      vendor_report_result: {
        Args: {
          p_ticket_id: string;
          p_vendor_result: VendorResult;
        };
        Returns: Database["public"]["Tables"]["tickets"]["Row"];
      };
      inv_finalize_vendor: {
        Args: {
          p_ticket_id: string;
        };
        Returns: Database["public"]["Tables"]["tickets"]["Row"];
      };
      update_tech_opinion: {
        Args: {
          p_ticket_id: string;
          p_tech_opinion: string;
        };
        Returns: Database["public"]["Tables"]["tickets"]["Row"];
      };
      add_attachment: {
        Args: {
          p_ticket_id: string;
          p_kind: AttachmentKind;
          p_storage_path: string;
        };
        Returns: Database["public"]["Tables"]["attachments"]["Row"];
      };
    };
  };
}
