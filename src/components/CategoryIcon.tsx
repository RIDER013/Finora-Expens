import React from 'react';
import {
  Utensils, Car, ReceiptText, ShoppingBag, HeartPulse, BookOpen, House,
  Gamepad2, Wallet, BriefcaseBusiness, Gift, Shapes, CircleHelp,
  Plane, Fuel, GraduationCap, Music, Smartphone, Wifi, PawPrint, Shirt,
  Coffee, Bus, Bike, Landmark, PiggyBank, Stethoscope, Dumbbell,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const categoryIconMap: Record<string, LucideIcon> = {
  food: Utensils,
  transport: Car,
  bills: ReceiptText,
  shopping: ShoppingBag,
  health: HeartPulse,
  education: BookOpen,
  rent: House,
  entertainment: Gamepad2,
  other: Shapes,
  salary: Wallet,
  business: BriefcaseBusiness,
  gift: Gift,
  travel: Plane,
  fuel: Fuel,
  fees: GraduationCap,
  music: Music,
  mobile: Smartphone,
  internet: Wifi,
  pets: PawPrint,
  clothing: Shirt,
  coffee: Coffee,
  bus: Bus,
  bike: Bike,
  savings: PiggyBank,
  bank: Landmark,
  medical: Stethoscope,
  fitness: Dumbbell,
};

export function CategoryIcon({ category, className = 'h-5 w-5' }: { category: string; className?: string }) {
  const normalized = category.trim().toLowerCase();
  const Icon = categoryIconMap[normalized]
    ?? (normalized.includes('food') || normalized.includes('grocery') ? Utensils
      : normalized.includes('transport') || normalized.includes('taxi') || normalized.includes('travel') ? Car
      : normalized.includes('bill') || normalized.includes('electric') ? ReceiptText
      : normalized.includes('shop') || normalized.includes('cloth') ? ShoppingBag
      : normalized.includes('health') || normalized.includes('medical') ? HeartPulse
      : normalized.includes('educat') || normalized.includes('school') ? BookOpen
      : normalized.includes('rent') || normalized.includes('home') ? House
      : normalized.includes('entertain') || normalized.includes('game') ? Gamepad2
      : normalized.includes('salary') || normalized.includes('income') ? Wallet
      : normalized.includes('business') ? BriefcaseBusiness
      : normalized.includes('gift') ? Gift
      : normalized.includes('saving') ? PiggyBank
      : CircleHelp);
  return <Icon className={className} aria-hidden="true" />;
}
