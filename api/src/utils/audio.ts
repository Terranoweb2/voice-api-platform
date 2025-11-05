/**
 * Estime la durée d'un fichier audio WAV à partir de sa taille
 * Formule: durée (s) = taille / (sample_rate * channels * bits_per_sample / 8)
 * Par défaut: 16kHz mono 16-bit = 32000 bytes/s
 */
export function estimateAudioDuration(sizeInBytes: number, sampleRate = 16000, channels = 1, bitsPerSample = 16): number {
  const bytesPerSecond = (sampleRate * channels * bitsPerSample) / 8;
  return sizeInBytes / bytesPerSecond;
}

/**
 * Parse un en-tête WAV pour extraire la durée exacte
 */
export function parseWavDuration(buffer: Buffer): number | null {
  try {
    if (buffer.length < 44) return null;

    const riff = buffer.toString('ascii', 0, 4);
    if (riff !== 'RIFF') return null;

    const wave = buffer.toString('ascii', 8, 12);
    if (wave !== 'WAVE') return null;

    const sampleRate = buffer.readUInt32LE(24);
    const byteRate = buffer.readUInt32LE(28);
    const dataSize = buffer.readUInt32LE(40);

    if (byteRate === 0) return null;

    return dataSize / byteRate;
  } catch {
    return null;
  }
}

/**
 * Valide qu'un buffer est un fichier WAV valide
 */
export function isValidWav(buffer: Buffer): boolean {
  if (buffer.length < 44) return false;
  const riff = buffer.toString('ascii', 0, 4);
  const wave = buffer.toString('ascii', 8, 12);
  return riff === 'RIFF' && wave === 'WAVE';
}
