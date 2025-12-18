
export interface Transaction {
  id: string;
  amount: number;
  recipient: string;
  date: string; // ISO date string
  description: string;
  type: string;
  createdAt: number;
}

export interface SpendingSummary {
  totalGiven: number;
  byType: Record<string, number>;
  byRecipient: Record<string, number>;
}

export interface AIParseResult {
  amount: number | null;
  recipient: string | null;
  description: string | null;
  type: string | null;
}

// Added WishlistItem interface to support the wishlist features
export interface WishlistItem {
  id: string;
  name: string;
  price: number;
  priority: 'High' | 'Medium' | 'Low';
  link?: string;
  isAcquired: boolean;
  createdAt: number;
}
