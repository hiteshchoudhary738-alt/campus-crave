export type Role = 'student' | 'partner' | 'admin';

export type OrderStatus =
  | 'awaiting_payment'
  | 'payment_submitted'
  | 'confirmed'
  | 'accepted'
  | 'preparing'
  | 'ready_for_pickup'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'rejected';

export type PaymentMethod = 'UPI' | 'COD';
export type PaymentStatus = 'pending' | 'submitted' | 'verified' | 'failed' | 'refunded' | 'disputed';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  role: Role;
  avatar_url?: string | null;
  is_active: boolean;
}

export interface ApiMenuItem {
  id: string;
  restaurant_id: string;
  category_id?: string | null;
  item_name: string;
  description?: string;
  price: number;
  image_url?: string | null;
  is_vegetarian: boolean;
  is_available: boolean;
  preparation_time: number;
}

export interface ApiOffer {
  id: string;
  restaurant_id: string;
  offer_title: string;
  promo_code?: string | null;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  minimum_order: number;
  maximum_discount?: number | null;
  applies_to_group_only: boolean;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export interface ApiRestaurant {
  id: string;
  owner_id: string;
  college_id?: string | null;
  restaurant_name: string;
  description?: string;
  category: string;
  address: string;
  phone: string;
  logo_url?: string | null;
  cover_url?: string | null;
  upi_id?: string | null;
  upi_qr_url?: string | null;
  commission_rate: number;
  approval_status: 'pending' | 'approved' | 'rejected';
  is_open: boolean;
  menu_items?: ApiMenuItem[];
  offers?: ApiOffer[];
  rating?: number;
  delivery_time_mins?: number;
}

export interface ApiOrder {
  id: string;
  order_number: string;
  student_id: string;
  restaurant_id: string;
  order_type: 'individual' | 'group';
  subtotal: number;
  discount_amount: number;
  grand_total: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  delivery_address?: { hostel?: string; room?: string };
  created_at: string;
  restaurants?: { restaurant_name: string; upi_id?: string | null; upi_qr_url?: string | null };
  profiles?: { full_name: string; phone?: string | null; email: string };
  order_items?: Array<{
    id: string;
    item_name_snapshot: string;
    unit_price_snapshot: number;
    quantity: number;
    item_total: number;
  }>;
  payments?: Array<{
    id: string;
    amount: number;
    payment_method: PaymentMethod;
    utr_number?: string | null;
    payment_status: PaymentStatus;
  }>;
}
