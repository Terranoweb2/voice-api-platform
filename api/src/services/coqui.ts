import fetch from 'node-fetch';
import { env } from '../config/env';
import { Readable } from 'stream';

export interface TTSOptions {
  text: string;
  voice?: string;
  speed?: number;
  pitch?: number;
}

/**
 * Service pour générer de l'audio avec Coqui TTS
 * Retourne un stream audio WAV
 */
export async function generateSpeech(options: TTSOptions): Promise<{ audio: Readable; duration: number }> {
  const {
    text,
    voice = 'tts_models/fr/css10/vits',
    speed = 1.0,
    pitch = 1.0
  } = options;

  // Coqui TTS API endpoint
  const url = `${env.COQUI_URL || 'http://coqui:5002'}/tts`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text,
      voice,
      speed,
      pitch
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Coqui TTS API error: ${response.status} - ${error}`);
  }

  // Estimer la durée (rough: 150 mots/min en français * speed factor)
  const words = text.split(/\s+/).length;
  const estimatedDuration = ((words / 150) * 60) / speed;

  return {
    audio: response.body as unknown as Readable,
    duration: estimatedDuration,
  };
}

/**
 * Obtenir la liste des voix disponibles
 */
export async function getAvailableVoices(): Promise<any> {
  const url = `${env.COQUI_URL || 'http://coqui:5002'}/voices`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch available voices: ${response.status}`);
  }

  return response.json();
}
