import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { saveTransaction } from '../storage';
import { TransactionType } from '../types';

interface AddScreenProps {
  onNavigate: (screen: string) => void;
}

const CATEGORIES = [
  { name: 'Shopping', icon: 'shopping-cart', color: '#8b5cf6' },
  { name: 'Housing', icon: 'home', color: '#3b82f6' },
  { name: 'Food', icon: 'restaurant', color: '#f59e0b' },
  { name: 'Transport', icon: 'directions-car', color: '#ef4444' },
  { name: 'Health', icon: 'favorite', color: '#ec4899' },
  { name: 'Entertainment', icon: 'movie', color: '#10b981' },
  { name: 'Work', icon: 'work', color: '#6366f1' },
  { name: 'Salary', icon: 'attach-money', color: '#10b981' },
  { name: 'Investment', icon: 'trending-up', color: '#06b6d4' },
  { name: 'Bonus', icon: 'card-giftcard', color: '#f97316' },
];

export default function AddScreen({ onNavigate }: AddScreenProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = async () => {
    if (!amount || !category) {
      Alert.alert('Error', 'Please enter amount and select category');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    await saveTransaction({
      id: Date.now().toString(),
      amount: parsedAmount,
      type,
      category,
      description: description.trim() || undefined,
      date: new Date().toISOString(),
    });

    setAmount('');
    setCategory('');
    setDescription('');
    onNavigate('home');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => onNavigate('home')}>
          <MaterialIcons name="arrow-back" size={24} color="#111827" />
        </Pressable>
        <Text style={styles.title}>Add Transaction</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.typeSelector}>
          <Pressable
            style={[
              styles.typeButton,
              type === 'expense' && styles.typeButtonActive,
              { backgroundColor: type === 'expense' ? '#ef4444' : '#f3f4f6' },
            ]}
            onPress={() => setType('expense')}
          >
            <Text
              style={[
                styles.typeButtonText,
                { color: type === 'expense' ? '#fff' : '#6b7280' },
              ]}
            >
              Expense
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.typeButton,
              type === 'income' && styles.typeButtonActive,
              { backgroundColor: type === 'income' ? '#10b981' : '#f3f4f6' },
            ]}
            onPress={() => setType('income')}
          >
            <Text
              style={[
                styles.typeButtonText,
                { color: type === 'income' ? '#fff' : '#6b7280' },
              ]}
            >
              Income
            </Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Amount</Text>
          <View style={styles.amountInput}>
            <Text style={styles.currencySymbol}>$</Text>
            <TextInput
              value={amount}
              onChangeText={setAmount}
              placeholder="0.00"
              keyboardType="decimal-pad"
              style={styles.input}
              placeholderTextColor="#9ca3af"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Category</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => (
              <Pressable
                key={cat.name}
                style={[
                  styles.categoryButton,
                  category === cat.name && {
                    backgroundColor: cat.color,
                  },
                  category !== cat.name && styles.categoryButtonInactive,
                ]}
                onPress={() => setCategory(cat.name)}
              >
                <MaterialIcons
                  name={cat.icon as any}
                  size={24}
                  color={category === cat.name ? '#fff' : cat.color}
                />
                <Text
                  style={[
                    styles.categoryText,
                    { color: category === cat.name ? '#fff' : '#6b7280' },
                  ]}
                >
                  {cat.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Description (Optional)</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Add a note..."
            multiline
            numberOfLines={3}
            style={styles.textArea}
            placeholderTextColor="#9ca3af"
            textAlignVertical="top"
          />
        </View>

        <Pressable
          onPress={handleSubmit}
          style={[
            styles.submitButton,
            (!amount || !category) && styles.submitButtonDisabled,
          ]}
          disabled={!amount || !category}
        >
          <Text style={styles.submitButtonText}>Add Transaction</Text>
        </Pressable>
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
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  typeButtonActive: {},
  typeButtonText: {
    fontWeight: '600',
    fontSize: 16,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 8,
  },
  amountInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  currencySymbol: {
    fontSize: 24,
    color: '#111827',
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 24,
    color: '#111827',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    padding: 16,
    width: '30%',
  },
  categoryButtonInactive: {
    backgroundColor: '#f3f4f6',
  },
  categoryText: {
    fontSize: 12,
    marginTop: 8,
    fontWeight: '500',
  },
  textArea: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    fontSize: 16,
    color: '#111827',
    minHeight: 80,
  },
  submitButton: {
    backgroundColor: '#10b981',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  submitButtonDisabled: {
    backgroundColor: '#d1d5db',
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
