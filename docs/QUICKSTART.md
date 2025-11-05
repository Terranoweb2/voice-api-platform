# Démarrage Rapide

## 1. Créer un compte

Rendez-vous sur `https://app.VOTRE-DOMAINE.com/signup`

## 2. Choisir un plan

Après inscription, sélectionnez un plan d'abonnement (Starter, Pro, Enterprise)

## 3. Créer une clé API

Dans le portail, allez dans **API Keys** → **Create New Key**

**Attention:** La clé est affichée une seule fois. Sauvegardez-la !

## 4. Tester l'API

### TTS (Text-to-Speech)

```bash
curl -H "x-api-key: vapi_VOTRE_CLE" \
  -H "Content-Type: application/json" \
  -d '{"text":"Bonjour depuis mon API vocale","voice":"fr_FR-siwis-medium"}' \
  -o output.wav \
  https://api.VOTRE-DOMAINE.com/v1/tts

# Écouter le fichier
play output.wav  # ou vlc output.wav
```

### STT (Speech-to-Text)

```bash
curl -H "x-api-key: vapi_VOTRE_CLE" \
  -F "audio=@sample.wav" \
  https://api.VOTRE-DOMAINE.com/v1/stt
```

## 5. Exemples de code

### JavaScript (Node.js)

```javascript
const API_KEY = 'vapi_VOTRE_CLE';
const API_URL = 'https://api.VOTRE-DOMAINE.com';

// TTS
const response = await fetch(`${API_URL}/v1/tts`, {
  method: 'POST',
  headers: {
    'x-api-key': API_KEY,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    text: 'Bonjour depuis JavaScript',
    voice: 'fr_FR-siwis-medium',
  }),
});

const audioBlob = await response.blob();
// Sauvegarder ou jouer
```

### Python

```python
import requests

API_KEY = 'vapi_VOTRE_CLE'
API_URL = 'https://api.VOTRE-DOMAINE.com'

# TTS
response = requests.post(
    f'{API_URL}/v1/tts',
    headers={'x-api-key': API_KEY},
    json={'text': 'Bonjour depuis Python', 'voice': 'fr_FR-siwis-medium'}
)

with open('output.wav', 'wb') as f:
    f.write(response.content)

# STT
with open('sample.wav', 'rb') as f:
    response = requests.post(
        f'{API_URL}/v1/stt',
        headers={'x-api-key': API_KEY},
        files={'audio': f}
    )
    print(response.json()['text'])
```

## 6. Surveiller l'usage

Dashboard: `https://app.VOTRE-DOMAINE.com/usage`

Affiche:
- Secondes audio consommées / quota
- Nombre de requêtes / quota
- Répartition STT/TTS
