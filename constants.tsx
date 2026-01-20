
import { Category, Transaction } from './types';

export const CATEGORIES: Category[] = [
  { id: 'salary', name: 'Salary', icon: 'fa-wallet', color: '#10b981' },
  { id: 'food', name: 'Food & Dining', icon: 'fa-utensils', color: '#f59e0b' },
  { id: 'rent', name: 'Rent & Utilities', icon: 'fa-home', color: '#3b82f6' },
  { id: 'transport', name: 'Transport', icon: 'fa-car', color: '#6366f1' },
  { id: 'entertainment', name: 'Entertainment', icon: 'fa-tv', color: '#8b5cf6' },
  { id: 'shopping', name: 'Shopping', icon: 'fa-shopping-bag', color: '#ec4899' },
  { id: 'health', name: 'Health', icon: 'fa-heartbeat', color: '#ef4444' },
  { id: 'other', name: 'Other', icon: 'fa-ellipsis-h', color: '#94a3b8' },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: '1',
    date: '2024-05-01',
    amount: 5000,
    category: 'salary',
    description: 'Monthly Salary',
    type: 'income',
  },
  {
    id: '2',
    date: '2024-05-05',
    amount: 1200,
    category: 'rent',
    description: 'Apartment Rent',
    type: 'expense',
  },
  {
    id: '3',
    date: '2024-05-10',
    amount: 150,
    category: 'food',
    description: 'Grocery Shopping',
    type: 'expense',
  },
  {
    id: '4',
    date: '2024-05-12',
    amount: 80,
    category: 'transport',
    description: 'Fuel Refill',
    type: 'expense',
  },
  {
    id: '5',
    date: '2024-05-15',
    amount: 200,
    category: 'entertainment',
    description: 'Netflix & Concert',
    type: 'expense',
  },
];
