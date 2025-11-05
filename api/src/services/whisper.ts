import FormData from 'form-data';
import fetch from 'node-fetch';
import { env } from '../config/env';

export interface TranscriptionResult {
  text: string;
  duration?: number;
}

/**
 * Service pour appeler faster-whisper-server (STT)
 */
export async function transcribeAudio(audioBuffer: Buffer, filename: string): Promise<TranscriptionResult> {
  const formData = new FormData();
  formData.append('audio_file', audioBuffer, {
    filename,
    contentType: 'audio/wav',
  });

  const response = await fetch(`${env.WHISPER_URL}/v1/audio/transcriptions`, {
    method: 'POST',
    body: formData as any,
    headers: formData.getHeaders(),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Whisper API error: ${response.status} - ${error}`);
  }

  const result = await response.json() as any;
  return {
    text: result.text || '',
    duration: result.duration,
  };
}
