# pocketwise

simple finance tracker app built with react native & expo

## how it works

**no database needed** - uses your phone's local storage (AsyncStorage) to save transactions

**3 screens:**
- home: shows balance, income/expense stats, recent transactions
- add: create new income or expense with categories
- history: view all transactions, filter by date, delete items

**data flow:**
1. you add a transaction → saved to AsyncStorage (like browser localStorage)
2. app reads from AsyncStorage → displays your data
3. delete transaction → removes from AsyncStorage
4. data persists even after closing app

**no backend, no server, no cloud** - everything stays on your device

## setup

```bash
# install dependencies
npm install

# start the app
npm start
```

## test on phone

1. install **Expo Go** app from app store (ios) or play store (android)
2. run `npm start` in terminal
3. scan the QR code with:
   - **ios**: camera app
   - **android**: expo go app
4. app will load on your phone

## test on web

```bash
npm start
# press 'w' to open in browser
```

## file structure

```
storage.ts          # save/load/delete transactions
types.ts            # typescript types
screens/
  HomeScreen.tsx    # balance + recent transactions
  AddScreen.tsx     # add new transaction
  HistoryScreen.tsx # view all transactions
App.tsx             # main app with navigation
```

## tech stack

- react native (ui framework)
- expo (build tooling)
- asyncstorage (local data storage)
- typescript (type safety)
- no external database required
