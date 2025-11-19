export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  description?: string;
  date: string;
  merchant?: string; // For AI-scanned bills
  isScanned?: boolean; // Track if transaction was added via bill scan
  imageUri?: string; // Optional: store the bill image
}

export interface Budget {
  id: string;
  category: string;
  amount: number;
  period: 'daily' | 'weekly' | 'monthly';
  isActive: boolean;
  createdAt: string;
}

export interface BudgetProgress {
  budget: Budget;
  spent: number;
  remaining: number;
  percentage: number;
  isOverBudget: boolean;
}

export interface AppSettings {
  currency: string;
  theme: 'light' | 'dark';
  notificationsEnabled: boolean;
}
