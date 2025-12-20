// Product Types
export interface ProductVariant {
  color: string;
  sizes: {
    size: string;
    quantity: number;
  }[];
}

export interface Product {
  id: string;
  name: string;
  category: 'boy' | 'girl' | 'unisex';
  ageRange: string;
  buyPrice: number;
  sellPrice: number;
  images: string[];
  variants: ProductVariant[];
  totalStock: number;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

// Order Types
export interface Customer {
  name: string;
  phone: string;
  address: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'exchange';

export interface CourierInfo {
  provider: string;
  parcelId: string;
  trackingLink: string;
  status: string;
}

export interface Order {
  id: string;
  customer: Customer;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  courier?: CourierInfo;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Dashboard Stats
export interface DashboardStats {
  totalProducts: number;
  totalStock: number;
  todayOrders: number;
  todaySales: number;
  pendingOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  lowStockProducts: number;
}

// Courier Settings
export interface CourierSettings {
  provider: string;
  apiKey: string;
  secretKey: string;
  baseUrl: string;
  defaultCod: boolean;
  pickupAddress: string;
}

// Admin User
export interface AdminUser {
  username: string;
  isLoggedIn: boolean;
}
