export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  category: 'Electronics' | 'Apparel' | 'Books';
}

export const INITIAL_CART: CartItem[] = [
  { id: 'item-1', name: 'UltraWide Curved Monitor', price: 649.99, quantity: 1, category: 'Electronics' },
  { id: 'item-2', name: 'Mechanical Keyboard (Cherry Brown)', price: 129.50, quantity: 2, category: 'Electronics' },
  { id: 'item-3', name: 'Ergonomic Merino Hoodie', price: 89.00, quantity: 3, category: 'Apparel' },
  { id: 'item-4', name: 'System Architecture Design Book', price: 44.95, quantity: 1, category: 'Books' },
];
