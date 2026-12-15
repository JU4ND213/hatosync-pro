import { useEffect, useMemo, useState } from 'react';
import type { Animal } from '@domain/entities/Animal';
import { ActionListService } from '@domain/services/ActionListService';
import { PredictiveRadarService } from '@domain/services/PredictiveRadarService';
import { container } from '@infrastructure/di/container';

export function useHerd(farmId: string | null) {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [loading, setLoading] = useState<boolean>(Boolean(farmId));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!farmId) {
      setAnimals([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    return container.animalRepository.subscribeByFarm(
      farmId,
      (list) => {
        setAnimals(list);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
  }, [farmId]);

  const alerts = useMemo(() => PredictiveRadarService.evaluateHerd(animals), [animals]);
  const actions = useMemo(() => ActionListService.build(animals), [animals]);

  return { animals, alerts, actions, loading, error };
}
