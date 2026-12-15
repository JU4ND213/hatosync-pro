import { DeleteAnimalUseCase } from '@application/animal/DeleteAnimalUseCase';
import { LogAnimalEventUseCase } from '@application/animal/LogAnimalEventUseCase';
import { SaveAnimalUseCase } from '@application/animal/SaveAnimalUseCase';
import { GetMilkHistoryUseCase } from '@application/production/GetMilkHistoryUseCase';
import { FirebaseAuthRepository } from '@infrastructure/firebase/FirebaseAuthRepository';
import { FirestoreAnimalRepository } from '@infrastructure/firebase/FirestoreAnimalRepository';
import { FirestoreMilkRepository } from '@infrastructure/firebase/FirestoreMilkRepository';
import { HidRfidScannerAdapter } from '@infrastructure/hardware/HidRfidScannerAdapter';

const authRepository = new FirebaseAuthRepository();
const animalRepository = new FirestoreAnimalRepository();
const milkRepository = new FirestoreMilkRepository();
const rfidScanner = new HidRfidScannerAdapter();

export const container = {
  authRepository,
  animalRepository,
  milkRepository,
  rfidScanner,
  saveAnimalUseCase: new SaveAnimalUseCase(animalRepository),
  deleteAnimalUseCase: new DeleteAnimalUseCase(animalRepository),
  logAnimalEventUseCase: new LogAnimalEventUseCase(animalRepository, milkRepository),
  getMilkHistoryUseCase: new GetMilkHistoryUseCase(milkRepository)
};
