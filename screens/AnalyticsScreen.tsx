import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { getTransactions } from '../storage';
import { Transaction } from '../types';

interface AnalyticsScreenProps {
  onNavigate: (screen: string) => void;
}

type Period = 'week' | 'month' | 'year';

export default function AnalyticsScreen({ onNavigate }: AnalyticsScreenProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [period, setPeriod] = useState<Period>('month');
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    const data = await getTransactions();
    setTransactions(data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getFilteredTransactions = () => {
    const now = new Date();
    let cutoffDate: Date;

    if (period === 'week') {
      cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === 'month') {
      cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else {
      cutoffDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
    }

    return transactions.filter((t) => new Date(t.date) >= cutoffDate);
  };

  const filteredTransactions = getFilteredTransactions();

  // Calculate statistics
  const income = filteredTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = filteredTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expense;
  const savingsRate = income > 0 ? ((income - expense) / income) * 100 : 0;

  // Category breakdown for expenses
  const categoryBreakdown = filteredTransactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const sortedCategories = Object.entries(categoryBreakdown)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const maxCategoryAmount = sortedCategories[0]?.[1] || 1;

  // AI-scanned transactions count
  const scannedCount = filteredTransactions.filter((t) => t.isScanned).length;
  const manualCount = filteredTransactions.length - scannedCount;

  // Daily average
  const daysInPeriod = period === 'week' ? 7 : period === 'month' ? 30 : 365;
  const avgDailyExpense = expense / daysInPeriod;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => onNavigate('home')}>
          <MaterialIcons name="arrow-back" size={24} color="#111827" />
        </Pressable>
        <Text style={styles.title}>Analytics</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.periodSelector}>
        {(['week', 'month', 'year'] as Period[]).map((p) => (
          <Pressable
            key={p}
            style={[
              styles.periodButton,
              period === p && styles.periodButtonActive,
            ]}
            onPress={() => setPeriod(p)}
          >
            <Text
              style={[
                styles.periodText,
                period === p && styles.periodTextActive,
              ]}
            >
              {p === 'week' ? 'Week' : p === 'month' ? 'Month' : 'Year'}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Summary Cards */}
        <View style={styles.summaryGrid}>
          <View style={[styles.summaryCard, { backgroundColor: '#10b981' }]}>
            <MaterialIcons name="trending-up" size={24} color="#fff" />
            <Text style={styles.summaryLabel}>Income</Text>
            <Text style={styles.summaryAmount}>${income.toFixed(2)}</Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: '#ef4444' }]}>
            <MaterialIcons name="trending-down" size={24} color="#fff" />
            <Text style={styles.summaryLabel}>Expenses</Text>
            <Text style={styles.summaryAmount}>${expense.toFixed(2)}</Text>
          </View>
        </View>

        {/* Balance Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Net Balance</Text>
            <MaterialIcons
              name={balance >= 0 ? 'check-circle' : 'warning'}
              size={20}
              color={balance >= 0 ? '#10b981' : '#ef4444'}
            />
          </View>
          <Text
            style={[
              styles.balanceAmount,
              { color: balance >= 0 ? '#10b981' : '#ef4444' },
            ]}
          >
            ${Math.abs(balance).toFixed(2)}
          </Text>
          <Text style={styles.balanceLabel}>
            {balance >= 0 ? 'Surplus' : 'Deficit'}
          </Text>
        </View>

        {/* Savings Rate */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Savings Rate</Text>
            <MaterialIcons name="savings" size={20} color="#8b5cf6" />
          </View>
          <Text style={styles.percentageText}>
            {savingsRate.toFixed(1)}%
          </Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(savingsRate, 100)}%` },
              ]}
            />
          </View>
          <Text style={styles.hintText}>
            {savingsRate >= 20
              ? '🎉 Excellent! Keep it up!'
              : savingsRate >= 10
              ? '👍 Good progress!'
              : '💡 Try to save more'}
          </Text>
        </View>

        {/* Daily Average */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Daily Average Spending</Text>
            <MaterialIcons name="calendar-today" size={20} color="#06b6d4" />
          </View>
          <Text style={styles.avgAmount}>${avgDailyExpense.toFixed(2)}</Text>
          <Text style={styles.hintText}>
            per day over the last {period === 'week' ? 'week' : period === 'month' ? 'month' : 'year'}
          </Text>
        </View>

        {/* Top Categories */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Top Expense Categories</Text>
            <MaterialIcons name="pie-chart" size={20} color="#f59e0b" />
          </View>

          {sortedCategories.length === 0 ? (
            <Text style={styles.emptyText}>No expenses recorded yet</Text>
          ) : (
            <View style={styles.categoriesList}>
              {sortedCategories.map(([category, amount]) => {
                const percentage = (amount / expense) * 100;
                const barWidth = (amount / maxCategoryAmount) * 100;

                return (
                  <View key={category} style={styles.categoryRow}>
                    <View style={styles.categoryInfo}>
                      <Text style={styles.categoryName}>{category}</Text>
                      <Text style={styles.categoryAmount}>
                        ${amount.toFixed(2)} ({percentage.toFixed(0)}%)
                      </Text>
                    </View>
                    <View style={styles.categoryBar}>
                      <View
                        style={[
                          styles.categoryBarFill,
                          { width: `${barWidth}%` },
                        ]}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* AI Scanning Stats */}
        {scannedCount > 0 && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>✨ AI Scanning Stats</Text>
              <MaterialIcons name="auto-awesome" size={20} color="#8b5cf6" />
            </View>
            <View style={styles.scanStatsRow}>
              <View style={styles.scanStat}>
                <Text style={styles.scanStatNumber}>{scannedCount}</Text>
                <Text style={styles.scanStatLabel}>AI Scanned</Text>
              </View>
              <View style={styles.scanStat}>
                <Text style={styles.scanStatNumber}>{manualCount}</Text>
                <Text style={styles.scanStatLabel}>Manual</Text>
              </View>
              <View style={styles.scanStat}>
                <Text style={styles.scanStatNumber}>
                  {filteredTransactions.length}
                </Text>
                <Text style={styles.scanStatLabel}>Total</Text>
              </View>
            </View>
          </View>
        )}

        {/* Transaction Count */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Transaction Activity</Text>
          <View style={styles.activityRow}>
            <View style={styles.activityItem}>
              <MaterialIcons name="receipt" size={32} color="#10b981" />
              <Text style={styles.activityNumber}>
                {filteredTransactions.length}
              </Text>
              <Text style={styles.activityLabel}>Total Transactions</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  periodSelector: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#10b981',
  },
  periodText: {
    fontWeight: '600',
    color: '#6b7280',
    fontSize: 14,
  },
  periodTextActive: {
    color: '#fff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  summaryLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    marginTop: 8,
  },
  summaryAmount: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  balanceLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  percentageText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#8b5cf6',
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#8b5cf6',
  },
  hintText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  avgAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#06b6d4',
    marginBottom: 4,
  },
  categoriesList: {
    gap: 16,
  },
  categoryRow: {
    gap: 8,
  },
  categoryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  categoryAmount: {
    fontSize: 14,
    color: '#6b7280',
  },
  categoryBar: {
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    overflow: 'hidden',
  },
  categoryBarFill: {
    height: '100%',
    backgroundColor: '#10b981',
  },
  emptyText: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 14,
  },
  scanStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  scanStat: {
    alignItems: 'center',
  },
  scanStatNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8b5cf6',
  },
  scanStatLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  activityRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
  },
  activityItem: {
    alignItems: 'center',
  },
  activityNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 8,
  },
  activityLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
});

