import { GoogleGenAI } from '@google/genai';
import { GEMINI_API_KEY } from '../config';
import { readAsStringAsync } from 'expo-file-system/legacy';

/**
 * SIMPLE Gemini AI Service for Bill Scanning
 */
class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  }

  /**
   * Convert image to base64 - WORKS ON MOBILE
   */
  private async imageToBase64(imageUri: string): Promise<string> {
    try {
      const base64 = await readAsStringAsync(imageUri, {
        encoding: 'base64',
      });
      return base64;
    } catch (error) {
      console.error('Image error:', error);
      throw new Error('Could not read image');
    }
  }

  /**
   * Scan bill - extract amount and merchant
   */
  async analyzeBillImage(imageUri: string): Promise<{
    amount: number | null;
    merchant: string | null;
    rawText: string;
  }> {
    try {
      const base64Image = await this.imageToBase64(imageUri);

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Look at this bill/receipt. Tell me:
1. Total amount (number only)
2. Store name

Format:
Amount: [number]
Merchant: [name]`
              },
              {
                inlineData: {
                  mimeType: 'image/jpeg',
                  data: base64Image
                }
              }
            ]
          }
        ]
      });

      const text = response.text || '';

      // Extract amount and merchant
      const amountMatch = text.match(/Amount:\s*([\d.]+)/i);
      const merchantMatch = text.match(/Merchant:\s*([^\n\r]+)/i);

      let amount = null;
      let merchant = null;

      if (amountMatch) {
        const parsed = parseFloat(amountMatch[1]);
        if (!isNaN(parsed) && parsed > 0 && parsed < 100000) {
          amount = parsed;
        }
      }

      if (merchantMatch) {
        merchant = merchantMatch[1].trim().replace(/^[-•*]\s*/, '');
        if (merchant.length < 3 || merchant.length > 50) {
          merchant = null;
        }
      }

      return { amount, merchant, rawText: text };

    } catch (error: any) {
      console.error('Scan error:', error);
      throw new Error(error.message || 'Failed to scan');
    }
  }

  /**
   * Simple category suggestion
   */
  suggestCategory(merchant: string): string {
    const name = merchant.toLowerCase();
    if (name.includes('starbucks') || name.includes('coffee') || name.includes('mcdonald')) return 'Food';
    if (name.includes('uber') || name.includes('lyft') || name.includes('taxi')) return 'Transport';
    if (name.includes('walmart') || name.includes('target') || name.includes('amazon')) return 'Shopping';
    if (name.includes('cvs') || name.includes('walgreen') || name.includes('pharmacy')) return 'Health';
    if (name.includes('netflix') || name.includes('movie') || name.includes('cinema')) return 'Entertainment';
    return 'Shopping';
  }
}

export const geminiService = new GeminiService();
