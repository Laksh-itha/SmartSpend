export const DEFAULT_CATEGORIES = [
  // Student living expense categories
  { id: 'cat-pg-rent', name: 'PG Rent', type: 'expense', color: '#4F46E5', icon: 'Home' },
  { id: 'cat-food', name: 'Food', type: 'expense', color: '#F59E0B', icon: 'Utensils' },
  { id: 'cat-groceries', name: 'Groceries', type: 'expense', color: '#059669', icon: 'ShoppingCart' },
  { id: 'cat-transport', name: 'Transportation', type: 'expense', color: '#0EA5E9', icon: 'Car' },
  { id: 'cat-college', name: 'College & Education', type: 'expense', color: '#7C3AED', icon: 'BookOpen' },
  { id: 'cat-utilities', name: 'Bills & Utilities', type: 'expense', color: '#8B5CF6', icon: 'Zap' },
  { id: 'cat-personal', name: 'Personal & Entertainment', type: 'expense', color: '#EC4899', icon: 'Film' },
  { id: 'cat-other', name: 'Other Expenses', type: 'expense', color: '#64748B', icon: 'Tag' },
  // Optional extra inflow categories (beyond parent monthly allowance)
  { id: 'cat-allowance-extra', name: 'Parent Top-up / Pocket Money', type: 'income', color: '#059669', icon: 'Wallet' },
  { id: 'cat-stipend', name: 'Internship / Part-Time', type: 'income', color: '#7C3AED', icon: 'Laptop' },
  { id: 'cat-scholarship', name: 'Scholarship / Refund', type: 'income', color: '#0284C7', icon: 'Gift' },
];

export const STUDENT_BREAKDOWN_IDS = [
  'cat-pg-rent',
  'cat-food',
  'cat-groceries',
  'cat-transport',
  'cat-college',
  'cat-utilities',
  'cat-personal',
  'cat-other',
];

export const PAYMENT_METHODS = [
  'UPI',
  'Debit Card',
  'Cash',
  'Net Banking',
  'Student Wallet',
];

export const DEFAULT_USER = {
  id: 'usr-aarav',
  name: 'Aarav Sharma',
  email: 'aarav.sharma@student.smartspend.in',
  phone: '+91 98204 51290',
  role: 'B.Tech CSE Student • PG Resident',
  city: 'Koramangala, Bengaluru',
  college: 'RV Institute of Technology',
  pgName: 'Sri Sai Residency PG',
  monthlyAllowance: 12000,
  savingsGoal: 2500,
  alertThreshold: 80,
  defaultPaymentMethod: 'UPI',
  compactMode: false,
  emailNotifications: true,
  budgetAlerts: true,
};

// Monthly allowance received from parents/guardians keyed by YYYY-MM
export const DEFAULT_ALLOWANCES = {
  '2026-12': 12000,
  '2026-11': 12000,
  '2026-10': 12000,
  '2026-09': 11500,
  '2026-08': 11500,
  '2026-07': 11500,
};

// Budgets keyed by month -> categoryId -> spending limit in INR
export const DEFAULT_BUDGETS = {
  '2026-12': {
    'cat-pg-rent': 5000,
    'cat-food': 2200,
    'cat-groceries': 1200,
    'cat-transport': 800,
    'cat-college': 1000,
    'cat-utilities': 600,
    'cat-personal': 1000,
    'cat-other': 500,
  },
  '2026-11': {
    'cat-pg-rent': 5000,
    'cat-food': 2200,
    'cat-groceries': 1200,
    'cat-transport': 800,
    'cat-college': 1000,
    'cat-utilities': 600,
    'cat-personal': 1000,
    'cat-other': 500,
  },
  '2026-10': {
    'cat-pg-rent': 5000,
    'cat-food': 2000,
    'cat-groceries': 1200,
    'cat-transport': 800,
    'cat-college': 1200,
    'cat-utilities': 600,
    'cat-personal': 900,
    'cat-other': 500,
  },
};

