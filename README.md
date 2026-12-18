# RIDER Track your Mony

An offline-first personal money tracker built with React, Vite, TypeScript, Tailwind CSS, and Capacitor for Android.

## Features
- **Offline-first:** Transactions and budgets are stored locally on the device.
- **Precise amounts and dates:** Money is stored as integer paise and dates use YYYY-MM-DD.
- **Budgets and reports:** Monthly category budgets, spending breakdowns, PDF/CSV exports, and JSON backup/restore.
- **Assistant:** Answers questions about saved expenses, income, balances, budgets, periods, and expense categories. It uses local app data and does not call an external AI API.

## Run locally
```bash
npm install
npm run dev
```

## Validate and build
```bash
npx tsc --noEmit
npm run build
```

## Android
The Capacitor app identity is configured in `capacitor.config.json`:
- App name: **RIDER Track your Mony**
- App ID: `com.rider.rtrackingyourmoney`

To prepare the Android project and build:
```bash
npx cap add android
npx cap sync android
npx cap open android
```

Then use Android Studio's **Build > Build Bundle(s) / APK(s) > Build APK(s)**.

## Privacy
The app is designed to keep transaction and budget data on the device. The assistant reads the app's local data only.
