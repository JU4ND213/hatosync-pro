export interface MilkRecord {
  id: string;
  farmId: string;
  animalId: string;
  animalName: string;
  tagNumber: string;
  liters: number;
  session: string;
  dateKey: string;
  recordedAt: string;
}

export interface DailyMilkPoint {
  date: string;
  liters: number;
  records: number;
}
