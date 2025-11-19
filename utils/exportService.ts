import { Paths, File } from 'expo-file-system';
import { Transaction } from '../types';
import { Alert, Share } from 'react-native';

/**
 * Export transactions to CSV format
 */
export const exportTransactionsToCSV = async (transactions: Transaction[]): Promise<void> => {
  try {
    if (transactions.length === 0) {
      Alert.alert('No Data', 'No transactions to export');
      return;
    }

    // Create CSV header
    const header = 'Date,Type,Category,Amount,Description,Merchant,Scanned\n';

    // Create CSV rows
    const rows = transactions.map((t) => {
      const date = new Date(t.date).toLocaleDateString();
      const description = (t.description || '').replace(/,/g, ';'); // Replace commas to avoid CSV issues
      const merchant = (t.merchant || '').replace(/,/g, ';');
      const scanned = t.isScanned ? 'Yes' : 'No';
      
      return `${date},${t.type},${t.category},${t.amount},"${description}","${merchant}",${scanned}`;
    }).join('\n');

    const csv = header + rows;

    // Create filename with current date
    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `PocketWise_Transactions_${dateStr}.csv`;
    const file = new File(Paths.document, filename);

    // Write file
    file.write(csv, { encoding: 'utf8' });

    // Share the file
    await Share.share({
      url: file.uri,
      message: `Exported ${transactions.length} transactions from PocketWise`,
    });

    Alert.alert(
      'Export Successful',
      `Exported ${transactions.length} transactions to ${filename}`,
      [{ text: 'OK' }]
    );
  } catch (error) {
    console.error('Export error:', error);
    Alert.alert('Export Failed', 'Failed to export transactions');
  }
};

/**
 * Generate summary statistics text for sharing
 */
export const generateSummaryText = (transactions: Transaction[]): string => {
  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expense;

  // Category breakdown
  const categoryBreakdown = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const topCategories = Object.entries(categoryBreakdown)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([cat, amount]) => `  • ${cat}: $${amount.toFixed(2)}`)
    .join('\n');

  const summary = `
📊 PocketWise Financial Summary

💰 Balance: $${balance.toFixed(2)}
📈 Total Income: $${income.toFixed(2)}
📉 Total Expenses: $${expense.toFixed(2)}
📝 Transactions: ${transactions.length}

Top Spending Categories:
${topCategories || '  No expenses yet'}

Generated on ${new Date().toLocaleDateString()}
  `.trim();

  return summary;
};

/**
 * Share summary as text
 */
export const shareSummary = async (transactions: Transaction[]): Promise<void> => {
  try {
    const summary = generateSummaryText(transactions);
    
    await Share.share({
      message: summary,
    });
  } catch (error) {
    console.error('Share error:', error);
  }
};

