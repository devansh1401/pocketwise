import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { getTransactions } from '../storage';
import { getBudgets } from '../budgetStorage';
import { Transaction, Budget } from '../types';

interface HomeScreenProps {
  onNavigate: (screen: string) => void;
}

export default function HomeScreen({ onNavigate }: HomeScreenProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    const [transactionData, budgetData] = await Promise.all([
      getTransactions(),
      getBudgets(),
    ]);
    setTransactions(transactionData);
    setBudgets(budgetData);
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expense;

  // Check for budget alerts
  const getBudgetAlerts = () => {
    const now = new Date();
    const alerts: { budget: Budget; spent: number; percentage: number }[] = [];

    budgets.forEach((budget) => {
      let cutoffDate: Date;
      if (budget.period === 'daily') {
        cutoffDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      } else if (budget.period === 'weekly') {
        cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      } else {
        cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      }

      const spent = transactions
        .filter(
          (t) =>
            t.type === 'expense' &&
            t.category === budget.category &&
            new Date(t.date) >= cutoffDate
        )
        .reduce((sum, t) => sum + t.amount, 0);

      const percentage = (spent / budget.amount) * 100;

      if (percentage >= 80) {
        alerts.push({ budget, spent, percentage });
      }
    });

    return alerts;
  };

  const budgetAlerts = getBudgetAlerts();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.titleRow}>
          <Text style={styles.title}>PocketWise</Text>
          <Text style={styles.subtitle}>✨ AI-Powered Finance</Text>
        </View>

        {/* Quick Action Buttons */}
        <View style={styles.quickActions}>
          <Pressable
            style={styles.quickActionButton}
            onPress={() => onNavigate('analytics')}
          >
            <MaterialIcons name="bar-chart" size={20} color="#8b5cf6" />
            <Text style={styles.quickActionText}>Analytics</Text>
          </Pressable>
          <Pressable
            style={styles.quickActionButton}
            onPress={() => onNavigate('budget')}
          >
            <MaterialIcons name="account-balance-wallet" size={20} color="#10b981" />
            <Text style={styles.quickActionText}>Budgets</Text>
          </Pressable>
          <Pressable
            style={styles.quickActionButton}
            onPress={() => onNavigate('history')}
          >
            <MaterialIcons name="history" size={20} color="#06b6d4" />
            <Text style={styles.quickActionText}>History</Text>
          </Pressable>
        </View>

        {/* Budget Alerts */}
        {budgetAlerts.length > 0 && (
          <View style={styles.alertsSection}>
            {budgetAlerts.map(({ budget, spent, percentage }) => (
              <Pressable
                key={budget.id}
                style={[
                  styles.alertCard,
                  percentage >= 100 && styles.alertCardDanger,
                ]}
                onPress={() => onNavigate('budget')}
              >
                <MaterialIcons
                  name={percentage >= 100 ? 'error' : 'warning'}
                  size={20}
                  color={percentage >= 100 ? '#ef4444' : '#f59e0b'}
                />
                <View style={styles.alertContent}>
                  <Text style={styles.alertTitle}>
                    {percentage >= 100 ? '⚠️ Budget Exceeded' : '⚡ Budget Alert'}
                  </Text>
                  <Text style={styles.alertText}>
                    {budget.category}: ${spent.toFixed(2)} / ${budget.amount.toFixed(2)} ({percentage.toFixed(0)}%)
                  </Text>
                </View>
                <MaterialIcons name="chevron-right" size={20} color="#6b7280" />
              </Pressable>
            ))}
          </View>
        )}

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.balanceAmount}>${balance.toFixed(2)}</Text>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <MaterialIcons name="arrow-downward" size={20} color="#fff" />
              <View style={styles.statText}>
                <Text style={styles.statLabel}>Income</Text>
                <Text style={styles.statAmount}>${income.toFixed(2)}</Text>
              </View>
            </View>

            <View style={styles.stat}>
              <MaterialIcons name="arrow-upward" size={20} color="#fff" />
              <View style={styles.statText}>
                <Text style={styles.statLabel}>Expenses</Text>
                <Text style={styles.statAmount}>${expense.toFixed(2)}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>

          {transactions.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No transactions yet</Text>
              <Text style={styles.emptySubtext}>
                Tap the + button to add your first transaction
              </Text>
            </View>
          ) : (
            <View>
              {transactions.slice(0, 5).map((transaction) => (
                <View key={transaction.id} style={styles.transactionCard}>
                  <View style={styles.transactionLeft}>
                    <View
                      style={[
                        styles.iconCircle,
                        {
                          backgroundColor:
                            transaction.type === 'income' ? '#dcfce7' : '#fee2e2',
                        },
                      ]}
                    >
                      <MaterialIcons
                        name={
                          transaction.type === 'income'
                            ? 'trending-up'
                            : 'trending-down'
                        }
                        size={20}
                        color={transaction.type === 'income' ? '#10b981' : '#ef4444'}
                      />
                    </View>
                    <View>
                      <Text style={styles.transactionCategory}>
                        {transaction.category}
                      </Text>
                      {transaction.description && (
                        <Text style={styles.transactionDesc}>
                          {transaction.description}
                        </Text>
                      )}
                      <Text style={styles.transactionDate}>
                        {new Date(transaction.date).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                  <Text
                    style={[
                      styles.transactionAmount,
                      {
                        color: transaction.type === 'income' ? '#10b981' : '#ef4444',
                      },
                    ]}
                  >
                    {transaction.type === 'income' ? '+' : '-'}$
                    {transaction.amount.toFixed(2)}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <Pressable style={styles.fab} onPress={() => onNavigate('add')}>
        <MaterialIcons name="add" size={28} color="#fff" />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  titleRow: {
    paddingHorizontal: 16,
    paddingTop: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  quickActionButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  quickActionText: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '500',
  },
  alertsSection: {
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    borderRadius: 12,
    padding: 12,
    gap: 12,
  },
  alertCardDanger: {
    backgroundColor: '#fee2e2',
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  alertText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  balanceCard: {
    backgroundColor: '#10b981',
    marginHorizontal: 16,
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
  },
  balanceLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    marginBottom: 8,
  },
  balanceAmount: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    padding: 12,
    flex: 1,
    marginHorizontal: 4,
  },
  statText: {
    marginLeft: 8,
  },
  statLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
  },
  statAmount: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  emptyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    color: '#6b7280',
    textAlign: 'center',
  },
  emptySubtext: {
    color: '#9ca3af',
    textAlign: 'center',
    fontSize: 14,
    marginTop: 4,
  },
  transactionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  transactionCategory: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  transactionDesc: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  transactionDate: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#10b981',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});
