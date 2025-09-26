import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Variáveis de ambiente do Supabase não configuradas')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

export type Database = {
  public: {
    Tables: {
      products: {
        Row: {
          id: string
          internal_code: string
          description: string
          ncm: string
          sale_price: number
          cost_price: number
          profit_margin: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          internal_code: string
          description: string
          ncm: string
          sale_price: number
          cost_price: number
          profit_margin?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          internal_code?: string
          description?: string
          ncm?: string
          sale_price?: number
          cost_price?: number
          profit_margin?: number
          created_at?: string
          updated_at?: string
        }
      }
      inventory: {
        Row: {
          id: string
          product_id: string
          quantity: number
          last_updated: string
        }
        Insert: {
          id?: string
          product_id: string
          quantity?: number
          last_updated?: string
        }
        Update: {
          id?: string
          product_id?: string
          quantity?: number
          last_updated?: string
        }
      }
      contacts: {
        Row: {
          id: string
          cpf_cnpj: string
          corporate_name: string
          trade_name: string
          address: string
          number: string
          neighborhood: string
          municipality_id: number
          zip_code: string
          type: 'PF' | 'PJ'
          role: 'client' | 'supplier' | 'both'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          cpf_cnpj: string
          corporate_name: string
          trade_name: string
          address: string
          number: string
          neighborhood: string
          municipality_id: number
          zip_code: string
          type: 'PF' | 'PJ'
          role: 'client' | 'supplier' | 'both'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          cpf_cnpj?: string
          corporate_name?: string
          trade_name?: string
          address?: string
          number?: string
          neighborhood?: string
          municipality_id?: number
          zip_code?: string
          type?: 'PF' | 'PJ'
          role?: 'client' | 'supplier' | 'both'
          created_at?: string
          updated_at?: string
        }
      }
      sales: {
        Row: {
          id: string
          client_id: string | null
          total_amount: number
          status: 'pending' | 'completed' | 'canceled'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id?: string | null
          total_amount: number
          status?: 'pending' | 'completed' | 'canceled'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string | null
          total_amount?: number
          status?: 'pending' | 'completed' | 'canceled'
          created_at?: string
          updated_at?: string
        }
      }
      sale_items: {
        Row: {
          id: string
          sale_id: string
          product_id: string
          quantity: number
          unit_price: number
          subtotal: number
        }
        Insert: {
          id?: string
          sale_id: string
          product_id: string
          quantity: number
          unit_price: number
          subtotal: number
        }
        Update: {
          id?: string
          sale_id?: string
          product_id?: string
          quantity?: number
          unit_price?: number
          subtotal?: number
        }
      }
    }
  }
}
