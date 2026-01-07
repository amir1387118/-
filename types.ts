
export enum AppView {
  DASHBOARD = 'dashboard',
  ABSHODEH = 'abshodeh',
  AJNAS = 'ajnas',
  COINS = 'coins',
  TRANSACTIONS = 'transactions',
  CALCULATOR = 'calculator',
  AI_ASSISTANT = 'ai_assistant',
  ADMIN_PANEL = 'admin_panel'
}

export interface PriceSource {
  id: string;
  name: string;
  url: string;
  isActive: boolean;
  mesghalKey: string; // کلید مربوط به قیمت مثقال در JSON
  gramKey: string;    // کلید مربوط به قیمت گرم در JSON
  path?: string;      // مسیر اختیاری (مثلاً data.items)
}

export interface User {
  id: string;
  name: string;
  phone: string;
  nationalId: string;
  password: string;
  role: 'admin' | 'zargar';
  goldBalance: number;
  rialBalance: number;
  goldCreditBalance: number;
  goldCreditLimit: number;
  rialCreditLimit: number;
  debtStartDate?: Date;
}

export interface GoldPrice {
  buy: number;
  sell: number;
  lastUpdate: Date;
}

export interface PriceAlert {
  id: string;
  targetPrice: number;
  type: 'above' | 'below';
  isActive: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'bracelet' | 'necklace' | 'ring' | 'set' | 'other';
  weight: number;
  carat: number;
  ojrat: number;
  profit: number;
  tax: number;
  stock: number;
  image?: string; 
}

export type TransactionType = 'Abshodeh' | 'Jenass' | 'Transfer' | 'Settlement' | 'Coin';
export type TransactionAction = 'Buy' | 'Sell' | 'Sent' | 'Received' | 'Credit';

export interface Transaction {
  id: string;
  date: Date;
  type: TransactionType;
  action: TransactionAction;
  details: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface CoinData {
  id: string;
  name: string;
  buy: number;
  sell: number;
  icon: string;
}
