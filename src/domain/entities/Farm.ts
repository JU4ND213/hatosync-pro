export type FarmType = 'lecheria' | 'carne' | 'mixta';

export interface AuthUser {
  uid: string;
  email: string;
}

export interface Farm {
  id: string;
  name: string;
  location: string;
  type: FarmType;
  dailyGoalLiters: number;
  createdAt: string;
}
