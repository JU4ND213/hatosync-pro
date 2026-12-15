import type { Animal } from '@domain/entities/Animal';

export type ActionCategory =
  | 'Celos / Inseminar'
  | 'Chequeo Preñez'
  | 'Secado'
  | 'Partos'
  | 'Revisión Veterinaria / Retiro';

export type QuickActionKind =
  | 'inseminar'
  | 'confirmarPrenez'
  | 'secar'
  | 'parto'
  | 'altaMedica';

export interface ActionItem {
  id: string;
  category: ActionCategory;
  animal: Animal;
  reason: string;
  daysPending: number;
  btnLabel: string;
  btnStyle: string;
  quickAction: QuickActionKind;
}

export class ActionListService {
  static build(animals: Animal[]): ActionItem[] {
    const items: ActionItem[] = [];

    for (const a of animals) {
      if (a.type === 'Leche' && a.status === 'En Ordeño' && a.del >= 60) {
        items.push({
          id: 'ia-' + a.id,
          category: 'Celos / Inseminar',
          animal: a,
          reason: 'Vaca abierta con ' + a.del + ' DEL',
          daysPending: a.del - 60,
          btnLabel: 'Inseminar',
          btnStyle: 'bg-blue-600 hover:bg-blue-700 text-white',
          quickAction: 'inseminar'
        });
      }

      if (a.status === 'Inseminada' && a.daysSinceIA >= 30) {
        items.push({
          id: 'preg-' + a.id,
          category: 'Chequeo Preñez',
          animal: a,
          reason: a.daysSinceIA + ' días desde inseminación',
          daysPending: a.daysSinceIA - 30,
          btnLabel: 'Confirmar Preñez',
          btnStyle: 'bg-indigo-600 hover:bg-indigo-700 text-white',
          quickAction: 'confirmarPrenez'
        });
      }

      if (a.type === 'Leche' && a.status === 'Preñada' && a.gestationDays >= 210) {
        items.push({
          id: 'dry-' + a.id,
          category: 'Secado',
          animal: a,
          reason: a.gestationDays + ' días de gestación (Programar secado)',
          daysPending: a.gestationDays - 210,
          btnLabel: 'Aplicar Secado',
          btnStyle: 'bg-slate-700 hover:bg-slate-800 text-white',
          quickAction: 'secar'
        });
      }

      if (a.gestationDays >= 265) {
        items.push({
          id: 'calv-' + a.id,
          category: 'Partos',
          animal: a,
          reason: 'Parto estimado en ' + Math.max(1, 283 - a.gestationDays) + ' días',
          daysPending: Math.max(0, a.gestationDays - 265),
          btnLabel: 'Registrar Parto',
          btnStyle: 'bg-emerald-600 hover:bg-emerald-700 text-white',
          quickAction: 'parto'
        });
      }

      if (a.withdrawalDays > 0 || a.status === 'En Tratamiento') {
        items.push({
          id: 'vet-' + a.id,
          category: 'Revisión Veterinaria / Retiro',
          animal: a,
          reason:
            a.withdrawalDays > 0
              ? 'Retiro activo (' + a.withdrawalDays + ' días)'
              : 'En tratamiento médico',
          daysPending: a.withdrawalDays,
          btnLabel: 'Dar de Alta',
          btnStyle: 'bg-amber-600 hover:bg-amber-700 text-white',
          quickAction: 'altaMedica'
        });
      }
    }

    return items;
  }
}
