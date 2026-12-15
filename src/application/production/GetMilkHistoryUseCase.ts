import type { DailyMilkPoint } from '@domain/entities/MilkRecord';
import type { IMilkRepository } from '@domain/repositories/IMilkRepository';

export class GetMilkHistoryUseCase {
  private readonly milkRepo: IMilkRepository;

  constructor(milkRepo: IMilkRepository) {
    this.milkRepo = milkRepo;
  }

  async execute(farmId: string): Promise<DailyMilkPoint[]> {
    const records = await this.milkRepo.getRecentByFarm(farmId, 250);
    const grouped = new Map<string, DailyMilkPoint>();

    for (const r of records) {
      const existing = grouped.get(r.dateKey);
      if (existing) {
        existing.liters = Number((existing.liters + r.liters).toFixed(1));
        existing.records += 1;
      } else {
        grouped.set(r.dateKey, { date: r.dateKey, liters: Number(r.liters.toFixed(1)), records: 1 });
      }
    }

    return Array.from(grouped.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14);
  }
}
