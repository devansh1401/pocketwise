import AsyncStorage from '@react-native-async-storage/async-storage';
import { Budget, BudgetProgress, Transaction } from './types';

const BUDGET_STORAGE_KEY = '@pocketwise_budgets';

export const getBudgets = async (): Promise<Budget[]> => {
  try {
    const data = await AsyncStorage.getItem(BUDGET_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading budgets:', error);
    return [];
  }
};

export const saveBudget = async (budget: Budget): Promise<void> => {
  try {
    const existing = await getBudgets();
    const updated = existing.filter(b => b.id !== budget.id);
    await AsyncStorage.setItem(
      BUDGET_STORAGE_KEY,
      JSON.stringify([...updated, budget])
    );
  } catch (error) {
    console.error('Error saving budget:', error);
  }
};

export const deleteBudget = async (id: string): Promise<void> => {
  try {
    const existing = await getBudgets();
    await AsyncStorage.setItem(
      BUDGET_STORAGE_KEY,
      JSON.stringify(existing.filter(b => b.id !== id))
    );
  } catch (error) {
    console.error('Error deleting budget:', error);
  }
};

export const calculateBudgetProgress = async (
  transactions: Transaction[]
): Promise<BudgetProgress[]> => {
  const budgets = await getBudgets();
  const activeBudgets = budgets.filter(b => b.isActive);

  return activeBudgets.map(budget => {
    const spent = calculateSpentForBudget(budget, transactions);
    const remaining = budget.amount - spent;
    const percentage = (spent / budget.amount) * 100;

    return {
      budget,
      spent,
      remaining,
      percentage,
      isOverBudget: spent > budget.amount,
    };
  });
};

const calculateSpentForBudget = (budget: Budget, transactions: Transaction[]): number => {
  const now = new Date();
  let periodStart: Date;

  if (budget.period === 'monthly') {
    periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
  } else {
    // weekly - start of current week (Sunday)
    const dayOfWeek = now.getDay();
    periodStart = new Date(now);
    periodStart.setDate(now.getDate() - dayOfWeek);
    periodStart.setHours(0, 0, 0, 0);
  }

  return transactions
    .filter(t =>
      t.type === 'expense' &&
      t.category === budget.category &&
      new Date(t.date) >= periodStart
    )
    .reduce((sum, t) => sum + t.amount, 0);
};

export const getTotalBudgetAmount = async (): Promise<number> => {
  const budgets = await getBudgets();
  return budgets
    .filter(b => b.isActive)
    .reduce((sum, b) => sum + b.amount, 0);
};

export const getTotalBudgetSpent = async (transactions: Transaction[]): Promise<number> => {
  const progress = await calculateBudgetProgress(transactions);
  return progress.reduce((sum, p) => sum + p.spent, 0);
};
