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
          student_id: string | null;
          campus_name: string | null;
          verified_student: boolean;
          role: 'student' | 'admin';
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          student_id?: string | null;
          campus_name?: string | null;
          verified_student?: boolean;
          role?: 'student' | 'admin';
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          student_id?: string | null;
          campus_name?: string | null;
          verified_student?: boolean;
          role?: 'student' | 'admin';
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          icon: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          icon?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          icon?: string | null;
          created_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          seller_id: string;
          category_id: string;
          title: string;
          description: string;
          price: number;
          condition: 'new' | 'like_new' | 'used' | 'fair';
          images: string[];
          status: 'active' | 'sold' | 'deleted' | 'pending_moderation';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          seller_id: string;
          category_id: string;
          title: string;
          description: string;
          price: number;
          condition?: 'new' | 'like_new' | 'used' | 'fair';
          images?: string[];
          status?: 'active' | 'sold' | 'deleted' | 'pending_moderation';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          seller_id?: string;
          category_id?: string;
          title?: string;
          description?: string;
          price?: number;
          condition?: 'new' | 'like_new' | 'used' | 'fair';
          images?: string[];
          status?: 'active' | 'sold' | 'deleted' | 'pending_moderation';
          created_at?: string;
          updated_at?: string;
        };
      };
      messages: {
        Row: {
          id: string;
          sender_id: string;
          receiver_id: string;
          product_id: string | null;
          content: string;
          read_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          sender_id: string;
          receiver_id: string;
          product_id?: string | null;
          content: string;
          read_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          sender_id?: string;
          receiver_id?: string;
          product_id?: string | null;
          content?: string;
          read_at?: string | null;
          created_at?: string;
        };
      };
      admin_moderation: {
        Row: {
          id: string;
          product_id: string;
          admin_id: string;
          action: 'approve' | 'reject' | 'delete';
          reason: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          admin_id: string;
          action: 'approve' | 'reject' | 'delete';
          reason?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          admin_id?: string;
          action?: 'approve' | 'reject' | 'delete';
          reason?: string | null;
          created_at?: string;
        };
      };
    };
  };
}

