import type { Animal } from '@domain/entities/Animal';

export interface RankedCow {
  animal: Animal;
  revenue: number;
  margin: number;
}

export interface FinancialSummary {
  totalDailyLiters: number;
  dailyIncomeUsd: number;
  dailyCostUsd: number;
  dailyProfitUsd: number;
  monthlyProfitUsd: number;
  marginPerLiterUsd: number;
  breakEvenLiters: number;
  top3: RankedCow[];
  belowBreakEven: RankedCow[];
}

export class FinancialService {
  static calculate(
    animals: Animal[],
    milkPriceUsd: number,
    baseFeedCostUsd: number
  ): FinancialSummary {
    const dairy = animals.filter((a) => a.type === 'Leche');
    const sellableDairy = dairy.filter((a) => a.withdrawalDays <= 0);

    const totalDailyLiters = dairy.reduce((s, a) => s + a.dailyProductionLiters, 0);
    const sellableLiters = sellableDairy.reduce((s, a) => s + a.dailyProductionLiters, 0);

    const dailyIncomeUsd = sellableLiters * milkPriceUsd;
    const dailyCostUsd =
      dairy.length > 0
        ? dairy.length * baseFeedCostUsd
        : animals.reduce((s, a) => s + a.dailyFeedCostUsd, 0);

    const dailyProfitUsd = dailyIncomeUsd - dailyCostUsd;
    const monthlyProfitUsd = dailyProfitUsd * 30;
    const marginPerLiterUsd = totalDailyLiters > 0 ? dailyProfitUsd / totalDailyLiters : 0;
    const breakEvenLiters = milkPriceUsd > 0 ? baseFeedCostUsd / milkPriceUsd : 0;

    const ranked: RankedCow[] = dairy
      .filter((a) => a.dailyProductionLiters > 0)
      .map((animal) => {
        const revenue = animal.withdrawalDays > 0 ? 0 : animal.dailyProductionLiters * milkPriceUsd;
        const margin = revenue - baseFeedCostUsd;
        return { animal, revenue, margin };
      })
      .sort((a, b) => b.margin - a.margin);

    const top3 = ranked.slice(0, 3);
    const belowBreakEven = ranked
      .filter((r) => r.animal.dailyProductionLiters < breakEvenLiters || r.margin < 2)
      .slice(-3)
      .reverse();

    return {
      totalDailyLiters,
      dailyIncomeUsd,
      dailyCostUsd,
      dailyProfitUsd,
      monthlyProfitUsd,
      marginPerLiterUsd,
      breakEvenLiters,
      top3,
      belowBreakEven
    };
  }

  static exportHerdCsv(animals: Animal[]): string {
    const headers = [
      'Arete',
      'RFID',
      'Nombre',
      'Tipo',
      'Raza',
      'Lote',
      'Estado',
      'Partos',
      'DEL',
      'Produccion_L',
      'Peso_kg',
      'CC',
      'Retiro_Dias',
      'Costo_Diario_USD'
    ];
    const rows = animals.map((a) =>
      [
        a.tagNumber,
        a.rfidCode ?? '',
        a.name,
        a.type,
        a.breed,
        a.lot,
        a.status,
        String(a.calvings),
        String(a.del),
        a.dailyProductionLiters.toFixed(1),
        String(a.weightKg),
        a.bodyCondition.toFixed(2),
        String(a.withdrawalDays),
        a.dailyFeedCostUsd.toFixed(2)
      ]
        .map((v) => '"' + v.replace(/"/g, '""') + '"')
        .join(',')
    );
    return '\uFEFF' + [headers.join(','), ...rows].join('\n');
  }
}
