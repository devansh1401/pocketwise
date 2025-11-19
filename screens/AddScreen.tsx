import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { saveTransaction } from '../storage';
import { TransactionType } from '../types';
import { geminiService } from '../services/geminiService';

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
  const [merchant, setMerchant] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scannedImageUri, setScannedImageUri] = useState<string | null>(null);

  /**
   * Request camera permissions and launch camera
   */
  const handleCameraCapture = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Camera permission is needed to scan bills'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
        aspect: [4, 3],
      });

      if (!result.canceled && result.assets[0]) {
        await processBillImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('Error', 'Failed to open camera');
    }
  };

  /**
   * Launch image picker to select existing photo
   */
  const handleImagePicker = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Photo library permission is needed to select images'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
        aspect: [4, 3],
      });

      if (!result.canceled && result.assets[0]) {
        await processBillImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to select image');
    }
  };

  /**
   * Process bill image using AI
   */
  const processBillImage = async (imageUri: string) => {
    setIsScanning(true);
    setScannedImageUri(imageUri);

    try {
      const result = await geminiService.analyzeBillImage(imageUri);

      if (result.amount) {
        setAmount(result.amount.toString());
        setType('expense'); // Bills are typically expenses
      }

      if (result.merchant) {
        setMerchant(result.merchant);
        setDescription(result.merchant);

        // Simple category suggestion based on merchant name
        const suggestedCategory = geminiService.suggestCategory(result.merchant);
        setCategory(suggestedCategory);
      }

      if (!result.amount && !result.merchant) {
        Alert.alert(
          'Scan Result',
          'Could not extract information from the image. Please enter manually.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Scan Successful! ✨',
          `${result.amount ? `Amount: $${result.amount}\n` : ''}${
            result.merchant ? `Merchant: ${result.merchant}\n` : ''
          }Please review and edit if needed.`,
          [{ text: 'OK' }]
        );
      }
    } catch (error: any) {
      console.error('Bill processing error:', error);
      Alert.alert(
        'Scan Failed',
        error.message || 'Failed to process bill image. Please enter manually.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsScanning(false);
    }
  };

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
      merchant: merchant.trim() || undefined,
      date: new Date().toISOString(),
      isScanned: !!scannedImageUri,
      imageUri: scannedImageUri || undefined,
    });

    // Reset form
    setAmount('');
    setCategory('');
    setDescription('');
    setMerchant('');
    setScannedImageUri(null);
    onNavigate('home');
  };

  const showScanOptions = () => {
    Alert.alert('Scan Bill', 'Choose an option', [
      { text: 'Take Photo', onPress: handleCameraCapture },
      { text: 'Choose from Library', onPress: handleImagePicker },
      { text: 'Cancel', style: 'cancel' },
    ]);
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
        {/* AI Bill Scanner Section */}
        <View style={styles.scanSection}>
          <Text style={styles.scanTitle}>✨ Scan a Bill with AI</Text>
          <Pressable
            style={styles.scanButton}
            onPress={showScanOptions}
            disabled={isScanning}
          >
            {isScanning ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <MaterialIcons name="camera-alt" size={24} color="#fff" />
                <Text style={styles.scanButtonText}>Scan Bill / Receipt</Text>
              </>
            )}
          </Pressable>
          {scannedImageUri && (
            <View style={styles.imagePreview}>
              <Image source={{ uri: scannedImageUri }} style={styles.previewImage} />
              <Pressable
                style={styles.removeImageButton}
                onPress={() => setScannedImageUri(null)}
              >
                <MaterialIcons name="close" size={20} color="#fff" />
              </Pressable>
            </View>
          )}
          <Text style={styles.scanHint}>
            Or enter manually below
          </Text>
        </View>

        <View style={styles.divider} />

        {/* Manual Entry Section */}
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

        {merchant ? (
          <View style={styles.section}>
            <Text style={styles.label}>Merchant</Text>
            <TextInput
              value={merchant}
              onChangeText={setMerchant}
              placeholder="Store or merchant name"
              style={styles.textInput}
              placeholderTextColor="#9ca3af"
            />
          </View>
        ) : null}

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
  scanSection: {
    marginBottom: 16,
    alignItems: 'center',
  },
  scanTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
  },
  scanButton: {
    backgroundColor: '#8b5cf6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    gap: 8,
    width: '100%',
    maxWidth: 300,
  },
  scanButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  scanHint: {
    marginTop: 12,
    color: '#6b7280',
    fontSize: 14,
    textAlign: 'center',
  },
  imagePreview: {
    marginTop: 16,
    position: 'relative',
    width: 200,
    height: 150,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 24,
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
  textInput: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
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
