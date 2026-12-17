export const APP_CONFIG = {
  appName: "R Tracking Your Money",
  version: "1.0.0",
  defaultCurrency: "₹",
  defaultNumberFormat: "indian" as "indian" | "international",
  defaultTheme: "system" as "light" | "dark" | "system",
  defaultExpenseCategories: [
    "Food",
    "Transport",
    "Bills",
    "Shopping",
    "Health",
    "Education",
    "Rent",
    "Entertainment",
    "Other",
  ],
  defaultIncomeCategories: [
    "Salary",
    "Business",
    "Gift",
    "Other",
  ],
  paymentMethods: ["Cash", "UPI", "Card", "Bank"] as const,
  adConfig: {
    enabled: false,
    bannerAdUnitId: "ca-app-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy",
  },
};
