import type { IAnimalRepository } from '@domain/repositories/IAnimalRepository';

export class DeleteAnimalUseCase {
  private readonly animalRepo: IAnimalRepository;

  constructor(animalRepo: IAnimalRepository) {
    this.animalRepo = animalRepo;
  }

  async execute(farmId: string, animalId: string): Promise<void> {
    await this.animalRepo.delete(farmId, animalId);
  }
}
