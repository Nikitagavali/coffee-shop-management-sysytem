export type ProductCategory =
  | 'Hot Coffee'
  | 'Cold Beverages'
  | 'Tea & Infusions'
  | 'Snacks & Bakery';

export interface Product {
  id: number;
  name: string;
  category: ProductCategory;
  price: number;
  description: string;
  image: string;
}

export interface Customer {
  id: number;
  name: string;
  mobile: string;
  email: string;
}

export interface OrderItem {
  productId: number;
  productName: string;
  category: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  customerId: number;
  customerName: string;
  customerMobile: string;
  customerEmail: string;
  orderDate: string;
  items: OrderItem[];
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  paymentStatus: 'Paid' | 'Pending';
}

export type ActiveTab =
  | 'dashboard'
  | 'products'
  | 'orders'
  | 'customers'
  | 'billing';
