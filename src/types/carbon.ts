export interface CarbonProject {
  id: string;
  name: string;
  type: 'forestry' | 'renewable' | 'methane' | 'direct-capture' | 'ocean';
  location: string;
  country: string;
  description: string;
  pricePerTon: number;
  availableCredits: number;
  totalCredits: number;
  verified: boolean;
  verifier: string;
  vintage: number;
  imageUrl: string;
  co2OffsetPerCredit: number; // tons of CO2 per credit
}

export interface CarbonCredit {
  id: string;
  projectId: string;
  quantity: number;
  purchasePrice: number;
  purchaseDate: string;
  status: 'active' | 'retired' | 'listed';
  serialNumber: string;
}

export interface User {
  id: string;
  name: string;
  company: string;
  email: string;
  totalCredits: number;
  totalOffset: number; // tons of CO2
  portfolioValue: number;
}

export interface Transaction {
  id: string;
  type: 'buy' | 'sell' | 'retire';
  projectId: string;
  projectName: string;
  quantity: number;
  pricePerUnit: number;
  totalAmount: number;
  date: string;
  status: 'completed' | 'pending' | 'cancelled';
  buyerId?: string;
  sellerId?: string;
}

export interface MarketStats {
  totalVolume: number;
  totalOffset: number;
  activeProjects: number;
  avgPrice: number;
  priceChange: number;
}
