#!/usr/bin/env python3
"""
Coqui TTS Server with XTTS v2 Voice Cloning
Professional voice synthesis and cloning for Voice API Platform
"""

from flask import Flask, request, send_file, jsonify
from TTS.api import TTS
import io
import tempfile
import os
import logging
import warnings
import json
import base64
from werkzeug.utils import secure_filename

# Suppress PyTorch warnings
warnings.filterwarnings('ignore', category=FutureWarning)

app = Flask(__name__)
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configuration
UPLOAD_FOLDER = '/app/uploads'
CLONED_VOICES_FOLDER = '/app/cloned_voices'
ALLOWED_EXTENSIONS = {'wav', 'mp3', 'flac', 'ogg'}

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(CLONED_VOICES_FOLDER, exist_ok=True)

# Initialize TTS models
MODELS = {}
XTTS_MODEL = None

def patch_torch_load():
    """Patch torch.load for PyTorch 2.6 compatibility"""
    import torch
    original_load = torch.load

    def patched_load(*args, **kwargs):
        kwargs['weights_only'] = False
        return original_load(*args, **kwargs)

    torch.load = patched_load

# Apply patch at startup
patch_torch_load()

def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def load_model(model_name):
    """Load and cache TTS model"""
    if model_name not in MODELS:
        logger.info(f"Loading model: {model_name}")
        try:
            MODELS[model_name] = TTS(model_name=model_name, progress_bar=False, gpu=False)
            logger.info(f"✓ Successfully loaded: {model_name}")
        except Exception as e:
            logger.error(f"✗ Failed to load {model_name}: {e}")
            raise
    return MODELS[model_name]

def load_xtts():
    """Load XTTS v2 model for voice cloning"""
    global XTTS_MODEL
    if XTTS_MODEL is None:
        logger.info("Loading XTTS v2 model for voice cloning...")
        try:
            XTTS_MODEL = TTS(model_name="tts_models/multilingual/multi-dataset/xtts_v2", progress_bar=False, gpu=False)
            logger.info("✓ XTTS v2 loaded successfully")
        except Exception as e:
            logger.error(f"✗ Failed to load XTTS v2: {e}")
            raise
    return XTTS_MODEL

# Default models to pre-load
DEFAULT_MODELS = [
    "tts_models/fr/css10/vits",
    "tts_models/en/ljspeech/tacotron2-DDC",
]

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "models_loaded": len(MODELS),
        "xtts_loaded": XTTS_MODEL is not None,
        "voice_cloning_enabled": True
    })

@app.route('/tts', methods=['POST'])
def text_to_speech():
    """
    Standard TTS endpoint for pre-trained voices

    Request body:
    {
        "text": "Text to synthesize",
        "voice": "tts_models/fr/css10/vits",
        "speed": 1.0,
        "pitch": 1.0
    }
    """
    try:
        data = request.get_json()

        if not data or 'text' not in data:
            return jsonify({"error": "Missing 'text' field"}), 400

        text = data['text']
        voice = data.get('voice', 'tts_models/fr/css10/vits')

        logger.info(f"TTS Request: voice={voice}, text_len={len(text)}")

        # Load model
        tts = load_model(voice)

        # Create temporary file
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp_file:
            tmp_path = tmp_file.name

        try:
            # Check for multi-speaker/multi-lingual support
            speaker = None
            language = None

            if hasattr(tts, 'speakers') and tts.speakers:
                speaker = tts.speakers[0]
                logger.info(f"Using speaker: {speaker}")

            if hasattr(tts, 'languages') and tts.languages:
                language = 'en'
                logger.info(f"Using language: {language}")

            # Generate speech
            kwargs = {'text': text, 'file_path': tmp_path}
            if speaker:
                kwargs['speaker'] = speaker
            if language:
                kwargs['language'] = language

            tts.tts_to_file(**kwargs)

            # Read and send audio
            with open(tmp_path, 'rb') as f:
                audio_data = f.read()

            audio_buffer = io.BytesIO(audio_data)
            audio_buffer.seek(0)

            logger.info(f"Generated audio: {len(audio_data)} bytes")

            return send_file(
                audio_buffer,
                mimetype='audio/wav',
                as_attachment=False
            )

        finally:
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)

    except Exception as e:
        logger.error(f"TTS Error: {str(e)}", exc_info=True)
        return jsonify({"error": str(e)}), 500

