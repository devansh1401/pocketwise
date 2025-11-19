import AsyncStorage from '@react-native-async-storage/async-storage';
import { Budget } from './types';

const BUDGET_KEY = '@pocketwise_budgets';

export const getBudgets = async (): Promise<Budget[]> => {
  try {
    const data = await AsyncStorage.getItem(BUDGET_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading budgets:', error);
    return [];
  }
};

export const saveBudget = async (budget: Budget): Promise<void> => {
  try {
    const existing = await getBudgets();
    // Check if budget for this category already exists
    const filtered = existing.filter((b) => b.category !== budget.category);
    await AsyncStorage.setItem(
      BUDGET_KEY,
      JSON.stringify([budget, ...filtered])
    );
  } catch (error) {
    console.error('Error saving budget:', error);
  }
};

export const deleteBudget = async (id: string): Promise<void> => {
  try {
    const existing = await getBudgets();
    await AsyncStorage.setItem(
      BUDGET_KEY,
      JSON.stringify(existing.filter((b) => b.id !== id))
    );
  } catch (error) {
    console.error('Error deleting budget:', error);
  }
};

