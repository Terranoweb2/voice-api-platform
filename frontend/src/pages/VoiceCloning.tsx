import React, { useState, useRef, useEffect } from 'react';
import { Upload, Play, Download, Mic, Volume2, Trash2, Save, Loader, Key, ExternalLink, AlertCircle } from 'lucide-react';

export default function VoiceCloning() {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioURL, setAudioURL] = useState<string>('');
  const [text, setText] = useState('Bonjour ! Ceci est un test de clonage de voix avec XTTS v2.');
  const [language, setLanguage] = useState('fr');
  const [voiceName, setVoiceName] = useState('');
  const [generatedAudio, setGeneratedAudio] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [savedVoices, setSavedVoices] = useState<any[]>([]);
  const [apiKey, setApiKey] = useState<string>('');
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const generatedAudioRef = useRef<HTMLAudioElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Load API key from localStorage on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('voice_api_key');
    if (savedKey) {
      setApiKey(savedKey);
      setShowApiKeyInput(false);
    } else {
      setShowApiKeyInput(true);
    }
  }, []);

  // Load saved voices when API key is available
  useEffect(() => {
    if (apiKey) {
      loadSavedVoices();
      localStorage.setItem('voice_api_key', apiKey);
    }
  }, [apiKey]);

  const loadSavedVoices = async () => {
    if (!apiKey) return;

    try {
      const response = await fetch('/v1/voices/clone/list', {
        headers: {
          'x-api-key': apiKey
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSavedVoices(data.voices || []);
      }
    } catch (error) {
      console.error('Error loading saved voices:', error);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setAudioFile(file);
      setAudioURL(URL.createObjectURL(file));
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(audioBlob);
        setAudioURL(url);
        setAudioFile(new File([audioBlob], 'recorded_voice.wav', { type: 'audio/wav' }));

        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Erreur lors de l\'accès au microphone');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const generateClonedVoice = async () => {
    if (!audioFile || !text) {
      alert('Veuillez uploader un fichier audio et entrer du texte');
      return;
    }

    if (!apiKey) {
      alert('Veuillez d\'abord entrer votre API key');
      setShowApiKeyInput(true);
      return;
    }

    setIsGenerating(true);

    try {
      const formData = new FormData();
      formData.append('audio', audioFile);
      formData.append('text', text);
      formData.append('language', language);

      const response = await fetch('/v1/tts/clone', {
        method: 'POST',
        headers: {
          'x-api-key': apiKey
        },
        body: formData
      });

      if (response.ok) {
        const audioBlob = await response.blob();
        const url = URL.createObjectURL(audioBlob);
        setGeneratedAudio(url);

        // Auto-play
        setTimeout(() => {
          if (generatedAudioRef.current) {
            generatedAudioRef.current.play();
          }
        }, 100);
      } else {
        const error = await response.json().catch(() => ({ error: 'Génération échouée' }));
        if (response.status === 401 || response.status === 403) {
          alert('API key invalide. Veuillez vérifier votre clé.');
          setShowApiKeyInput(true);
        } else {
          alert(`Erreur: ${error.error || 'Génération échouée'}`);
        }
      }
    } catch (error) {
      console.error('Error generating cloned voice:', error);
      alert('Erreur lors de la génération');
    } finally {
      setIsGenerating(false);
    }
  };

  const saveVoice = async () => {
    if (!audioFile || !voiceName) {
      alert('Veuillez entrer un nom et uploader un fichier audio');
      return;
    }

    if (!apiKey) {
      alert('Veuillez d\'abord entrer votre API key');
      setShowApiKeyInput(true);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('audio', audioFile);
      formData.append('voice_name', voiceName);
      formData.append('language', language);

      const response = await fetch('/v1/voices/clone/save', {
        method: 'POST',
        headers: {
          'x-api-key': apiKey
        },
        body: formData
      });

      if (response.ok) {
        alert('Voix sauvegardée avec succès !');
        setVoiceName('');
        loadSavedVoices();
      } else {
        const error = await response.json().catch(() => ({ error: 'Sauvegarde échouée' }));
        alert(`Erreur: ${error.error}`);
      }
    } catch (error) {
      console.error('Error saving voice:', error);
      alert('Erreur lors de la sauvegarde');
    }
  };

  const downloadAudio = () => {
    if (generatedAudio) {
      const a = document.createElement('a');
      a.href = generatedAudio;
      a.download = `cloned_voice_${Date.now()}.wav`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-800 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-4">
            🎤 Clonage de Voix XTTS v2
          </h1>
          <p className="text-xl text-purple-200">
            Clonez n'importe quelle voix avec 6-30 secondes d'audio
          </p>
        </div>

        {/* API Key Input/Status */}
        {showApiKeyInput ? (
          <div className="mb-8 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-lg rounded-2xl p-6 border-2 border-yellow-500/50 shadow-2xl">
            <div className="flex items-start gap-4">
              <AlertCircle className="w-8 h-8 text-yellow-300 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-white mb-3 flex items-center gap-2">
                  <Key className="w-6 h-6" />
                  Configuration Requise
                </h3>
                <div className="bg-white/10 rounded-lg p-4 mb-4">
                  <p className="text-white font-semibold mb-2">📋 Comment obtenir votre API Key:</p>
                  <ol className="text-white/90 space-y-2 text-sm list-decimal list-inside">
                    <li>Connectez-vous à votre <strong>tableau de bord</strong> Voice API Platform</li>
                    <li>Allez dans la section <strong>"API Keys"</strong> ou <strong>"Paramètres"</strong></li>
                    <li>Cliquez sur <strong>"Créer une nouvelle clé"</strong></li>
                    <li>Copiez la clé générée (format: <code className="bg-black/30 px-2 py-1 rounded">vapi_...</code>)</li>
                    <li>Collez-la ci-dessous</li>
                  </ol>
                </div>

                <div className="flex gap-3 mb-3">
                  <input
                    type="text"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Collez votre API key ici (vapi_...)"
                    className="flex-1 px-4 py-3 rounded-lg bg-white/20 text-white border-2 border-white/30
                             focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 placeholder-white/50
                             font-mono text-sm"
                  />
                  <button
                    onClick={() => {
                      if (apiKey && apiKey.startsWith('vapi_')) {
                        setShowApiKeyInput(false);
                        localStorage.setItem('voice_api_key', apiKey);
                      } else {
                        alert('Format invalide. L\'API key doit commencer par "vapi_"');
                      }
                    }}
                    className="px-8 py-3 rounded-lg font-bold text-white bg-yellow-600 hover:bg-yellow-700
                             transition-all shadow-lg hover:shadow-xl"
                  >
                    Valider
                  </button>
                </div>

                <div className="flex items-center gap-2 text-blue-300 text-sm">
                  <ExternalLink className="w-4 h-4" />
                  <a href="/dashboard" className="hover:underline font-medium">
                    Aller au tableau de bord pour créer une API key
                  </a>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-6 bg-green-500/20 backdrop-blur-lg rounded-xl p-4 border border-green-500/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-white font-medium">API Key configurée</span>
              <code className="bg-black/30 px-3 py-1 rounded text-white/80 text-sm font-mono">
                {apiKey.substring(0, 15)}...
              </code>
            </div>
            <button
              onClick={() => {
                setShowApiKeyInput(true);
                setApiKey('');
                localStorage.removeItem('voice_api_key');
              }}
              className="text-white/70 hover:text-white text-sm underline"
            >
              Changer
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Upload & Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upload Section */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <Upload className="w-7 h-7" />
                1. Fournir un Échantillon Audio
              </h2>

              <div className="space-y-4">
                {/* File Upload */}
                <div>
                  <label className="block text-white mb-2 font-medium">
                    Choisir un fichier
                  </label>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleFileUpload}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white border border-white/30
                             file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0
                             file:bg-purple-600 file:text-white file:cursor-pointer hover:file:bg-purple-700"
                  />
                </div>

                {/* Or Record */}
                <div className="text-center">
                  <span className="text-white/70">— OU —</span>
                </div>

                <div>
                  <button
                    onClick={isRecording ? stopRecording : startRecording}
                    className={`w-full py-4 rounded-lg font-semibold text-white transition-all duration-300
                               flex items-center justify-center gap-3 ${
                      isRecording
                        ? 'bg-red-600 hover:bg-red-700 animate-pulse'
                        : 'bg-purple-600 hover:bg-purple-700'
                    }`}
                  >
                    <Mic className="w-5 h-5" />
                    {isRecording ? 'Arrêter l\'Enregistrement' : 'Enregistrer votre Voix'}
                  </button>
                </div>

                {/* Audio Preview */}
                {audioURL && (
                  <div className="mt-4 p-4 bg-white/5 rounded-lg">
                    <p className="text-white mb-2">Aperçu Audio:</p>
                    <audio ref={audioRef} src={audioURL} controls className="w-full" />
                  </div>
                )}
              </div>
            </div>

            {/* Text Input Section */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <Volume2 className="w-7 h-7" />
                2. Texte à Synthétiser
              </h2>

              <div className="space-y-4">
                {/* Language Selector */}
                <div>
                  <label className="block text-white mb-2 font-medium">Langue</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white border border-white/30
                             focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="fr">🇫🇷 Français</option>
                    <option value="en">🇺🇸 English</option>
                    <option value="es">🇪🇸 Español</option>
                    <option value="it">🇮🇹 Italiano</option>
                    <option value="de">🇩🇪 Deutsch</option>
                    <option value="pt">🇵🇹 Português</option>
                    <option value="pl">🇵🇱 Polski</option>
                    <option value="tr">🇹🇷 Türkçe</option>
                    <option value="ru">🇷🇺 Русский</option>
                    <option value="nl">🇳🇱 Nederlands</option>
                    <option value="cs">🇨🇿 Čeština</option>
                    <option value="ar">🇸🇦 العربية</option>
                    <option value="zh-cn">🇨🇳 中文</option>
                    <option value="ja">🇯🇵 日本語</option>
                    <option value="ko">🇰🇷 한국어</option>
                    <option value="hu">🇭🇺 Magyar</option>
                  </select>
                </div>

                {/* Text Area */}
                <div>
                  <label className="block text-white mb-2 font-medium">
                    Texte (max 500 caractères)
                  </label>
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value.slice(0, 500))}
                    rows={5}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white border border-white/30
                             focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                    placeholder="Entrez le texte que vous voulez synthétiser avec la voix clonée..."
                  />
                  <div className="text-right text-white/60 text-sm mt-1">
                    {text.length}/500
                  </div>
                </div>

                {/* Generate Button */}
                <button
                  onClick={generateClonedVoice}
                  disabled={!audioFile || !text || isGenerating || !apiKey}
                  className="w-full py-4 rounded-lg font-bold text-white transition-all duration-300
                           flex items-center justify-center gap-3 text-lg
                           bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700
                           disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                >
                  {isGenerating ? (
                    <>
                      <Loader className="w-6 h-6 animate-spin" />
                      Génération en cours...
                    </>
                  ) : (
                    <>
                      <Play className="w-6 h-6" />
                      Générer avec la Voix Clonée
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Generated Audio Section */}
            {generatedAudio && (
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <Volume2 className="w-7 h-7" />
                  Audio Généré
                </h2>

                <audio ref={generatedAudioRef} src={generatedAudio} controls className="w-full mb-4" />

                <button
                  onClick={downloadAudio}
                  className="w-full py-3 rounded-lg font-semibold text-white transition-all duration-300
                           flex items-center justify-center gap-3
                           bg-green-600 hover:bg-green-700"
                >
                  <Download className="w-5 h-5" />
                  Télécharger l'Audio
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Save & Saved Voices */}
          <div className="space-y-6">
            {/* Save Voice */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-white/20">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Save className="w-6 h-6" />
                Sauvegarder cette Voix
              </h3>

              <div className="space-y-3">
                <input
                  type="text"
                  value={voiceName}
                  onChange={(e) => setVoiceName(e.target.value)}
                  placeholder="Nom de la voix"
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white border border-white/30
                           focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-white/50"
                />

                <button
                  onClick={saveVoice}
                  disabled={!audioFile || !voiceName || !apiKey}
                  className="w-full py-3 rounded-lg font-semibold text-white transition-all duration-300
                           bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Sauvegarder
                </button>
              </div>
            </div>

            {/* Saved Voices */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-white/20">
              <h3 className="text-xl font-bold text-white mb-4">
                Voix Sauvegardées ({savedVoices.length})
              </h3>

              {savedVoices.length === 0 ? (
                <p className="text-white/60 text-center py-4">
                  Aucune voix sauvegardée
                </p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {savedVoices.map((voice: any, index: number) => (
                    <div
                      key={index}
                      className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-white font-medium">{voice.name}</p>
                          <p className="text-white/60 text-sm">{voice.language?.toUpperCase()}</p>
                        </div>
                        <button className="text-red-400 hover:text-red-300">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tips */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-white/20">
              <h3 className="text-xl font-bold text-white mb-4">💡 Conseils</h3>
              <ul className="text-white/80 space-y-2 text-sm">
                <li>✓ Utilisez 6-30 secondes d'audio</li>
                <li>✓ Qualité audio élevée recommandée</li>
                <li>✓ Parlez clairement et naturellement</li>
                <li>✓ Évitez le bruit de fond</li>
                <li>✓ Supporte 16+ langues</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
