import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  RefreshControl,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { getBudgets, saveBudget, deleteBudget } from '../budgetStorage';
import { getTransactions } from '../storage';
import { Budget, Transaction } from '../types';

interface BudgetScreenProps {
  onNavigate: (screen: string) => void;
}

const CATEGORIES = [
  'Shopping',
  'Housing',
  'Food',
  'Transport',
  'Health',
  'Entertainment',
  'Work',
];

export default function BudgetScreen({ onNavigate }: BudgetScreenProps) {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [selectedCategory, setSelectedCategory] = useState('');
  const [limit, setLimit] = useState('');
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly');

  const loadData = async () => {
    const [budgetData, transactionData] = await Promise.all([
      getBudgets(),
      getTransactions(),
    ]);
    setBudgets(budgetData);
    setTransactions(transactionData);
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const calculateSpending = (budget: Budget): number => {
    const now = new Date();
    let cutoffDate: Date;

    if (budget.period === 'daily') {
      cutoffDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (budget.period === 'weekly') {
      cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else {
      cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    return transactions
      .filter(
        (t) =>
          t.type === 'expense' &&
          t.category === budget.category &&
          new Date(t.date) >= cutoffDate
      )
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const handleAddBudget = async () => {
    if (!selectedCategory || !limit) {
      Alert.alert('Error', 'Please select category and enter limit');
      return;
    }

    const parsedLimit = parseFloat(limit);
    if (isNaN(parsedLimit) || parsedLimit <= 0) {
      Alert.alert('Error', 'Please enter a valid limit amount');
      return;
    }

    // Check if budget already exists for this category
    const existingBudget = budgets.find((b) => b.category === selectedCategory);
    if (existingBudget) {
      Alert.alert(
        'Budget Exists',
        'A budget already exists for this category. It will be replaced.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Replace',
            onPress: async () => {
              await saveBudgetData();
            },
          },
        ]
      );
    } else {
      await saveBudgetData();
    }
  };

  const saveBudgetData = async () => {
    const newBudget: Budget = {
      id: Date.now().toString(),
      category: selectedCategory,
      amount: parseFloat(limit),
      period,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    await saveBudget(newBudget);
    await loadData();

    // Reset form
    setSelectedCategory('');
    setLimit('');
    setPeriod('monthly');
    setShowAddModal(false);
  };

  const handleDeleteBudget = (budget: Budget) => {
    Alert.alert(
      'Delete Budget',
      `Delete budget for ${budget.category}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteBudget(budget.id);
            await loadData();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => onNavigate('home')}>
          <MaterialIcons name="arrow-back" size={24} color="#111827" />
        </Pressable>
        <Text style={styles.title}>Budgets</Text>
        <Pressable onPress={() => setShowAddModal(true)}>
          <MaterialIcons name="add" size={24} color="#10b981" />
        </Pressable>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {budgets.length === 0 ? (
          <View style={styles.emptyCard}>
            <MaterialIcons name="account-balance-wallet" size={48} color="#d1d5db" />
            <Text style={styles.emptyText}>No budgets set yet</Text>
            <Text style={styles.emptySubtext}>
              Set spending limits to track your expenses
            </Text>
            <Pressable
              style={styles.addButton}
              onPress={() => setShowAddModal(true)}
            >
              <Text style={styles.addButtonText}>Create Budget</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.budgetsList}>
            {budgets.map((budget) => {
              const spent = calculateSpending(budget);
              const percentage = (spent / budget.amount) * 100;
              const isOverBudget = spent > budget.amount;
              const isWarning = percentage >= 80 && !isOverBudget;

              return (
                <View key={budget.id} style={styles.budgetCard}>
                  <View style={styles.budgetHeader}>
                    <View>
                      <Text style={styles.budgetCategory}>{budget.category}</Text>
                      <Text style={styles.budgetPeriod}>
                        {budget.period.charAt(0).toUpperCase() + budget.period.slice(1)} Budget
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => handleDeleteBudget(budget)}
                      style={styles.deleteButton}
                    >
                      <MaterialIcons name="delete" size={20} color="#ef4444" />
                    </Pressable>
                  </View>

                  <View style={styles.budgetAmounts}>
                    <View>
                      <Text style={styles.spentLabel}>Spent</Text>
                      <Text
                        style={[
                          styles.spentAmount,
                          isOverBudget && styles.overBudgetText,
                        ]}
                      >
                        ${spent.toFixed(2)}
                      </Text>
                    </View>
                    <View style={styles.dividerVertical} />
                    <View>
                      <Text style={styles.limitLabel}>Limit</Text>
                      <Text style={styles.limitAmount}>
                        ${budget.amount.toFixed(2)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.progressBarContainer}>
                    <View
                      style={[
                        styles.progressBar,
                        isOverBudget && styles.progressBarOver,
                        isWarning && styles.progressBarWarning,
                      ]}
                    >
                      <View
                        style={[
                          styles.progressBarFill,
                          {
                            width: `${Math.min(percentage, 100)}%`,
                            backgroundColor: isOverBudget
                              ? '#ef4444'
                              : isWarning
                              ? '#f59e0b'
                              : '#10b981',
                          },
                        ]}
                      />
                    </View>
                    <Text
                      style={[
                        styles.percentageText,
                        isOverBudget && styles.overBudgetText,
                      ]}
                    >
                      {percentage.toFixed(0)}%
                    </Text>
                  </View>

                  {isOverBudget && (
                    <View style={styles.alertBox}>
                      <MaterialIcons name="warning" size={16} color="#ef4444" />
                      <Text style={styles.alertText}>
                        Over budget by ${(spent - budget.amount).toFixed(2)}
                      </Text>
                    </View>
                  )}

                  {isWarning && !isOverBudget && (
                    <View style={styles.warningBox}>
                      <MaterialIcons name="info" size={16} color="#f59e0b" />
                      <Text style={styles.warningText}>
                        ${(budget.amount - spent).toFixed(2)} remaining
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Add Budget Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Budget</Text>
              <Pressable onPress={() => setShowAddModal(false)}>
                <MaterialIcons name="close" size={24} color="#6b7280" />
              </Pressable>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.label}>Category</Text>
              <View style={styles.categoryPicker}>
                {CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat}
                    style={[
                      styles.categoryChip,
                      selectedCategory === cat && styles.categoryChipSelected,
                    ]}
                    onPress={() => setSelectedCategory(cat)}
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        selectedCategory === cat && styles.categoryChipTextSelected,
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Budget Limit</Text>
              <View style={styles.amountInput}>
                <Text style={styles.currencySymbol}>$</Text>
                <TextInput
                  value={limit}
                  onChangeText={setLimit}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  style={styles.input}
                  placeholderTextColor="#9ca3af"
                />
              </View>

              <Text style={styles.label}>Period</Text>
              <View style={styles.periodSelector}>
                {(['daily', 'weekly', 'monthly'] as const).map((p) => (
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
                        styles.periodButtonText,
                        period === p && styles.periodButtonTextActive,
                      ]}
                    >
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Pressable
                style={[
                  styles.submitButton,
                  (!selectedCategory || !limit) && styles.submitButtonDisabled,
                ]}
                onPress={handleAddBudget}
                disabled={!selectedCategory || !limit}
              >
                <Text style={styles.submitButtonText}>Create Budget</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  emptyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginTop: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 8,
  },
  addButton: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginTop: 16,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  budgetsList: {
    gap: 12,
    paddingVertical: 8,
  },
  budgetCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  budgetCategory: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  budgetPeriod: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  deleteButton: {
    padding: 4,
  },
  budgetAmounts: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  dividerVertical: {
    width: 1,
    backgroundColor: '#e5e7eb',
  },
  spentLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  spentAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 4,
    textAlign: 'center',
  },
  overBudgetText: {
    color: '#ef4444',
  },
  limitLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  limitAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 4,
    textAlign: 'center',
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarOver: {
    backgroundColor: '#fee2e2',
  },
  progressBarWarning: {
    backgroundColor: '#fef3c7',
  },
  progressBarFill: {
    height: '100%',
  },
  percentageText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    minWidth: 40,
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    borderRadius: 8,
    padding: 8,
    marginTop: 12,
    gap: 8,
  },
  alertText: {
    fontSize: 12,
    color: '#ef4444',
    fontWeight: '500',
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    borderRadius: 8,
    padding: 8,
    marginTop: 12,
    gap: 8,
  },
  warningText: {
    fontSize: 12,
    color: '#f59e0b',
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  modalBody: {
    padding: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 8,
    marginTop: 16,
  },
  categoryPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
  },
  categoryChipSelected: {
    backgroundColor: '#10b981',
  },
  categoryChipText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  categoryChipTextSelected: {
    color: '#fff',
  },
  amountInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  currencySymbol: {
    fontSize: 20,
    color: '#111827',
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 20,
    color: '#111827',
  },
  periodSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#10b981',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  periodButtonTextActive: {
    color: '#fff',
  },
  submitButton: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  submitButtonDisabled: {
    backgroundColor: '#d1d5db',
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

