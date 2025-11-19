# PocketWise Setup Guide 🚀

Quick guide to get PocketWise up and running with AI bill scanning!

---

## Step 1: Install Dependencies

```bash
npm install
```

This installs all required packages including:
- React Native & Expo
- Gemini AI SDK
- Camera & Image Picker
- File System utilities

---

## Step 2: Get Your Free Gemini API Key

### Option A: Quick Method
1. Visit: https://aistudio.google.com/app/apikey
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the key (looks like: `AIzaSy...`)

### Option B: Detailed Steps
1. Go to [Google AI Studio](https://aistudio.google.com)
2. Click on **"Get API key"** in the top right
3. Select **"Create API key in new project"**
4. Copy your key immediately (you won't see it again!)

> **Note:** The free tier is generous and perfect for personal use. No credit card required!

---

## Step 3: Add API Key to Config

Open `config.ts` and replace the placeholder:

```typescript
// Before
export const GEMINI_API_KEY = 'YOUR_GEMINI_API_KEY_HERE';

// After
export const GEMINI_API_KEY = 'AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX';
```

**⚠️ Important:** Never commit your API key to public repositories!

---

## Step 4: Start the App

```bash
npm start
```

You'll see a QR code in your terminal.

---

## Step 5: Run on Your Device

### On Your Phone (Easiest)

**For iOS:**
1. Install **Expo Go** from App Store
2. Open Camera app
3. Scan the QR code
4. App opens in Expo Go!

**For Android:**
1. Install **Expo Go** from Play Store
2. Open Expo Go app
3. Scan the QR code from the app
4. App loads!

### On Web Browser

```bash
npm start
# Press 'w' when prompted
```

> Note: Camera features work best on actual devices

### On Simulators/Emulators

**iOS Simulator:**
```bash
npm run ios
```

**Android Emulator:**
```bash
npm run android
```

---

## Step 6: Test AI Bill Scanning

1. Open the app
2. Tap the **green "+" button** on home screen
3. Tap **"Scan Bill / Receipt"**
4. Choose **"Take Photo"** or **"Choose from Library"**
5. Snap a photo of a bill/receipt
6. Watch the magic! ✨

The app will:
- Extract the total amount
- Detect the merchant name
- Suggest a category
- Pre-fill the form

---

## 🎉 You're All Set!

Your PocketWise app is now fully functional with AI powers!

---

## Troubleshooting

### "API Key Not Configured" Error
- Make sure you saved `config.ts` after adding your key
- Restart the development server (`npm start`)
- Check that the key is wrapped in quotes

### Camera Not Working
- Grant camera permissions when prompted
- On iOS: Settings → Privacy → Camera → Expo Go
- On Android: Settings → Apps → Expo Go → Permissions

### App Won't Start
```bash
# Clear cache and restart
npm start -- --reset-cache
```

### Still Having Issues?
- Check that Node.js is version 20+
- Run `npm install` again
- Delete `node_modules` and reinstall:
  ```bash
  rm -rf node_modules
  npm install
  ```

---

## Next Steps

### Try These Features:

1. **Add a Transaction Manually**
   - Tap + button
   - Select category
   - Enter amount
   - Save!

2. **Set a Budget**
   - Go to Budgets from home screen
   - Tap + icon
   - Choose category and limit
   - Track your spending!

3. **View Analytics**
   - Tap Analytics on home screen
   - See beautiful charts
   - Track savings rate

4. **Export Your Data**
   - Go to History
   - Tap download icon
   - Export to CSV or share summary

---

## Tips for Best Results

### Bill Scanning:
- ✅ Good lighting is key
- ✅ Focus on the total amount section
- ✅ Hold camera steady
- ✅ Use clear, recent receipts
- ❌ Avoid blurry or crumpled bills
- ❌ Don't scan handwritten notes

### General Usage:
- Pull down to refresh any screen
- Swipe left to delete transactions
- Use search to find specific transactions
- Set realistic budgets based on past spending

---

## Need Help?

- 📖 Read the full [README.md](README.md)
- 🐛 Report issues on GitHub
- 💡 Check troubleshooting section above

---

**Happy tracking! 💰✨**

