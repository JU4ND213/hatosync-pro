export class LocalStoragePrefsAdapter {
  static getNumber(key: string, fallback: number): number {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = Number(raw);
      return Number.isFinite(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  static setNumber(key: string, value: number): void {
    try {
      localStorage.setItem(key, String(value));
    } catch {
      // Sin acceso a storage
    }
  }
}
