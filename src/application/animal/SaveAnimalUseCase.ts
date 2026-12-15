import type { Animal, AnimalStatus, AnimalType } from '@domain/entities/Animal';
import type { IAnimalRepository } from '@domain/repositories/IAnimalRepository';

export interface SaveAnimalInput {
  id?: string;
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
  weightKg: number;
  bodyCondition: number;
  withdrawalDays: number;
  gestationDays: number;
  sire: string;
  dam: string;
  dailyFeedCostUsd: number;
  existing?: Animal | null;
}

export class SaveAnimalUseCase {
  private readonly animalRepo: IAnimalRepository;

  constructor(animalRepo: IAnimalRepository) {
    this.animalRepo = animalRepo;
  }

  async execute(input: SaveAnimalInput): Promise<void> {
    if (!input.tagNumber.trim() || !input.name.trim()) {
      throw new Error('El número de arete y el nombre son obligatorios.');
    }

    const today = new Date().toISOString().split('T')[0];
    const cleanTag = input.tagNumber.trim().toUpperCase();
    const id = input.id?.trim() || cleanTag.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const prod = input.type === 'Leche' ? Math.max(0, input.dailyProductionLiters) : 0;

    const history7d = input.existing?.history7d?.length
      ? [...input.existing.history7d.slice(0, 6), input.type === 'Leche' ? prod : input.weightKg]
      : input.type === 'Leche'
        ? [prod, prod, prod, prod, prod, prod, prod]
        : [
            input.weightKg,
            input.weightKg,
            input.weightKg,
            input.weightKg,
            input.weightKg,
            input.weightKg,
            input.weightKg
          ];

    const events = input.existing?.events?.length
      ? input.existing.events
      : [
          {
            id: 'init-' + Date.now(),
            date: today,
            type: 'Alta en Sistema' as const,
            detail: 'Animal registrado en HatoSync Pro'
          }
        ];

    const animal: Animal = {
      id,
      farmId: input.farmId,
      tagNumber: cleanTag,
      rfidCode: input.rfidCode?.trim() || undefined,
      name: input.name.trim(),
      type: input.type,
      breed: input.breed.trim() || 'Holstein',
      lot: input.lot.trim() || 'Lote General',
      status: input.status,
      calvings: Math.max(0, input.calvings),
      del: Math.max(0, input.del),
      dailyProductionLiters: prod,
      history7d,
      weightKg: Math.max(20, input.weightKg),
      bodyCondition: Math.min(5, Math.max(1, input.bodyCondition)),
      lastCalvingDate: input.existing?.lastCalvingDate || (input.type === 'Leche' ? today : '-'),
      withdrawalDays: Math.max(0, input.withdrawalDays),
      daysSinceIA: input.existing?.daysSinceIA ?? 0,
      gestationDays: Math.max(0, input.gestationDays),
      sire: input.sire.trim() || 'No registrado',
      dam: input.dam.trim() || 'No registrada',
      dailyFeedCostUsd: Math.max(0, input.dailyFeedCostUsd),
      events,
      updatedAt: new Date().toISOString()
    };

    await this.animalRepo.save(animal);
  }
}
