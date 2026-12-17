# Finora Expense

A lightning-fast, offline-first mobile expense tracker built with React, Vite, TypeScript, and Tailwind CSS, ready to wrap into an Android APK with Capacitor.

## Features
- **100% Offline**: All data is securely stored in local storage. No backend, no login, no API keys.
- **Precision Money & Dates**: Stored as integer paise (`amount * 100`) to prevent floating-point errors. TZ-safe date handling ("YYYY-MM-DD").
- **Robust Budgeting**: Monthly category budgets with color-coded warning/exceeded status bars.
- **Reports & Exports**: Category breakdown, 6-month SVG trend bar chart, PDF export (via jsPDF), CSV export, and JSON backup/restore.
- **Customizable Theme**: All design tokens controlled via CSS variables in `src/theme.css`.

---

## 1. How to Run
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

---

## 2. How to Reskin & Configure

### Colors & Styling (`src/theme.css`)
All colors, backgrounds, text styles, and semantic color tones (Income green, Expense red, Primary teal) are defined as CSS variables in `/src/theme.css`. Modify the hex codes or variables under `:root` and `[data-theme="dark"]` to instantly restyle the application.

### App Name & Metadata
- Change app name in `/metadata.json` and `/index.html`.
- Change default currency, categories, and ad placeholder in `/src/config.ts`.

### Managing Categories
Users can add and delete custom categories directly in the **Settings** screen inside the app. Default categories are also defined in `/src/config.ts`.

---

## 3. How to Change App ID (Capacitor)
To change the Android package name (appId):
1. Open `/capacitor.config.json` and update `"appId": "com.yourname.finoraexpense"`.
2. Update the folder structure and Gradle configuration if native Android project is generated:
   ```bash
   npx cap add android
   npx cap sync
   ```

---

## 4. How to Add AdMob Later
The configuration placeholder is located in `/src/config.ts`:
```typescript
export const adConfig = {
  enabled: false, // Set to true when AdMob is integrated
  bannerAdUnitId: "ca-app-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy",
};
```
To integrate AdMob into Capacitor:
1. Install `@capacitor-community/admob`:
   ```bash
   npm install @capacitor-community/admob
   npx cap sync
   ```
2. Initialize AdMob in `src/main.tsx` or `App.tsx` on app launch.

---

## 5. How to Build the Android APK
1. Build the web assets:
   ```bash
   npm run build
   ```
2. Add the Android platform (if not already added):
   ```bash
   npx cap add android
   ```
3. Sync web code to native Android:
   ```bash
   npx cap sync
   ```
4. Open Android Studio to build and compile the APK/AAB:
   ```bash
   npx cap open android
   ```
   Inside Android Studio, go to **Build > Build Bundle(s) / APK(s) > Build APK(s)**.

---

## 6. Privacy Note
Finora Expense operates 100% locally on your device. No user data, transaction records, or financial information is ever transmitted to any server, cloud, or third party. All records stay in local device storage.
