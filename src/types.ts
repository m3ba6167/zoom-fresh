export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  emoji: string;
  description: string;
  inStock: boolean;
  popular?: boolean;
  color: string; // Tailwind background/accent color name (e.g., 'emerald', 'amber', 'orange')
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  notes?: string;
  items: CartItem[];
  totalAmount: number;
  status: 'received' | 'preparing' | 'ready' | 'completed';
  type: 'pickup' | 'delivery';
  address?: string;
  createdAt: string;
}
