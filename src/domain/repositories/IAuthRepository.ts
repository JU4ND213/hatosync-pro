import type { AuthUser, Farm, FarmType } from '@domain/entities/Farm';

export interface CreateFarmInput {
  name: string;
  location: string;
  type: FarmType;
  dailyGoalLiters: number;
}

export interface IAuthRepository {
  onAuthChange(cb: (user: AuthUser | null) => void): () => void;
  signIn(email: string, password: string): Promise<AuthUser>;
  signUp(
    email: string,
    password: string,
    farmInput: CreateFarmInput
  ): Promise<{ user: AuthUser; farm: Farm }>;
  signOut(): Promise<void>;
  subscribeUserFarms(
    uid: string,
    onChange: (farms: Farm[]) => void,
    onError: (err: Error) => void
  ): () => void;
  createFarm(uid: string, email: string, input: CreateFarmInput): Promise<Farm>;
}
