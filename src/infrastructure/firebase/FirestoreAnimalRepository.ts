import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc
} from 'firebase/firestore';
import { requireDb } from './firebase.config';
import type { Animal } from '@domain/entities/Animal';
import type { IAnimalRepository } from '@domain/repositories/IAnimalRepository';

function sanitizeObject<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined)
  );
}

function normalizeAnimal(id: string, farmId: string, raw: Record<string, unknown>): Animal {
  const prod = Number(raw.dailyProductionLiters ?? raw.lastMilkingLiters ?? 0);
  const weight = Number(raw.weightKg ?? 520);
  return {
    id,
    farmId,
    tagNumber: String(raw.tagNumber ?? id),
    rfidCode: raw.rfidCode ? String(raw.rfidCode) : undefined,
    name: String(raw.name ?? 'Sin nombre'),
    type: raw.type === 'Carne' ? 'Carne' : 'Leche',
    breed: String(raw.breed ?? 'Holstein'),
    lot: String(raw.lot ?? 'Lote General'),
    status: (raw.status as Animal['status']) || 'En Ordeño',
    calvings: Number(raw.calvings ?? 0),
    del: Number(raw.del ?? raw.daysOpen ?? 0),
    dailyProductionLiters: prod,
    history7d: Array.isArray(raw.history7d) ? (raw.history7d as number[]) : [prod, prod, prod, prod, prod, prod, prod],
    weightKg: weight,
    bodyCondition: Number(raw.bodyCondition ?? 3.25),
    lastCalvingDate: raw.lastCalvingDate ? String(raw.lastCalvingDate) : '-',
    withdrawalDays: Number(raw.withdrawalDays ?? 0),
    daysSinceIA: Number(raw.daysSinceIA ?? 0),
    gestationDays: Number(raw.gestationDays ?? 0),
    sire: String(raw.sire ?? 'No registrado'),
    dam: String(raw.dam ?? 'No registrada'),
    dailyFeedCostUsd: Number(raw.dailyFeedCostUsd ?? 6.4),
    events: Array.isArray(raw.events) ? (raw.events as Animal['events']) : [],
    updatedAt: String(raw.updatedAt ?? new Date().toISOString())
  };
}

export class FirestoreAnimalRepository implements IAnimalRepository {
  subscribeByFarm(
    farmId: string,
    onChange: (animals: Animal[]) => void,
    onError: (error: Error) => void
  ): () => void {
    const db = requireDb();
    const ref = collection(db, 'farms', farmId, 'animals');
    const q = query(ref, orderBy('tagNumber', 'asc'));

    return onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) =>
          normalizeAnimal(d.id, farmId, d.data() as Record<string, unknown>)
        );
        onChange(list);
      },
      (err) => onError(err)
    );
  }

  async save(animal: Animal): Promise<void> {
    const db = requireDb();
    const ref = doc(db, 'farms', animal.farmId, 'animals', animal.id);
    const payload = sanitizeObject({
      ...animal,
      updatedAt: new Date().toISOString()
    });
    await setDoc(ref, payload, { merge: true });
  }

  async delete(farmId: string, animalId: string): Promise<void> {
    const db = requireDb();
    const ref = doc(db, 'farms', farmId, 'animals', animalId);
    await deleteDoc(ref);
  }
}
