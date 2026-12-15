export interface IRfidScanner {
  startListening(onTagScanned: (rfidCode: string) => void): () => void;
}
