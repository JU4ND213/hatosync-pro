import type { IRfidScanner } from '@domain/repositories/IRfidScanner';

export class HidRfidScannerAdapter implements IRfidScanner {
  startListening(onTagScanned: (rfidCode: string) => void): () => void {
    let buffer = '';
    let lastTime = 0;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTypingField =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
      if (isTypingField) return;

      const now = Date.now();
      if (now - lastTime > 80) {
        buffer = '';
      }
      lastTime = now;

      if (event.key === 'Enter') {
        if (buffer.length >= 6) {
          onTagScanned(buffer.trim());
        }
        buffer = '';
        return;
      }

      if (event.key.length === 1) {
        buffer += event.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }
}
