import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction } from './types';

const STORAGE_KEY = '@pocketwise_transactions';

export const getTransactions = async (): Promise<Transaction[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading transactions:', error);
    return [];
  }
};

export const saveTransaction = async (transaction: Transaction): Promise<void> => {
  try {
    const existing = await getTransactions();
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([transaction, ...existing])
    );
  } catch (error) {
    console.error('Error saving transaction:', error);
  }
};

export const deleteTransaction = async (id: string): Promise<void> => {
  try {
    const existing = await getTransactions();
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(existing.filter((t) => t.id !== id))
    );
  } catch (error) {
    console.error('Error deleting transaction:', error);
  }
};
