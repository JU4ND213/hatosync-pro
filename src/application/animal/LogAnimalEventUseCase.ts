import type { Animal, EventType } from '@domain/entities/Animal';
import type { IAnimalRepository } from '@domain/repositories/IAnimalRepository';
import type { IMilkRepository } from '@domain/repositories/IMilkRepository';

export interface AnimalEventPayload {
  liters?: number;
  session?: string;
  bull?: string;
  technician?: string;
  pregnancyResult?: 'Positivo' | 'Negativo';
  gestationDays?: number;
  calfSex?: string;
  calvingEase?: string;
  treatment?: string;
  withdrawalDays?: number;
  dryProtocol?: string;
  weightKg?: number;
  bodyCondition?: number;
  newLot?: string;
  notes?: string;
}

export class LogAnimalEventUseCase {
  private readonly animalRepo: IAnimalRepository;
  private readonly milkRepo: IMilkRepository;

  constructor(animalRepo: IAnimalRepository, milkRepo: IMilkRepository) {
    this.animalRepo = animalRepo;
    this.milkRepo = milkRepo;
  }

  async execute(
    targets: Animal[],
    eventType: EventType,
    payload: AnimalEventPayload
  ): Promise<void> {
    if (targets.length === 0) {
      throw new Error('Selecciona al menos un animal.');
    }

    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const notesSuffix = payload.notes?.trim() ? ' (' + payload.notes.trim() + ')' : '';

    for (const original of targets) {
      const a: Animal = {
        ...original,
        history7d: [...(original.history7d || [0, 0, 0, 0, 0, 0, 0])],
        events: [...(original.events || [])],
        updatedAt: now.toISOString()
      };

      let detail = '';

      if (eventType === 'Ordeño') {
        const liters = Math.max(0, payload.liters ?? 0);
        const session = payload.session || 'Total Diario';
        a.dailyProductionLiters = liters;
        a.history7d = [...a.history7d.slice(1), liters];
        detail = liters.toFixed(1) + ' L (' + session + ')' + notesSuffix;

        if (liters > 0) {
          await this.milkRepo.logRecord({
            farmId: a.farmId,
            animalId: a.id,
            animalName: a.name,
            tagNumber: a.tagNumber,
            liters,
            session,
            dateKey: today,
            recordedAt: now.toISOString()
          });
        }
      } else if (eventType === 'Celo / Inseminación') {
        a.status = 'Inseminada';
        a.daysSinceIA = 1;
        detail =
          'Toro: ' +
          (payload.bull || 'Servicio estándar') +
          ' | Técnico: ' +
          (payload.technician || 'Equipo campo') +
          notesSuffix;
      } else if (eventType === 'Chequeo de Preñez') {
        const res = payload.pregnancyResult || 'Positivo';
        if (res === 'Positivo') {
          a.status = 'Preñada';
          a.gestationDays = payload.gestationDays || a.daysSinceIA || 45;
          a.daysSinceIA = 0;
        } else {
          a.status = a.type === 'Leche' ? 'En Ordeño' : 'Engorde';
          a.daysSinceIA = 0;
        }
        detail = 'Resultado: ' + res + notesSuffix;
      } else if (eventType === 'Parto') {
        a.calvings += 1;
        a.del = 1;
        a.gestationDays = 0;
        a.lastCalvingDate = today;
        a.status = a.type === 'Leche' ? 'En Ordeño' : 'Engorde';
        detail =
          'Parto #' +
          a.calvings +
          ' - Cría ' +
          (payload.calfSex || 'Hembra') +
          ' (' +
          (payload.calvingEase || 'Normal') +
          ')' +
          notesSuffix;
      } else if (eventType === 'Salud / Tratamiento') {
        const retiro = Math.max(0, payload.withdrawalDays ?? 0);
        a.withdrawalDays = retiro;
        a.status = 'En Tratamiento';
        detail =
          (payload.treatment || 'Tratamiento veterinario') +
          ' | Retiro: ' +
          retiro +
          ' días' +
          notesSuffix;
      } else if (eventType === 'Secado') {
        a.status = 'Seca';
        a.dailyProductionLiters = 0;
        detail = (payload.dryProtocol || 'Protocolo de secado estándar') + notesSuffix;
      } else if (eventType === 'Pesaje / CC') {
        a.weightKg = payload.weightKg ?? a.weightKg;
        a.bodyCondition = payload.bodyCondition ?? a.bodyCondition;
        if (a.type === 'Carne') {
          a.history7d = [...a.history7d.slice(1), a.weightKg];
        }
        detail = 'Peso: ' + a.weightKg + ' kg | CC: ' + a.bodyCondition + notesSuffix;
      } else if (eventType === 'Cambio de Lote') {
        a.lot = payload.newLot || a.lot;
        detail = 'Trasladado a ' + a.lot + notesSuffix;
      } else if (eventType === 'Alta Médica') {
        a.withdrawalDays = 0;
        a.status = a.type === 'Leche' ? 'En Ordeño' : 'Engorde';
        detail = 'Alta veterinaria otorgada. Fin de periodo de retiro.' + notesSuffix;
      }

      a.events = [
        {
          id: 'ev-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          date: today,
          type: eventType,
          detail
        },
        ...a.events
      ].slice(0, 80);

      await this.animalRepo.save(a);
    }
  }
}
