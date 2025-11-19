import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { getTransactions, deleteTransaction } from '../storage';
import { Transaction } from '../types';
import { exportTransactionsToCSV, shareSummary } from '../utils/exportService';

interface HistoryScreenProps {
  onNavigate: (screen: string) => void;
}

type FilterType = 'all' | 'today' | 'week' | 'month';

export default function HistoryScreen({ onNavigate }: HistoryScreenProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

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

  const handleDelete = (id: string, category: string) => {
    Alert.alert(
      'Delete Transaction',
      `Delete ${category}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteTransaction(id);
            await loadData();
          },
        },
      ]
    );
  };

  const showExportOptions = () => {
    const filtered = getFilteredAndSearchedTransactions();
    
    Alert.alert('Export Data', 'Choose an option', [
      {
        text: 'Export to CSV',
        onPress: () => exportTransactionsToCSV(filtered),
      },
      {
        text: 'Share Summary',
        onPress: () => shareSummary(filtered),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const getFilteredTransactions = () => {
    const now = new Date();
    let cutoffDate: Date | null = null;

    if (filter === 'today') {
      cutoffDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (filter === 'week') {
      cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (filter === 'month') {
      cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    let filtered = cutoffDate
      ? transactions.filter((t) => new Date(t.date) >= cutoffDate!)
      : transactions;

    // Apply category filter
    if (selectedCategory) {
      filtered = filtered.filter((t) => t.category === selectedCategory);
    }

    return filtered;
  };

  const getFilteredAndSearchedTransactions = () => {
    let filtered = getFilteredTransactions();

    // Apply search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.category.toLowerCase().includes(query) ||
          t.description?.toLowerCase().includes(query) ||
          t.merchant?.toLowerCase().includes(query) ||
          t.amount.toString().includes(query)
      );
    }

    return filtered;
  };

  const groupByDate = (transactions: Transaction[]) => {
    const groups: Record<string, Transaction[]> = {};
    transactions.forEach((t) => {
      const date = new Date(t.date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      if (!groups[date]) groups[date] = [];
      groups[date].push(t);
    });
    return groups;
  };

  const filteredTransactions = getFilteredAndSearchedTransactions();
  const groupedTransactions = groupByDate(filteredTransactions);

  // Get unique categories for filter
  const allCategories = Array.from(new Set(transactions.map((t) => t.category)));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => onNavigate('home')}>
          <MaterialIcons name="arrow-back" size={24} color="#111827" />
        </Pressable>
        <Text style={styles.title}>History</Text>
        <Pressable onPress={showExportOptions}>
          <MaterialIcons name="file-download" size={24} color="#10b981" />
        </Pressable>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <MaterialIcons name="search" size={20} color="#6b7280" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search transactions..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#9ca3af"
        />
        {searchQuery ? (
          <Pressable onPress={() => setSearchQuery('')}>
            <MaterialIcons name="close" size={20} color="#6b7280" />
          </Pressable>
        ) : null}
      </View>

      {/* Time Filter */}
      <View style={styles.filterRow}>
        {(['all', 'today', 'week', 'month'] as FilterType[]).map((f) => (
          <Pressable
            key={f}
            style={[
              styles.filterButton,
              filter === f && styles.filterButtonActive,
            ]}
            onPress={() => setFilter(f)}
          >
            <Text
              style={[
                styles.filterText,
                filter === f && styles.filterTextActive,
              ]}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Category Filter */}
      {allCategories.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryFilterContainer}
          contentContainerStyle={styles.categoryFilterContent}
        >
          <Pressable
            style={[
              styles.categoryFilterButton,
              !selectedCategory && styles.categoryFilterButtonActive,
            ]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text
              style={[
                styles.categoryFilterText,
                !selectedCategory && styles.categoryFilterTextActive,
              ]}
            >
              All Categories
            </Text>
          </Pressable>
          {allCategories.map((cat) => (
            <Pressable
              key={cat}
              style={[
                styles.categoryFilterButton,
                selectedCategory === cat && styles.categoryFilterButtonActive,
              ]}
              onPress={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
            >
              <Text
                style={[
                  styles.categoryFilterText,
                  selectedCategory === cat && styles.categoryFilterTextActive,
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      )}

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {Object.keys(groupedTransactions).length === 0 ? (
          <View style={styles.emptyCard}>
            <MaterialIcons name="search-off" size={48} color="#d1d5db" />
            <Text style={styles.emptyText}>
              {searchQuery || selectedCategory
                ? 'No transactions match your search'
                : 'No transactions found'}
            </Text>
            {(searchQuery || selectedCategory) && (
              <Pressable
                style={styles.clearButton}
                onPress={() => {
                  setSearchQuery('');
                  setSelectedCategory(null);
                }}
              >
                <Text style={styles.clearButtonText}>Clear Filters</Text>
              </Pressable>
            )}
          </View>
        ) : (
          <>
            {/* Results Summary */}
            <View style={styles.summaryBanner}>
              <Text style={styles.summaryText}>
                Found {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}
              </Text>
            </View>

            {Object.entries(groupedTransactions).map(([date, items]) => (
              <View key={date} style={styles.dateGroup}>
                <Text style={styles.dateLabel}>{date}</Text>
                <View style={styles.transactionsList}>
                  {items.map((transaction) => (
                    <View key={transaction.id} style={styles.transactionCard}>
                      <View style={styles.transactionLeft}>
                        <View
                          style={[
                            styles.iconCircle,
                            {
                              backgroundColor:
                                transaction.type === 'income'
                                  ? '#dcfce7'
                                  : '#fee2e2',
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
                            color={
                              transaction.type === 'income' ? '#10b981' : '#ef4444'
                            }
                          />
                        </View>
                        <View style={styles.transactionInfo}>
                          <View style={styles.categoryRow}>
                            <Text style={styles.transactionCategory}>
                              {transaction.category}
                            </Text>
                            {transaction.isScanned && (
                              <View style={styles.scannedBadge}>
                                <MaterialIcons name="auto-awesome" size={12} color="#8b5cf6" />
                                <Text style={styles.scannedText}>AI</Text>
                              </View>
                            )}
                          </View>
                          {transaction.description && (
                            <Text style={styles.transactionDesc}>
                              {transaction.description}
                            </Text>
                          )}
                          {transaction.merchant && (
                            <Text style={styles.transactionMerchant}>
                              📍 {transaction.merchant}
                            </Text>
                          )}
                        </View>
                      </View>
                      <View style={styles.transactionRight}>
                        <Text
                          style={[
                            styles.transactionAmount,
                            {
                              color:
                                transaction.type === 'income'
                                  ? '#10b981'
                                  : '#ef4444',
                            },
                          ]}
                        >
                          {transaction.type === 'income' ? '+' : '-'}$
                          {transaction.amount.toFixed(2)}
                        </Text>
                        <Pressable
                          onPress={() =>
                            handleDelete(transaction.id, transaction.category)
                          }
                          style={styles.deleteButton}
                        >
                          <MaterialIcons name="delete" size={20} color="#ef4444" />
                        </Pressable>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </>
        )}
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
  },
  filterButtonActive: {
    backgroundColor: '#10b981',
  },
  filterText: {
    fontWeight: '500',
    color: '#6b7280',
  },
  filterTextActive: {
    color: '#fff',
  },
  categoryFilterContainer: {
    marginBottom: 12,
  },
  categoryFilterContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryFilterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f3f4f6',
    marginRight: 8,
  },
  categoryFilterButtonActive: {
    backgroundColor: '#8b5cf6',
  },
  categoryFilterText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6b7280',
  },
  categoryFilterTextActive: {
    color: '#fff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  summaryBanner: {
    backgroundColor: '#e0f2fe',
    borderRadius: 8,
    padding: 8,
    marginBottom: 12,
  },
  summaryText: {
    fontSize: 12,
    color: '#0369a1',
    textAlign: 'center',
    fontWeight: '500',
  },
  emptyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginTop: 32,
  },
  emptyText: {
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 16,
    fontSize: 16,
  },
  clearButton: {
    marginTop: 16,
    backgroundColor: '#10b981',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  clearButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  dateGroup: {
    marginBottom: 24,
  },
  dateLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 12,
  },
  transactionsList: {
    gap: 8,
  },
  transactionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  transactionInfo: {
    flex: 1,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  transactionCategory: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  scannedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3e8ff',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    gap: 2,
  },
  scannedText: {
    fontSize: 10,
    color: '#8b5cf6',
    fontWeight: '600',
  },
  transactionDesc: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  transactionMerchant: {
    fontSize: 12,
    color: '#8b5cf6',
    marginTop: 2,
  },
  transactionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  deleteButton: {
    padding: 8,
  },
});
