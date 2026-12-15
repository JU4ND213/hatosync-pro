import { useEffect, useState } from 'react';
import type { AuthUser, Farm } from '@domain/entities/Farm';
import type { CreateFarmInput } from '@domain/repositories/IAuthRepository';
import { container } from '@infrastructure/di/container';
import { isFirebaseConfigured } from '@infrastructure/firebase/firebase.config';
import { useAppStore } from '@presentation/store/useAppStore';

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [farmsLoaded, setFarmsLoaded] = useState<boolean>(false);
  const { activeFarmId, setActiveFarmId, addToast } = useAppStore();

  useEffect(() => {
    if (!isFirebaseConfigured) return;

    return container.authRepository.onAuthChange((nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setFarms([]);
        setFarmsLoaded(false);
        setActiveFarmId(null);
      }
      setLoading(false);
    });
  }, [setActiveFarmId]);

  useEffect(() => {
    if (!user) return;
    setFarmsLoaded(false);

    return container.authRepository.subscribeUserFarms(
      user.uid,
      (list) => {
        setFarms(list);
        setFarmsLoaded(true);
      },
      (err) => {
        setFarmsLoaded(true);
        addToast('Error leyendo fincas: ' + err.message, 'error');
      }
    );
  }, [user, addToast]);

  useEffect(() => {
    if (farms.length === 0) {
      if (farmsLoaded && activeFarmId !== null) {
        setActiveFarmId(null);
      }
      return;
    }
    if (!activeFarmId || !farms.some((f) => f.id === activeFarmId)) {
      setActiveFarmId(farms[0].id);
    }
  }, [farms, farmsLoaded, activeFarmId, setActiveFarmId]);

  const createNewFarm = async (input: CreateFarmInput): Promise<Farm | null> => {
    if (!user) return null;
    const farm = await container.authRepository.createFarm(user.uid, user.email, input);
    setActiveFarmId(farm.id);
    addToast('Finca "' + farm.name + '" creada y sincronizada en Firestore.');
    return farm;
  };

  return { user, farms, loading, farmsLoaded, createNewFarm };
}