export const DEFAULT_TRANSACTIONS = [
  // December 2026 (Current Month)
  { id: 'tx-101', type: 'expense', title: 'PG Rent', merchant: 'Sri Sai Residency PG', amount: 5000, categoryId: 'cat-pg-rent', date: '2026-12-01', paymentMethod: 'UPI', notes: 'Monthly shared PG room rent (December)' },
  { id: 'tx-102', type: 'expense', title: 'Monthly Tiffin & Mess', merchant: 'Annapurna Student Mess', amount: 1500, categoryId: 'cat-food', date: '2026-12-02', paymentMethod: 'UPI', notes: 'Weekday lunch & dinner tiffin plan' },
  { id: 'tx-103', type: 'expense', title: 'Milk, Fruits & Oats', merchant: 'Blinkit', amount: 680, categoryId: 'cat-groceries', date: '2026-12-03', paymentMethod: 'UPI', notes: 'Weekly room breakfast groceries' },
  { id: 'tx-104', type: 'expense', title: 'BMTC & Metro Pass', merchant: 'Namma Metro', amount: 500, categoryId: 'cat-transport', date: '2026-12-04', paymentMethod: 'UPI', notes: 'College daily commute pass recharge' },
  { id: 'tx-105', type: 'expense', title: 'Lab Manuals & Printouts', merchant: 'Campus Xerox & Stationery', amount: 420, categoryId: 'cat-college', date: '2026-12-05', paymentMethod: 'Cash', notes: 'Software Engineering record book & spiral binding' },
  { id: 'tx-106', type: 'expense', title: 'Jio 5G & PG Wi-Fi Share', merchant: 'Reliance Jio', amount: 499, categoryId: 'cat-utilities', date: '2026-12-06', paymentMethod: 'UPI', notes: 'Monthly mobile recharge & Wi-Fi split' },
  { id: 'tx-107', type: 'expense', title: 'Weekend Movie & Coffee', merchant: 'PVR / Third Wave', amount: 650, categoryId: 'cat-personal', date: '2026-12-07', paymentMethod: 'UPI', notes: 'Saturday outing with college friends' },
  { id: 'tx-108', type: 'expense', title: 'Laundry & Toiletries', merchant: 'Uclean Laundry', amount: 350, categoryId: 'cat-other', date: '2026-12-08', paymentMethod: 'Cash', notes: 'Weekly clothes wash & essentials' },
  { id: 'tx-109', type: 'expense', title: 'College Canteen Snacks', merchant: 'Campus Canteen', amount: 450, categoryId: 'cat-food', date: '2026-12-09', paymentMethod: 'UPI', notes: 'Tea, snacks & late lab meals' },

  // November 2026
  { id: 'tx-201', type: 'expense', title: 'PG Rent', merchant: 'Sri Sai Residency PG', amount: 5000, categoryId: 'cat-pg-rent', date: '2026-11-01', paymentMethod: 'UPI', notes: 'November PG rent' },
  { id: 'tx-202', type: 'expense', title: 'Mess & Tiffin Service', merchant: 'Annapurna Student Mess', amount: 1650, categoryId: 'cat-food', date: '2026-11-03', paymentMethod: 'UPI', notes: 'Monthly tiffin subscription' },
  { id: 'tx-203', type: 'expense', title: 'Dinner with Hostel Friends', merchant: 'Empire Restaurant', amount: 640, categoryId: 'cat-food', date: '2026-11-14', paymentMethod: 'UPI', notes: 'Post-midterm dinner' },
  { id: 'tx-204', type: 'expense', title: 'DMart Room Groceries', merchant: 'DMart', amount: 1120, categoryId: 'cat-groceries', date: '2026-11-06', paymentMethod: 'Debit Card', notes: 'Biscuits, coffee, dry fruits & milk' },
  { id: 'tx-205', type: 'expense', title: 'Metro & Auto Commute', merchant: 'Namma Metro / Rapido', amount: 720, categoryId: 'cat-transport', date: '2026-11-10', paymentMethod: 'UPI', notes: 'College & exam center commute' },
  { id: 'tx-206', type: 'expense', title: 'Semester Exam Fee & Books', merchant: 'College Portal', amount: 950, categoryId: 'cat-college', date: '2026-11-12', paymentMethod: 'Net Banking', notes: 'Reference textbook & lab fee' },
  { id: 'tx-207', type: 'expense', title: 'Mobile & PG Electricity Split', merchant: 'Jio / PG Owner', amount: 560, categoryId: 'cat-utilities', date: '2026-11-16', paymentMethod: 'UPI', notes: 'Mobile plan + geyser electricity split' },
  { id: 'tx-208', type: 'expense', title: 'Spotify & Cricket Turf', merchant: 'Playo / Spotify', amount: 780, categoryId: 'cat-personal', date: '2026-11-21', paymentMethod: 'UPI', notes: 'Weekend turf booking & student plan' },
  { id: 'tx-209', type: 'expense', title: 'Medicine & First Aid', merchant: 'Apollo Pharmacy', amount: 380, categoryId: 'cat-other', date: '2026-11-23', paymentMethod: 'UPI', notes: 'Cold & fever tablets' },

  // October 2026
  { id: 'tx-301', type: 'expense', title: 'PG Rent', merchant: 'Sri Sai Residency PG', amount: 5000, categoryId: 'cat-pg-rent', date: '2026-10-01', paymentMethod: 'UPI', notes: 'October PG rent' },
  { id: 'tx-302', type: 'expense', title: 'Mess Meals & Zomato', merchant: 'Annapurna / Zomato', amount: 1890, categoryId: 'cat-food', date: '2026-10-05', paymentMethod: 'UPI', notes: 'Meals & exam-week deliveries' },
  { id: 'tx-303', type: 'expense', title: 'Monthly Groceries', merchant: 'BigBasket', amount: 980, categoryId: 'cat-groceries', date: '2026-10-08', paymentMethod: 'UPI', notes: 'Breakfast & pantry essentials' },
  { id: 'tx-304', type: 'expense', title: 'Bus Pass & Train Ticket', merchant: 'BMTC / IRCTC', amount: 890, categoryId: 'cat-transport', date: '2026-10-12', paymentMethod: 'UPI', notes: 'Daily commute + festive home bus' },
  { id: 'tx-305', type: 'expense', title: 'Hackathon Registration & Notes', merchant: 'College Tech Club', amount: 1150, categoryId: 'cat-college', date: '2026-10-16', paymentMethod: 'UPI', notes: 'Project components & printing' },
  { id: 'tx-306', type: 'expense', title: 'Mobile Recharge & Laundry', merchant: 'Jio / PG', amount: 520, categoryId: 'cat-utilities', date: '2026-10-18', paymentMethod: 'UPI', notes: 'Phone & broadband split' },
  { id: 'tx-307', type: 'expense', title: 'College Fest & Outing', merchant: 'Campus Fest', amount: 920, categoryId: 'cat-personal', date: '2026-10-24', paymentMethod: 'Cash', notes: 'Cultural fest pass & snacks' },

  // September 2026
  { id: 'tx-401', type: 'expense', title: 'PG Rent', merchant: 'Sri Sai Residency PG', amount: 4800, categoryId: 'cat-pg-rent', date: '2026-09-01', paymentMethod: 'UPI', notes: 'September PG rent' },
  { id: 'tx-402', type: 'expense', title: 'Tiffin & Mess Plan', merchant: 'Annapurna Student Mess', amount: 1750, categoryId: 'cat-food', date: '2026-09-04', paymentMethod: 'UPI', notes: 'Monthly food' },
  { id: 'tx-403', type: 'expense', title: 'Groceries & Snacks', merchant: 'Blinkit', amount: 840, categoryId: 'cat-groceries', date: '2026-09-10', paymentMethod: 'UPI', notes: 'Room supplies' },
  { id: 'tx-404', type: 'expense', title: 'Metro Commute', merchant: 'Namma Metro', amount: 610, categoryId: 'cat-transport', date: '2026-09-12', paymentMethod: 'UPI', notes: 'Commute' },
  { id: 'tx-405', type: 'expense', title: 'Data Structures Textbook', merchant: 'Sapna Book House', amount: 790, categoryId: 'cat-college', date: '2026-09-15', paymentMethod: 'Debit Card', notes: 'Semester textbooks' },
  { id: 'tx-406', type: 'expense', title: 'Mobile & Wi-Fi Bill', merchant: 'Jio', amount: 499, categoryId: 'cat-utilities', date: '2026-09-19', paymentMethod: 'UPI', notes: 'Recharge' },
  { id: 'tx-407', type: 'expense', title: 'Gym Membership Share', merchant: 'Local Student Gym', amount: 600, categoryId: 'cat-personal', date: '2026-09-22', paymentMethod: 'Cash', notes: 'Monthly fitness' },

  // August 2026
  { id: 'tx-501', type: 'expense', title: 'PG Rent', merchant: 'Sri Sai Residency PG', amount: 4800, categoryId: 'cat-pg-rent', date: '2026-08-01', paymentMethod: 'UPI', notes: 'August PG rent' },
  { id: 'tx-502', type: 'expense', title: 'Food & Mess', merchant: 'Annapurna Student Mess', amount: 1820, categoryId: 'cat-food', date: '2026-08-05', paymentMethod: 'UPI', notes: 'Monthly meals' },
  { id: 'tx-503', type: 'expense', title: 'Groceries', merchant: 'DMart', amount: 910, categoryId: 'cat-groceries', date: '2026-08-09', paymentMethod: 'UPI', notes: 'Monthly groceries' },
  { id: 'tx-504', type: 'expense', title: 'Bus & Metro Recharge', merchant: 'BMTC', amount: 580, categoryId: 'cat-transport', date: '2026-08-12', paymentMethod: 'UPI', notes: 'Daily commute' },
  { id: 'tx-505', type: 'expense', title: 'Notebooks & Calculator', merchant: 'Campus Store', amount: 650, categoryId: 'cat-college', date: '2026-08-14', paymentMethod: 'Cash', notes: 'New semester supplies' },
  { id: 'tx-506', type: 'expense', title: 'Phone & Power Share', merchant: 'Jio', amount: 510, categoryId: 'cat-utilities', date: '2026-08-19', paymentMethod: 'UPI', notes: 'Utilities' },
  { id: 'tx-507', type: 'expense', title: 'Badminton & Hangout', merchant: 'Playo', amount: 540, categoryId: 'cat-personal', date: '2026-08-23', paymentMethod: 'UPI', notes: 'Weekend court booking' },

  // July 2026
  { id: 'tx-601', type: 'expense', title: 'PG Rent', merchant: 'Sri Sai Residency PG', amount: 4800, categoryId: 'cat-pg-rent', date: '2026-07-01', paymentMethod: 'UPI', notes: 'July PG rent' },
  { id: 'tx-602', type: 'expense', title: 'Mess & Canteen', merchant: 'Annapurna Student Mess', amount: 1680, categoryId: 'cat-food', date: '2026-07-06', paymentMethod: 'UPI', notes: 'Meals' },
  { id: 'tx-603', type: 'expense', title: 'Groceries & Water Can', merchant: 'Local Mart', amount: 790, categoryId: 'cat-groceries', date: '2026-07-11', paymentMethod: 'Cash', notes: 'PG water cans & snacks' },
  { id: 'tx-604', type: 'expense', title: 'Metro Card Top-up', merchant: 'Namma Metro', amount: 550, categoryId: 'cat-transport', date: '2026-07-14', paymentMethod: 'UPI', notes: 'Commute' },
  { id: 'tx-605', type: 'expense', title: 'Mobile Recharge', merchant: 'Jio', amount: 499, categoryId: 'cat-utilities', date: '2026-07-18', paymentMethod: 'UPI', notes: 'Phone plan' },
  { id: 'tx-606', type: 'expense', title: 'Umbrella & Raincoat', merchant: 'Decathlon', amount: 699, categoryId: 'cat-other', date: '2026-07-21', paymentMethod: 'Debit Card', notes: 'Monsoon essentials' },
];
