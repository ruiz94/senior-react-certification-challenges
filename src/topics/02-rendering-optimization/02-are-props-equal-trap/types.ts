export interface Order {
  id: string;
  symbol: string;
  price: number;
  quantity: number;
  type: 'BUY' | 'SELL';
  lastUpdated: string;
}

export const INITIAL_ORDERS: Order[] = [
  { id: 'ord-101', symbol: 'BTC/USD', price: 92450.00, quantity: 0.45, type: 'BUY', lastUpdated: '10:00:01' },
  { id: 'ord-102', symbol: 'ETH/USD', price: 3410.50, quantity: 4.20, type: 'BUY', lastUpdated: '10:00:01' },
  { id: 'ord-103', symbol: 'SOL/USD', price: 188.25, quantity: 25.0, type: 'SELL', lastUpdated: '10:00:01' },
  { id: 'ord-104', symbol: 'NVDA', price: 142.80, quantity: 50.0, type: 'BUY', lastUpdated: '10:00:01' },
  { id: 'ord-105', symbol: 'AAPL', price: 226.40, quantity: 30.0, type: 'SELL', lastUpdated: '10:00:01' },
  { id: 'ord-106', symbol: 'GOOGL', price: 178.90, quantity: 15.0, type: 'BUY', lastUpdated: '10:00:01' },
];
