export interface Product {
  id: string;
  name: string;
  category: 'skincare' | 'makeup';
  tag: string; // e.g., "Moisturizer", "Serum", "Cushion", "Sunscreen"
  price: number;
  originalPrice?: number;
  description?: string;
  benefits: string[];
  activeIngredients: string[];
  image: string;
  shopeeUrl: string;
  rating?: number;
  buyCount?: number;
}

export interface PromoBanner {
  id: string;
  title: string;
  discount: string;
  description: string;
  image: string;
  link: string;
}

export interface UserProfile {
  email: string;
  fullName: string;
  gender: 'Laki-laki' | 'Perempuan';
  age: number;
  // Allow broader values coming from AI/resolver — keep union for common values but allow string
  skinType?: 'oily' | 'dry' | 'sensitive' | 'combination' | 'normal' | string;
  skinTone?: 'fair' | 'light' | 'medium' | 'olive' | 'dark' | string;
  address?: string;
  savedRoutine?: string; // Saved 14 days calendar as stringified JSON
  savedProducts?: string[]; // Array of Product IDs owned by the user
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}

export interface ScanSkinResult {
  // Accept both standard enum values and AI-generated descriptive strings
  skinTone?: 'fair' | 'light' | 'medium' | 'olive' | 'dark' | string;
  skinType?: 'oily' | 'dry' | 'sensitive' | 'combination' | 'normal' | string;
  details?: string;
  recs?: string[];
}
