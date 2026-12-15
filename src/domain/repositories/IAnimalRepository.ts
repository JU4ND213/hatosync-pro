import type { Animal } from '@domain/entities/Animal';

export interface IAnimalRepository {
  subscribeByFarm(
    farmId: string,
    onChange: (animals: Animal[]) => void,
    onError: (error: Error) => void
  ): () => void;
  save(animal: Animal): Promise<void>;
  delete(farmId: string, animalId: string): Promise<void>;
}
