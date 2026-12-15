import type { Animal, FarmAlert } from '@domain/entities/Animal';

export class PredictiveRadarService {
  static evaluateHerd(animals: Animal[]): FarmAlert[] {
    const alerts: FarmAlert[] = [];

    for (const a of animals) {
      if (a.withdrawalDays > 0) {
        alerts.push({
          id: 'withdrawal-' + a.id,
          animalId: a.id,
          animalName: a.name,
          tagNumber: a.tagNumber,
          severity: 'high',
          category: 'health',
          title:
            'Retiro de ' +
            (a.type === 'Leche' ? 'Leche' : 'Carne') +
            ' (' +
            a.withdrawalDays +
            'd) — ' +
            a.name +
            ' (' +
            a.tagNumber +
            ')',
          description:
            a.type === 'Leche'
              ? 'NO mezclar leche en tanque frío. Residuos de antibiótico activos.'
              : 'Animal en periodo de retiro sanitario antes de faena.',
          actionLabel: 'Ver Ficha',
          actionType: 'openModal'
        });
      }

      if (a.type === 'Leche' && a.dailyProductionLiters > 0 && a.history7d.length >= 4) {
        const prev = a.history7d.slice(0, -1).filter((v) => v > 0);
        if (prev.length > 0) {
          const prevAvg = prev.reduce((s, v) => s + v, 0) / prev.length;
          const dropPct = ((prevAvg - a.dailyProductionLiters) / prevAvg) * 100;
          if (dropPct >= 15) {
            alerts.push({
              id: 'drop-' + a.id,
              animalId: a.id,
              animalName: a.name,
              tagNumber: a.tagNumber,
              severity: 'high',
              category: 'production',
              title:
                'Caída de leche (-' +
                Math.round(dropPct) +
                '%) — ' +
                a.name +
                ' (' +
                a.tagNumber +
                ')',
              description:
                'Bajó de ' +
                prevAvg.toFixed(1) +
                ' L a ' +
                a.dailyProductionLiters.toFixed(1) +
                ' L. Posible mastitis subclínica o estrés térmico.',
              actionLabel: 'Revisar / Tratar',
              actionType: 'quickHealth'
            });
          }
        }
      }

      if (a.type === 'Leche' && a.status === 'En Ordeño' && a.del > 65) {
        alerts.push({
          id: 'open-' + a.id,
          animalId: a.id,
          animalName: a.name,
          tagNumber: a.tagNumber,
          severity: 'medium',
          category: 'reproduction',
          title: 'Vaca abierta (' + a.del + ' DEL) — ' + a.name + ' (' + a.tagNumber + ')',
          description:
            'Supera los 65 días en leche sin registro de celo o servicio. Evaluar protocolo reproductivo.',
          actionLabel: 'Inseminar',
          actionType: 'quickInseminate'
        });
      }

      if (a.gestationDays >= 265) {
        const remaining = Math.max(1, 283 - a.gestationDays);
        alerts.push({
          id: 'calving-' + a.id,
          animalId: a.id,
          animalName: a.name,
          tagNumber: a.tagNumber,
          severity: 'info',
          category: 'reproduction',
          title: 'Parto próximo (~' + remaining + ' días) — ' + a.name + ' (' + a.tagNumber + ')',
          description:
            'Gestación de ' + a.gestationDays + ' días. Asegurar traslado a corral de maternidad.',
          actionLabel: 'Ver Ficha',
          actionType: 'openModal'
        });
      }
    }

    return alerts;
  }
}