@app.route('/tts/clone', methods=['POST'])
def clone_voice_tts():
    """
    Voice cloning TTS endpoint using XTTS v2

    Supports two modes:
    1. Upload mode (multipart/form-data):
       - audio: WAV/MP3 file (6-30 seconds)
       - text: Text to synthesize
       - language: Language code (fr, en, es, it, de, etc.)

    2. Reference mode (application/json):
       - text: Text to synthesize
       - speaker_wav: Path or base64 of reference audio
       - language: Language code
    """
    try:
        # Load XTTS v2 model
        tts = load_xtts()

        # Handle multipart form data (file upload)
        if request.content_type and 'multipart/form-data' in request.content_type:
            if 'audio' not in request.files:
                return jsonify({"error": "Missing 'audio' file"}), 400

            audio_file = request.files['audio']
            text = request.form.get('text')
            language = request.form.get('language', 'fr')

            if not text:
                return jsonify({"error": "Missing 'text' field"}), 400

            if audio_file.filename == '':
                return jsonify({"error": "No file selected"}), 400

            if not allowed_file(audio_file.filename):
                return jsonify({"error": "Invalid file type. Allowed: WAV, MP3, FLAC, OGG"}), 400

            # Save uploaded file temporarily
            filename = secure_filename(audio_file.filename)
            speaker_wav_path = os.path.join(UPLOAD_FOLDER, filename)
            audio_file.save(speaker_wav_path)

        # Handle JSON data (reference path or base64)
        else:
            data = request.get_json()

            if not data:
                return jsonify({"error": "Missing request data"}), 400

            text = data.get('text')
            speaker_wav = data.get('speaker_wav')
            language = data.get('language', 'fr')

            if not text:
                return jsonify({"error": "Missing 'text' field"}), 400

            if not speaker_wav:
                return jsonify({"error": "Missing 'speaker_wav' field"}), 400

            # Handle base64 encoded audio
            if speaker_wav.startswith('data:audio'):
                # Extract base64 data
                base64_data = speaker_wav.split(',')[1]
                audio_data = base64.b64decode(base64_data)

                speaker_wav_path = os.path.join(UPLOAD_FOLDER, 'temp_speaker.wav')
                with open(speaker_wav_path, 'wb') as f:
                    f.write(audio_data)
            else:
                # Assume it's a file path
                speaker_wav_path = speaker_wav

        logger.info(f"Voice Cloning: text_len={len(text)}, language={language}, speaker={speaker_wav_path}")

        # Create output file
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp_file:
            output_path = tmp_file.name

        try:
            # Generate speech with cloned voice
            tts.tts_to_file(
                text=text,
                speaker_wav=speaker_wav_path,
                language=language,
                file_path=output_path
            )

            # Read generated audio
            with open(output_path, 'rb') as f:
                audio_data = f.read()

            audio_buffer = io.BytesIO(audio_data)
            audio_buffer.seek(0)

            logger.info(f"Cloned voice audio generated: {len(audio_data)} bytes")

            return send_file(
                audio_buffer,
                mimetype='audio/wav',
                as_attachment=False
            )

        finally:
            # Cleanup
            if os.path.exists(output_path):
                os.unlink(output_path)
            if os.path.exists(speaker_wav_path) and speaker_wav_path.startswith(UPLOAD_FOLDER):
                os.unlink(speaker_wav_path)

    except Exception as e:
        logger.error(f"Voice Cloning Error: {str(e)}", exc_info=True)
        return jsonify({"error": str(e)}), 500

