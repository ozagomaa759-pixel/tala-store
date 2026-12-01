
import type {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
} from "@/lib/constants";

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type OrderAddress = {
  fullName?: string;
  name?: string;
  phone?: string;
  city?: string;
  address?: string;
  street?: string;
  governorate?: string;
  [key: string]: unknown;
};

export type OrderItem = {
  id: string;
  order_id?: string;
  product_id?: string | null;
  product_name: string | null;
  product_image: string | null;
  selected_size: string | null;
  selected_color: string | null;
  sku: string | null;
  quantity: number;
  unit_price: number | string;
  line_total: number | string;
};

export type Order = {
  id: string;
  order_number: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  shipping_address: unknown;
  subtotal: number | string;
  shipping_cost: number | string;
  discount: number | string;
  total: number | string;
  currency: string | null;
  payment_method: string | null;
  payment_status: string | null;
  status: string | null;
  notes: string | null;
  created_at: string;
  delivered_at: string | null;
  stock_restored_at?: string | null;
  order_items: OrderItem[];
};

export type OrdersApiResponse = {
  success: boolean;
  orders: Order[];
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
  error?: string;
};

export type UpdateOrderInput = {
  id: string;
  status?: OrderStatus;
  payment_status?: PaymentStatus;
  notes?: string | null;
};

export type OrderPeriodStats = {
  orders: number;
  revenue: number;
};

export type OrderAnalytics = {
  success: boolean;
  timeZone: string;
  currency: string;
  sales: {
    today: OrderPeriodStats;
    week: OrderPeriodStats;
    month: OrderPeriodStats;
    allTime: OrderPeriodStats;
  };
  orders: {
    total: number;
    delivered: number;
    pending: number;
    cancelled: number;
    deliveredWithoutDate: number;
  };
  pending: {
    orders: number;
    value: number;
  };
  generatedAt: string;
};

