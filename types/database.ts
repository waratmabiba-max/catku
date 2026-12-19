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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      accounts: {
        Row: {
          created_at: string
          id: string
          nama: string
          owner_id: string | null
          saldo_awal: number
          tipe: Database["public"]["Enums"]["tipe_rekening"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nama: string
          owner_id?: string | null
          saldo_awal?: number
          tipe: Database["public"]["Enums"]["tipe_rekening"]
        }
        Update: {
          created_at?: string
          id?: string
          nama?: string
          owner_id?: string | null
          saldo_awal?: number
          tipe?: Database["public"]["Enums"]["tipe_rekening"]
        }
        Relationships: [
          {
            foreignKeyName: "accounts_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      budgets: {
        Row: {
          batas: number
          bulan: string
          category_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          batas: number
          bulan: string
          category_id: string
          id?: string
        }
        Update: {
          batas?: number
          bulan?: string
          category_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "budgets_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          id: string
          ikon: string | null
          nama: string
          tipe: Database["public"]["Enums"]["tipe_kategori"]
          warna: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          ikon?: string | null
          nama: string
          tipe: Database["public"]["Enums"]["tipe_kategori"]
          warna?: string | null
        }
        Update: {
          id?: string
          ikon?: string | null
          nama?: string
          tipe?: Database["public"]["Enums"]["tipe_kategori"]
          warna?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          nama: string
        }
        ComputedFields: never
        Insert: {
          id: string
          nama: string
        }
        Update: {
          id?: string
          nama?: string
        }
        Relationships: []
      }
      recurring_transactions: {
        Row: {
          account_id: string
          aktif: boolean
          berikutnya: string
          category_id: string | null
          created_at: string
          dibuat_oleh: string
          frekuensi: Database["public"]["Enums"]["frekuensi_berulang"]
          hari: number
          id: string
          jumlah: number
          nama: string
          tipe: Database["public"]["Enums"]["tipe_transaksi"]
        }
        ComputedFields: never
        Insert: {
          account_id: string
          aktif?: boolean
          berikutnya: string
          category_id?: string | null
          created_at?: string
          dibuat_oleh?: string
          frekuensi: Database["public"]["Enums"]["frekuensi_berulang"]
          hari: number
          id?: string
          jumlah: number
          nama: string
          tipe: Database["public"]["Enums"]["tipe_transaksi"]
        }
        Update: {
          account_id?: string
          aktif?: boolean
          berikutnya?: string
          category_id?: string | null
          created_at?: string
          dibuat_oleh?: string
          frekuensi?: Database["public"]["Enums"]["frekuensi_berulang"]
          hari?: number
          id?: string
          jumlah?: number
          nama?: string
          tipe?: Database["public"]["Enums"]["tipe_transaksi"]
        }
        Relationships: [
          {
            foreignKeyName: "recurring_transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "account_balances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_transactions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_transactions_dibuat_oleh_fkey"
            columns: ["dibuat_oleh"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      savings_entries: {
        Row: {
          catatan: string | null
          created_at: string
          dicatat_oleh: string
          goal_id: string
          id: string
          jumlah: number
          tanggal: string
          tipe: Database["public"]["Enums"]["tipe_setoran"]
        }
        ComputedFields: never
        Insert: {
          catatan?: string | null
          created_at?: string
          dicatat_oleh?: string
          goal_id: string
          id?: string
          jumlah: number
          tanggal?: string
          tipe: Database["public"]["Enums"]["tipe_setoran"]
        }
        Update: {
          catatan?: string | null
          created_at?: string
          dicatat_oleh?: string
          goal_id?: string
          id?: string
          jumlah?: number
          tanggal?: string
          tipe?: Database["public"]["Enums"]["tipe_setoran"]
        }
        Relationships: [
          {
            foreignKeyName: "savings_entries_dicatat_oleh_fkey"
            columns: ["dicatat_oleh"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "savings_entries_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "savings_goals"
            referencedColumns: ["id"]
          },
        ]
      }
      savings_goals: {
        Row: {
          created_at: string
          dibuat_oleh: string
          id: string
          nama: string
          target: number
          tenggat: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dibuat_oleh?: string
          id?: string
          nama: string
          target: number
          tenggat?: string | null
        }
        Update: {
          created_at?: string
          dibuat_oleh?: string
          id?: string
          nama?: string
          target?: number
          tenggat?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "savings_goals_dibuat_oleh_fkey"
            columns: ["dibuat_oleh"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          account_id: string
          catatan: string | null
          category_id: string | null
          created_at: string
          dicatat_oleh: string
          id: string
          jumlah: number
          recurring_id: string | null
          tanggal: string
          tipe: Database["public"]["Enums"]["tipe_transaksi"]
          transfer_ke_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          catatan?: string | null
          category_id?: string | null
          created_at?: string
          dicatat_oleh?: string
          id?: string
          jumlah: number
          recurring_id?: string | null
          tanggal?: string
          tipe: Database["public"]["Enums"]["tipe_transaksi"]
          transfer_ke_id?: string | null
        }
        Update: {
          account_id?: string
          catatan?: string | null
          category_id?: string | null
          created_at?: string
          dicatat_oleh?: string
          id?: string
          jumlah?: number
          recurring_id?: string | null
          tanggal?: string
          tipe?: Database["public"]["Enums"]["tipe_transaksi"]
          transfer_ke_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "account_balances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_dicatat_oleh_fkey"
            columns: ["dicatat_oleh"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_recurring_id_fkey"
            columns: ["recurring_id"]
            isOneToOne: false
            referencedRelation: "recurring_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_transfer_ke_id_fkey"
            columns: ["transfer_ke_id"]
            isOneToOne: false
            referencedRelation: "account_balances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_transfer_ke_id_fkey"
            columns: ["transfer_ke_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      account_balances: {
        Row: {
          id: string | null
          nama: string | null
          saldo: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      proses_transaksi_berulang: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      ringkasan_bulanan: {
        Args: { dari: string; sampai: string }
        Returns: {
          bulan: string
          pemasukan: number
          pengeluaran: number
        }[]
      }
    }
    Enums: {
      frekuensi_berulang: "weekly" | "monthly"
      tipe_kategori: "income" | "expense"
      tipe_rekening: "cash" | "bank" | "ewallet" | "kartu_kredit"
      tipe_setoran: "deposit" | "withdraw"
      tipe_transaksi: "income" | "expense" | "transfer"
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
      frekuensi_berulang: ["weekly", "monthly"],
      tipe_kategori: ["income", "expense"],
      tipe_rekening: ["cash", "bank", "ewallet", "kartu_kredit"],
      tipe_setoran: ["deposit", "withdraw"],
      tipe_transaksi: ["income", "expense", "transfer"],
    },
  },
} as const
