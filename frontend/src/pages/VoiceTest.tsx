import React, { useState, useRef, useEffect } from 'react';
import { Play, Download, Volume2, Settings, Mic, AlertCircle } from 'lucide-react';

export default function VoiceTest() {
  const [text, setText] = useState('Bienvenue sur Voice API, votre plateforme de synthèse vocale.');
  const [voice, setVoice] = useState('tts_models/fr/css10/vits');
  const [speed, setSpeed] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [loadingKey, setLoadingKey] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);

  const presetTexts = [
    // Textes pour tester les timbres doux et calmes
    { label: '🎀 Voix Douce FR', text: 'Bonsoir. Détendez-vous et laissez-vous bercer par cette voix apaisante. Tout va bien se passer.', lang: 'fr', mood: 'calm' },
    { label: '💕 Voix Chaleureuse EN', text: 'Hi there! I am so happy to meet you. Your presence brings warmth to this conversation.', lang: 'en', mood: 'warm' },

    // Textes pour tester les timbres professionnels et clairs
    { label: '💼 Professionnelle FR', text: 'Bonjour. Bienvenue dans notre centre de service client. Comment puis-je vous aider aujourd\'hui?', lang: 'fr', mood: 'professional' },
    { label: '📊 Business EN', text: 'Good morning. Today\'s quarterly results show significant growth across all sectors. Let\'s review the key metrics.', lang: 'en', mood: 'business' },

    // Textes pour tester les timbres expressifs et énergiques
    { label: '⚡ Énergique FR', text: 'Incroyable! Cette technologie est absolument fantastique! Écoutez cette qualité exceptionnelle!', lang: 'fr', mood: 'energetic' },
    { label: '🎉 Joyeuse EN', text: 'Wow! This is amazing! I absolutely love how natural and expressive this voice sounds!', lang: 'en', mood: 'joyful' },

    // Textes pour tester les langues latines (mélodieuses)
    { label: '🌺 Mélodieuse ES', text: 'Buenos días. El español es un idioma hermoso y melodioso. Escucha la musicalidad en cada palabra.', lang: 'es', mood: 'melodious' },
    { label: '🎭 Passionnée IT', text: 'Buongiorno! L\'italiano è la lingua dell\'amore e della passione. Ascolta la bellezza di ogni parola.', lang: 'it', mood: 'passionate' },

    // Textes pour tester narration et poésie
    { label: '📖 Narration FR', text: 'Il était une fois, dans un royaume lointain, une princesse qui rêvait d\'aventures extraordinaires. Chaque nuit, elle contemplait les étoiles et imaginait des mondes merveilleux.', lang: 'fr', mood: 'narrative' },
    { label: '🎭 Poésie EN', text: 'The moon rises softly over the ocean waves. Stars twinkle like diamonds in the velvet sky. Nature whispers its ancient secrets to those who listen.', lang: 'en', mood: 'poetic' },

    // Textes pour tester information et actualités
    { label: '📰 Actualités FR', text: 'Dernière minute: une avancée majeure dans le domaine de l\'intelligence artificielle. Les voix synthétiques atteignent un niveau de réalisme sans précédent.', lang: 'fr', mood: 'news' },
    { label: '📡 Tech News EN', text: 'Breaking tech news: Advanced neural networks now generate voices indistinguishable from human speech, marking a revolutionary milestone.', lang: 'en', mood: 'tech' },

    // Textes pour tester assistants virtuels
    { label: '🤖 Assistant FR', text: 'Bonjour! Je suis votre assistante vocale. Je peux vous aider avec vos questions, planifier vos rendez-vous, ou simplement discuter avec vous.', lang: 'fr', mood: 'assistant' },
    { label: '💬 Chatbot EN', text: 'Hello! I\'m here to assist you 24/7. Whether you need information, support, or just want to chat, I\'m always ready to help.', lang: 'en', mood: 'helpful' },
  ];

  const voices = [
    // ══════════════ VOIX MASCULINES ══════════════

    // 🇫🇷 Français
    { value: 'tts_models/fr/mai/tacotron2-DDC', label: '👨 🇫🇷 Français - Clair & Dynamique (Mai)', lang: 'fr', gender: 'M', quality: 'Haute', timbre: 'Clair' },
    { value: 'tts_models/fr/css10/vits', label: '👨 🇫🇷 Français - Grave (CSS10)', lang: 'fr', gender: 'M', quality: 'Haute', timbre: 'Grave' },

    // 🇺🇸 Anglais US
    { value: 'tts_models/en/ljspeech/tacotron2-DDC', label: '👨 🇺🇸 Anglais - Professionnel (LJSpeech)', lang: 'en', gender: 'M', quality: 'Haute', timbre: 'Neutre' },
    { value: 'tts_models/en/ljspeech/glow-tts', label: '👨 🇺🇸 Anglais - Naturel (Glow-TTS)', lang: 'en', gender: 'M', quality: 'Haute', timbre: 'Chaleureux' },
    { value: 'tts_models/en/ljspeech/fast_pitch', label: '👨 🇺🇸 Anglais - Expressif (FastPitch)', lang: 'en', gender: 'M', quality: 'Haute', timbre: 'Énergique' },
    { value: 'tts_models/en/jenny/jenny', label: '👨 🇺🇸 Anglais - Doux (Jenny)', lang: 'en', gender: 'M', quality: 'Très Haute', timbre: 'Doux' },
    { value: 'tts_models/en/sam/tacotron-DDC', label: '👨 🇺🇸 Anglais - Autoritaire (Sam)', lang: 'en', gender: 'M', quality: 'Haute', timbre: 'Grave' },

    // 🇪🇸 Espagnol
    { value: 'tts_models/es/css10/vits', label: '👨 🇪🇸 Espagnol - Mélodieux (CSS10)', lang: 'es', gender: 'M', quality: 'Haute', timbre: 'Chantant' },
    { value: 'tts_models/es/mai/tacotron2-DDC', label: '👨 🇪🇸 Espagnol - Élégant (Mai)', lang: 'es', gender: 'M', quality: 'Haute', timbre: 'Raffiné' },

    // 🇮🇹 Italien
    { value: 'tts_models/it/mai_female/vits', label: '👨 🇮🇹 Italien - Passionné (Mai VITS)', lang: 'it', gender: 'M', quality: 'Haute', timbre: 'Riche' },
    { value: 'tts_models/it/mai_female/glow-tts', label: '👨 🇮🇹 Italien - Lyrique (Mai Glow)', lang: 'it', gender: 'M', quality: 'Haute', timbre: 'Lyrique' },

    // 🇩🇪 Allemand
    { value: 'tts_models/de/thorsten/tacotron2-DDC', label: '👨 🇩🇪 Allemand - Grave (Thorsten)', lang: 'de', gender: 'M', quality: 'Haute', timbre: 'Grave' },

    // ══════════════ VOIX MIXTES ══════════════

    // 🇬🇧 UK Multi-Speaker (Hommes & Femmes)
    { value: 'tts_models/en/vctk/vits', label: '👥 🇬🇧 UK Multi - 109 Voix (H+F)', lang: 'en', gender: 'MF', quality: 'Très Haute', timbre: 'Varié' },
    { value: 'tts_models/en/vctk/fast_pitch', label: '👥 🇬🇧 UK Multi - Rapide (H+F)', lang: 'en', gender: 'MF', quality: 'Haute', timbre: 'Varié' },

    // 🌍 Multilingue
    { value: 'tts_models/multilingual/multi-dataset/your_tts', label: '🌍 YourTTS - 16 Langues (H+F)', lang: 'multi', gender: 'MF', quality: 'Très Haute', timbre: 'Universel' },
  ];

  const quickTests = [
    // Tests Français
    { voice: 'tts_models/fr/mai/tacotron2-DDC', speed: 1.0, label: '👨 FR Mai Clair', text: 'Bienvenue sur notre plateforme!' },
    { voice: 'tts_models/fr/css10/vits', speed: 1.0, label: '👨 FR CSS10 Grave', text: 'Bonjour, comment allez-vous?' },

    // Tests Anglais (variété de timbres)
    { voice: 'tts_models/en/ljspeech/tacotron2-DDC', speed: 1.0, label: '👨 EN LJSpeech Pro', text: 'Welcome to Voice API Platform' },
    { voice: 'tts_models/en/ljspeech/glow-tts', speed: 1.0, label: '👨 EN Glow Naturel', text: 'Hello, how can I help you?' },
    { voice: 'tts_models/en/jenny/jenny', speed: 1.0, label: '👨 EN Jenny Doux', text: 'Hi there, nice to meet you!' },
    { voice: 'tts_models/en/ljspeech/fast_pitch', speed: 1.2, label: '👨 EN FastPitch', text: 'This is amazing technology!' },
    { voice: 'tts_models/en/sam/tacotron-DDC', speed: 1.0, label: '👨 EN Sam', text: 'Good morning, welcome aboard!' },

    // Tests Autres Langues
    { voice: 'tts_models/es/css10/vits', speed: 1.0, label: '👨 ES Espagnol', text: '¡Hola! ¿Cómo estás?' },
    { voice: 'tts_models/it/mai_female/vits', speed: 1.0, label: '👨 IT Italien', text: 'Ciao! Come stai?' },
    { voice: 'tts_models/de/thorsten/tacotron2-DDC', speed: 1.0, label: '👨 DE Allemand', text: 'Guten Tag, wie geht es Ihnen?' },

    // Tests Multi-Speaker
    { voice: 'tts_models/en/vctk/vits', speed: 1.0, label: '👥 UK Multi (109)', text: 'British accent variation' },
    { voice: 'tts_models/multilingual/multi-dataset/your_tts', speed: 1.0, label: '🌍 Multilingue', text: 'Hello, bonjour, hola!' },
  ];

  // Get or create API key on mount
  useEffect(() => {
    initializeApiKey();
  }, []);

  const initializeApiKey = async () => {
    setLoadingKey(true);
    try {
      const token = localStorage.getItem('voice_api_token') || localStorage.getItem('token');

      if (!token) {
        setError('Veuillez vous connecter pour utiliser cette fonctionnalité');
        setLoadingKey(false);
        return;
      }

      // Try to get existing API keys
      const keysResponse = await fetch('https://vocalcloud.space/api/keys', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (keysResponse.ok) {
        const keys = await keysResponse.json();
        const activeKeys = Array.isArray(keys) ? keys.filter((k: any) => k.isActive) : [];

        // If we have an active key, check if we saved its raw value
        if (activeKeys.length > 0) {
          const savedKey = localStorage.getItem('voice_test_temp_key');
          if (savedKey && savedKey.startsWith('vapi_')) {
            setApiKey(savedKey);
            setLoadingKey(false);
            return;
          }
        }
      }

      // Create a temporary API key for testing
      const createResponse = await fetch('https://vocalcloud.space/api/keys', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          label: 'Test de Voix (Auto-généré)',
        }),
      });

      if (!createResponse.ok) {
        throw new Error('Impossible de créer une clé API. Vérifiez que vous avez un plan actif.');
      }

      const data = await createResponse.json();
      const newKey = data.key;

      if (newKey && newKey.startsWith('vapi_')) {
        setApiKey(newKey);
        localStorage.setItem('voice_test_temp_key', newKey);
      } else {
        throw new Error('Clé API invalide reçue du serveur');
      }
    } catch (err: any) {
      console.error('Erreur initializeApiKey:', err);
      setError(err.message);
    } finally {
      setLoadingKey(false);
    }
  };

  const generateSpeech = async () => {
    setLoading(true);
    setError(null);

    try {
      if (!apiKey) {
        setError('Clé API non disponible. Veuillez rafraîchir la page.');
        return;
      }

      const response = await fetch('https://vocalcloud.space/v1/tts', {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          voice,
          speed,
          pitch,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Erreur HTTP: ${response.status}`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      // Revoke old URL
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }

      setAudioUrl(url);

      // Auto-play
      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.play();
        setIsPlaying(true);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const quickTest = async (testVoice: string, testSpeed: number, testText?: string) => {
    setVoice(testVoice);
    setSpeed(testSpeed);
    if (testText) {
      setText(testText);
    }
    setTimeout(() => generateSpeech(), 100);
  };

  const downloadAudio = () => {
    if (!audioUrl) return;

    const a = document.createElement('a');
    a.href = audioUrl;
    a.download = `voice_${Date.now()}.wav`;
    a.click();
  };

  if (loadingKey) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-800 p-6 flex items-center justify-center">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-8 max-w-md">
          <div className="flex items-center gap-3 text-white mb-4">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-white border-t-transparent"></div>
            <h2 className="text-xl font-bold">Initialisation...</h2>
          </div>
          <p className="text-white/80">
            Préparation de votre clé API pour les tests de voix
          </p>
        </div>
      </div>
    );
  }

  if (error && !apiKey) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-800 p-6 flex items-center justify-center">
        <div className="bg-red-500/20 backdrop-blur-lg rounded-2xl border border-red-500 p-8 max-w-md">
          <div className="flex items-start gap-3 text-white">
            <AlertCircle className="w-8 h-8 mt-1 flex-shrink-0" />
            <div>
              <h2 className="text-xl font-bold mb-2">Erreur d'initialisation</h2>
              <p className="mb-4">{error}</p>
              <button
                onClick={() => window.location.href = '/keys'}
                className="bg-white text-purple-900 px-4 py-2 rounded-lg font-semibold hover:bg-white/90 transition-all"
              >
                Gérer mes clés API
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-800 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-4 flex items-center justify-center gap-3">
            <Volume2 className="w-12 h-12" />
            Test des Voix
          </h1>
          <p className="text-white/80 text-lg">
            Testez différentes voix, vitesses et tonalités en temps réel
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Text Input */}
          <div className="lg:col-span-2 space-y-6">
            {/* Text Input Card */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <Mic className="w-6 h-6" />
                Texte à Synthétiser
              </h2>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full h-40 bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/50 focus:outline-none focus:border-white/40 resize-none"
                placeholder="Entrez votre texte ici..."
              />

              {/* Preset Texts */}
              <div className="mt-4 flex flex-wrap gap-2">
                {presetTexts.map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => setText(preset.text)}
                    className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white text-sm transition-all"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Controls Card */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <Settings className="w-6 h-6" />
                Paramètres
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Voice Selection */}
                <div>
                  <label className="block text-white mb-2 font-semibold">Voix</label>
                  <select
                    value={voice}
                    onChange={(e) => setVoice(e.target.value)}
                    className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white focus:outline-none focus:border-white/40"
                  >
                    {voices.map((v) => (
                      <option key={v.value} value={v.value} className="bg-purple-900">
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Speed Control */}
                <div>
                  <label className="block text-white mb-2 font-semibold">
                    Vitesse: <span className="text-pink-300">{speed.toFixed(1)}x</span>
                  </label>
                  <input
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.1"
                    value={speed}
                    onChange={(e) => setSpeed(parseFloat(e.target.value))}
                    className="w-full h-3 bg-white/20 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <div className="flex justify-between text-xs text-white/60 mt-1">
                    <span>Lent</span>
                    <span>Normal</span>
                    <span>Rapide</span>
                  </div>
                </div>

                {/* Pitch Control */}
                <div>
                  <label className="block text-white mb-2 font-semibold">
                    Tonalité: <span className="text-pink-300">{pitch.toFixed(1)}x</span>
                  </label>
                  <input
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.1"
                    value={pitch}
                    onChange={(e) => setPitch(parseFloat(e.target.value))}
                    className="w-full h-3 bg-white/20 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <div className="flex justify-between text-xs text-white/60 mt-1">
                    <span>Grave</span>
                    <span>Normal</span>
                    <span>Aigu</span>
                  </div>
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={generateSpeech}
                disabled={loading || !text.trim()}
                className="w-full mt-6 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Génération en cours...
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    Générer la Voix
                  </>
                )}
              </button>

              {/* Error Message */}
              {error && (
                <div className="mt-4 bg-red-500/20 border border-red-500 rounded-lg p-4 text-white">
                  <strong>Erreur:</strong> {error}
                </div>
              )}

              {/* Audio Player */}
              {audioUrl && (
                <div className="mt-6 bg-white/10 rounded-xl p-4 border border-white/20">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-white font-semibold">Audio Généré</h3>
                    <button
                      onClick={downloadAudio}
                      className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-all"
                    >
                      <Download className="w-4 h-4" />
                      Télécharger
                    </button>
                  </div>

                  <audio
                    ref={audioRef}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onEnded={() => setIsPlaying(false)}
                    className="w-full"
                    controls
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Quick Tests */}
          <div className="space-y-6">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
              <h2 className="text-2xl font-bold text-white mb-4">
                Tests Rapides
              </h2>
              <p className="text-white/70 text-sm mb-4">
                Cliquez pour tester rapidement
              </p>

              <div className="space-y-3">
                {quickTests.map((test, idx) => (
                  <button
                    key={idx}
                    onClick={() => quickTest(test.voice, test.speed, test.text)}
                    disabled={loading}
                    className="w-full bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 rounded-xl p-4 text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed text-left"
                  >
                    <div className="font-semibold">{test.label}</div>
                    <div className="text-sm text-white/60 mt-1">
                      Vitesse: {test.speed.toFixed(1)}x
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Info Card */}
            <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
              <h3 className="text-white font-bold mb-2">💡 Conseil</h3>
              <p className="text-white/80 text-sm">
                Essayez différentes combinaisons de voix, vitesse et tonalité pour trouver
                le style parfait pour votre application.
              </p>
            </div>

            {/* Stats Card */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
              <h3 className="text-white font-bold mb-3">📊 Statistiques</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-white/80">
                  <span>Longueur du texte:</span>
                  <span className="font-semibold">{text.length} caractères</span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>Voix sélectionnée:</span>
                  <span className="font-semibold">
                    {voices.find(v => v.value === voice)?.label.replace(/[🇫🇷🇺🇸🇬🇧🇪🇸🇩🇪🇮🇹]/g, '').trim()}
                  </span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>Paramètres:</span>
                  <span className="font-semibold">
                    {speed.toFixed(1)}x / {pitch.toFixed(1)}x
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: linear-gradient(135deg, #ec4899, #8b5cf6);
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        }

        .slider::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: linear-gradient(135deg, #ec4899, #8b5cf6);
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        }
      `}} />
    </div>
  );
}
