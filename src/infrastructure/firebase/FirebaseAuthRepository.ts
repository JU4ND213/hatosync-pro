import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut
} from 'firebase/auth';
import { collection, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { requireAuth, requireDb } from './firebase.config';
import type { AuthUser, Farm } from '@domain/entities/Farm';
import type { CreateFarmInput, IAuthRepository } from '@domain/repositories/IAuthRepository';

export class FirebaseAuthRepository implements IAuthRepository {
  onAuthChange(cb: (user: AuthUser | null) => void): () => void {
    const auth = requireAuth();
    return onAuthStateChanged(auth, (fbUser) => {
      if (!fbUser) {
        cb(null);
        return;
      }
      cb({ uid: fbUser.uid, email: fbUser.email ?? '' });
    });
  }

  async signIn(email: string, password: string): Promise<AuthUser> {
    const auth = requireAuth();
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return { uid: cred.user.uid, email: cred.user.email ?? email };
  }

  async signUp(
    email: string,
    password: string,
    farmInput: CreateFarmInput
  ): Promise<{ user: AuthUser; farm: Farm }> {
    const auth = requireAuth();
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const user: AuthUser = { uid: cred.user.uid, email: cred.user.email ?? email };
    const farm = await this.createFarm(user.uid, user.email, farmInput);
    return { user, farm };
  }

  async signOut(): Promise<void> {
    const auth = requireAuth();
    await firebaseSignOut(auth);
  }

  subscribeUserFarms(
    uid: string,
    onChange: (farms: Farm[]) => void,
    onError: (err: Error) => void
  ): () => void {
    const db = requireDb();
    const ref = collection(db, 'users', uid, 'farms');

    return onSnapshot(
      ref,
      (snap) => {
        const list = snap.docs.map((d) => {
          const data = d.data() as Partial<Farm>;
          return {
            id: d.id,
            name: data.name || 'Finca sin nombre',
            location: data.location || '',
            type: data.type || 'lecheria',
            dailyGoalLiters: data.dailyGoalLiters ?? 250,
            createdAt: data.createdAt || new Date().toISOString()
          };
        });
        onChange(list);
      },
      (err) => onError(err)
    );
  }

  async createFarm(uid: string, email: string, input: CreateFarmInput): Promise<Farm> {
    const db = requireDb();
    const farmRef = doc(collection(db, 'farms'));
    const now = new Date().toISOString();
    const farm: Farm = {
      id: farmRef.id,
      name: input.name.trim() || 'Mi Finca Principal',
      location: input.location.trim() || 'Ecuador',
      type: input.type || 'lecheria',
      dailyGoalLiters: Math.max(0, input.dailyGoalLiters || 250),
      createdAt: now
    };

    await setDoc(farmRef, {
      name: farm.name,
      location: farm.location,
      type: farm.type,
      dailyGoalLiters: farm.dailyGoalLiters,
      createdAt: now,
      ownerUid: uid
    });

    await setDoc(doc(db, 'farms', farm.id, 'members', uid), {
      role: 'owner',
      email,
      joinedAt: now
    });

    await setDoc(doc(db, 'users', uid, 'farms', farm.id), {
      name: farm.name,
      location: farm.location,
      type: farm.type,
      dailyGoalLiters: farm.dailyGoalLiters,
      createdAt: now
    });

    return farm;
  }
}
