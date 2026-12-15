import { addDoc, collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { requireDb } from './firebase.config';
import type { MilkRecord } from '@domain/entities/MilkRecord';
import type { IMilkRepository } from '@domain/repositories/IMilkRepository';

export class FirestoreMilkRepository implements IMilkRepository {
  async logRecord(record: Omit<MilkRecord, 'id'>): Promise<MilkRecord> {
    const db = requireDb();
    const ref = collection(db, 'farms', record.farmId, 'milkRecords');
    const created = await addDoc(ref, record);
    return { ...record, id: created.id };
  }

  async getRecentByFarm(farmId: string, maxItems = 200): Promise<MilkRecord[]> {
    const db = requireDb();
    const ref = collection(db, 'farms', farmId, 'milkRecords');
    const q = query(ref, orderBy('recordedAt', 'desc'), limit(maxItems));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((d) => ({
      ...(d.data() as Omit<MilkRecord, 'id'>),
      id: d.id
    }));
  }
}
