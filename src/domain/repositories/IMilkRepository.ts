import type { MilkRecord } from '@domain/entities/MilkRecord';

export interface IMilkRepository {
  logRecord(record: Omit<MilkRecord, 'id'>): Promise<MilkRecord>;
  getRecentByFarm(farmId: string, maxItems?: number): Promise<MilkRecord[]>;
}
