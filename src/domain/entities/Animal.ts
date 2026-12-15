export type AnimalType = 'Leche' | 'Carne';

export type AnimalStatus =
  | 'En Ordeño'
  | 'Preñada'
  | 'Inseminada'
  | 'Seca'
  | 'En Tratamiento'
  | 'Engorde';

export type EventType =
  | 'Ordeño'
  | 'Celo / Inseminación'
  | 'Chequeo de Preñez'
  | 'Parto'
  | 'Salud / Tratamiento'
  | 'Secado'
  | 'Pesaje / CC'
  | 'Cambio de Lote'
  | 'Alta Médica'
  | 'Alta en Sistema';

export interface AnimalEvent {
  id: string;
  date: string;
  type: EventType;
  detail: string;
}

export interface Animal {
  id: string;
  farmId: string;
  tagNumber: string;
  rfidCode?: string;
  name: string;
  type: AnimalType;
  breed: string;
  lot: string;
  status: AnimalStatus;
  calvings: number;
  del: number;
  dailyProductionLiters: number;
  history7d: number[];
  weightKg: number;
  bodyCondition: number;
  lastCalvingDate?: string;
  withdrawalDays: number;
  daysSinceIA: number;
  gestationDays: number;
  sire: string;
  dam: string;
  dailyFeedCostUsd: number;
  events: AnimalEvent[];
  updatedAt: string;
}

export type AlertSeverity = 'high' | 'medium' | 'info';

export interface FarmAlert {
  id: string;
  animalId: string;
  animalName: string;
  tagNumber: string;
  severity: AlertSeverity;
  category: 'production' | 'health' | 'reproduction';
  title: string;
  description: string;
  actionLabel: string;
  actionType: 'openModal' | 'quickHealth' | 'quickInseminate';
}