@app.route('/voices', methods=['GET'])
def list_voices():
    """List available TTS voices"""
    voices = {
        "standard": [
            {
                "id": "fr_css10",
                "name": "tts_models/fr/css10/vits",
                "label": "Français Standard",
                "language": "fr",
                "gender": "male",
                "quality": "high"
            },
            {
                "id": "en_ljspeech",
                "name": "tts_models/en/ljspeech/tacotron2-DDC",
                "label": "English Standard",
                "language": "en",
                "gender": "female",
                "quality": "high"
            },
            {
                "id": "en_jenny",
                "name": "tts_models/en/jenny/jenny",
                "label": "English Jenny",
                "language": "en",
                "gender": "female",
                "quality": "very_high"
            }
        ],
        "cloning": {
            "model": "xtts_v2",
            "label": "XTTS v2 Voice Cloning",
            "languages": ["fr", "en", "es", "it", "de", "pt", "pl", "tr", "ru", "nl", "cs", "ar", "zh-cn", "ja", "hu", "ko"],
            "min_audio_seconds": 6,
            "recommended_audio_seconds": 10,
            "max_audio_seconds": 30,
            "supported_formats": ["wav", "mp3", "flac", "ogg"],
            "quality": "professional"
        }
    }
    return jsonify(voices)

@app.route('/voices/clone/save', methods=['POST'])
def save_cloned_voice():
    """
    Save a reference audio for voice cloning

    Multipart form data:
    - audio: Audio file
    - voice_name: Name for this voice
    - language: Primary language
    """
    try:
        if 'audio' not in request.files:
            return jsonify({"error": "Missing 'audio' file"}), 400

        audio_file = request.files['audio']
        voice_name = request.form.get('voice_name', 'Custom Voice')
        language = request.form.get('language', 'fr')

        if audio_file.filename == '':
            return jsonify({"error": "No file selected"}), 400

        if not allowed_file(audio_file.filename):
            return jsonify({"error": "Invalid file type"}), 400

        # Generate unique filename
        ext = audio_file.filename.rsplit('.', 1)[1].lower()
        safe_name = secure_filename(voice_name.replace(' ', '_'))
        filename = f"{safe_name}_{language}.{ext}"
        file_path = os.path.join(CLONED_VOICES_FOLDER, filename)

        # Save audio file
        audio_file.save(file_path)

        # Save metadata
        metadata = {
            "name": voice_name,
            "language": language,
            "filename": filename,
            "file_path": file_path
        }

        metadata_path = file_path + '.json'
        with open(metadata_path, 'w') as f:
            json.dump(metadata, f, indent=2)

        logger.info(f"Saved cloned voice: {voice_name} ({language})")

        return jsonify({
            "success": True,
            "voice_id": safe_name,
            "metadata": metadata
        })

    except Exception as e:
        logger.error(f"Save Voice Error: {str(e)}", exc_info=True)
        return jsonify({"error": str(e)}), 500

@app.route('/voices/clone/list', methods=['GET'])
def list_cloned_voices():
    """List all saved cloned voices"""
    try:
        voices = []

        for filename in os.listdir(CLONED_VOICES_FOLDER):
            if filename.endswith('.json'):
                metadata_path = os.path.join(CLONED_VOICES_FOLDER, filename)
                with open(metadata_path, 'r') as f:
                    metadata = json.load(f)
                    voices.append(metadata)

        return jsonify({"voices": voices, "count": len(voices)})

    except Exception as e:
        logger.error(f"List Voices Error: {str(e)}", exc_info=True)
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    # Pre-load default models
    logger.info("Pre-loading default models...")
    for model in DEFAULT_MODELS:
        try:
            load_model(model)
        except Exception as e:
            logger.warning(f"Could not pre-load {model}: {e}")

    # Pre-load XTTS v2 for voice cloning
    try:
        logger.info("Pre-loading XTTS v2...")
        load_xtts()
    except Exception as e:
        logger.warning(f"Could not pre-load XTTS v2: {e}")

    # Start server
    logger.info("Starting Coqui TTS Server with Voice Cloning on port 5002...")
    app.run(host='0.0.0.0', port=5002, debug=False)
