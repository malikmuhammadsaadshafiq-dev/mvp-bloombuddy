export type LightRequirement = 'low' | 'medium' | 'bright' | 'direct';
export type HumidityLevel = 'low' | 'medium' | 'high';
export type ToxicityLevel = 'pet-safe' | 'toxic-to-pets' | 'toxic-to-humans';
export type CareAction = 'water' | 'fertilize' | 'prune' | 'repot' | 'mist';

export interface Plant {
  id: string;
  name: string;
  species: string;
  potDiameter: number;
  potHeight: number;
  lightRequirement: LightRequirement;
  humidity: HumidityLevel;
  toxicity: ToxicityLevel;
  image?: string;
  dateAdded: string;
  waterAmount: number;
  fertilizerRatio: string;
}

export interface CareLog {
  id: string;
  plantId: string;
  date: string;
  action: CareAction;
  notes: string;
  photo?: string;
  fertilizerAmount?: number;
}

export interface FilterOptions {
  light?: LightRequirement[];
  humidity?: HumidityLevel[];
  toxicity?: ToxicityLevel[];
}