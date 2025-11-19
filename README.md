# PocketWise ✨

**AI-Powered Finance Tracker** - Your smart companion for managing personal finances

A modern, feature-rich finance tracking app built with React Native & Expo, now enhanced with AI capabilities for intelligent bill scanning and financial insights.

---

## 🌟 Features

### 🤖 AI-Powered Bill Scanning
- **Scan bills & receipts** with your camera or photo library
- **Automatic amount extraction** using Google Gemini AI
- **Merchant detection** and smart categorization
- Visual indicators for AI-scanned transactions

### 💰 Core Finance Tracking
- Track **income** and **expenses** with custom categories
- View **real-time balance** and financial stats
- **Local storage** - all data stays on your device (privacy-first)
- Beautiful, modern UI with smooth animations

### 📊 Advanced Analytics
- **Visual charts** showing spending patterns
- **Category breakdown** with percentage distribution
- **Savings rate** calculator with progress indicators
- **Daily/weekly/monthly** spending averages
- AI scanning statistics

### 🎯 Budget Management
- Set **spending limits** per category
- **Real-time budget tracking** with visual progress bars
- **Smart alerts** when approaching or exceeding budgets (80%+ warning)
- Daily, weekly, or monthly budget periods
- Budget overview on home screen

### 🔍 Smart Search & Filters
- **Full-text search** across transactions
- Filter by **date range** (today, week, month, all)
- Filter by **category**
- View **AI-scanned** vs manual entries
- Group transactions by date

### 📤 Data Export
- Export transactions to **CSV** format
- **Share financial summaries** with formatted text
- Include all transaction details (amount, category, merchant, etc.)
- Easy data backup and analysis

### 📱 User Experience
- **Pull-to-refresh** on all screens
- **Offline-first** - works without internet (except AI features)
- Fast and responsive
- Clean, intuitive interface
- No sign-up required

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v20+)
- npm or yarn
- Expo Go app on your phone (optional, for testing)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd pocketwise

# Install dependencies
npm install

# Start the development server
npm start
```

### 🔑 Setting Up Gemini AI (Required for Bill Scanning)

1. **Get a free API key:**
   - Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Sign in with your Google account
   - Click "Create API Key"
   - Copy your key

2. **Add to config:**
   - Open `config.ts`
   - Replace `'YOUR_GEMINI_API_KEY_HERE'` with your actual API key:
   
   ```typescript
   export const GEMINI_API_KEY = 'your-actual-api-key-here';
   ```

3. **That's it!** Bill scanning will now work 🎉

> **Note:** The Gemini API has a generous free tier. No credit card required for basic usage.

---

## 📱 Testing the App

### On Your Phone (Recommended)

1. Install **Expo Go** from App Store (iOS) or Play Store (Android)
2. Run `npm start` in terminal
3. Scan the QR code:
   - **iOS**: Use Camera app
   - **Android**: Use Expo Go app
4. App loads on your phone!

### On Web Browser

```bash
npm start
# Press 'w' to open in browser
```

> Note: Camera features work better on actual devices

### On iOS Simulator

```bash
npm run ios
```

### On Android Emulator

```bash
npm run android
```

---

## 📂 Project Structure

```
pocketwise/
├── screens/              # All app screens
│   ├── HomeScreen.tsx        # Dashboard with balance & alerts
│   ├── AddScreen.tsx         # Add transactions + AI bill scanner
│   ├── HistoryScreen.tsx     # Transaction history + search
│   ├── AnalyticsScreen.tsx   # Charts and insights
│   └── BudgetScreen.tsx      # Budget management
│
├── services/             # Business logic
│   └── geminiService.ts      # AI integration for bill scanning
│
├── utils/                # Utility functions
│   └── exportService.ts      # CSV export & sharing
│
├── storage.ts            # Transaction data persistence
├── budgetStorage.ts      # Budget data persistence
├── types.ts              # TypeScript interfaces
├── config.ts             # Configuration (API keys)
└── App.tsx               # Main app component
```

---

## 🎨 Screenshots

### Home Screen
- Real-time balance display
- Income/expense summary cards
- Budget alerts when overspending
- Quick access to all features
- Recent transactions list

### AI Bill Scanner
- Camera integration for live scanning
- Photo library support
- Automatic amount extraction
- Merchant name detection
- Smart category suggestions

### Analytics Dashboard
- Visual spending breakdown by category
- Savings rate with progress bar
- Daily average spending
- Period selector (week/month/year)
- AI scanning statistics

### Budget Manager
- Set limits per category
- Visual progress indicators
- Color-coded alerts (green → yellow → red)
- Track remaining budget
- Easy budget creation & deletion

### Transaction History
- Search by keyword, amount, or merchant
- Filter by date and category
- AI-scanned transaction badges
- Swipe to delete
- Export data to CSV

---

## 🛠 Tech Stack

- **React Native** - Cross-platform mobile framework
- **Expo** - Development tooling & build system
- **TypeScript** - Type safety
- **AsyncStorage** - Local data persistence
- **Google Gemini AI** - Bill scanning & OCR
- **Expo Camera** - Camera access
- **Expo Image Picker** - Photo library access
- **Expo File System** - File operations for export

---

## 🔒 Privacy & Security

- ✅ **All data stored locally** on your device
- ✅ **No backend servers** - your data never leaves your phone
- ✅ **No sign-up required** - completely anonymous
- ✅ **No analytics or tracking**
- ⚠️ AI features require internet (Gemini API calls)
- ⚠️ Images sent to Gemini for processing (not stored by Google)

---

## 💡 Usage Tips

### Bill Scanning Best Practices
- Take photos in **good lighting**
- Ensure the **total amount is clearly visible**
- Include the **merchant name** if possible
- Hold camera steady for clear image
- Review extracted data before saving

### Budget Management
- Start with **realistic limits** based on past spending
- Use **monthly budgets** for most categories
- Set **daily budgets** for small frequent expenses (coffee, snacks)
- Enable **alerts at 80%** to stay on track

### Data Export
- Export **monthly** for record keeping
- Use CSV for spreadsheet analysis (Excel, Google Sheets)
- Share summaries for accountability

---

## 🎯 Roadmap / Future Features

- [ ] Recurring transactions
- [ ] Multiple currency support
- [ ] Dark mode
- [ ] Data backup to cloud (optional)
- [ ] Receipt image storage
- [ ] AI-powered spending insights & recommendations
- [ ] Bill splitting
- [ ] Custom categories
- [ ] Monthly reports with PDF export

---

## 🐛 Troubleshooting

### Bill Scanning Not Working
1. Check that you've added your Gemini API key in `config.ts`
2. Ensure you have internet connection
3. Grant camera permissions when prompted
4. Try taking clearer photos with better lighting

### Transactions Not Saving
1. Check AsyncStorage permissions
2. Try restarting the app
3. Clear app data and restart (last resort)

### App Crashes
1. Run `npm install` to ensure dependencies are up to date
2. Clear Metro bundler cache: `npm start -- --reset-cache`
3. Check console for error messages

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the MIT License.

---

## 🙏 Acknowledgments

- **Google Gemini AI** for powerful image analysis
- **Expo** for excellent development tools
- **React Native** community for amazing libraries
- All contributors and users!

---

## 📞 Support

Having issues? Want to suggest a feature?

- Open an issue on GitHub
- Check existing issues for solutions
- Review the troubleshooting section

---

## ⭐ Show Your Support

If you find PocketWise helpful, please give it a ⭐ on GitHub!

---

**Built with ❤️ using React Native & AI**

*Keep track of your finances, the smart way!* ✨
