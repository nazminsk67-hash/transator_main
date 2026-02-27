from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from googletrans import Translator, LANGUAGES
import requests
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# Initialize the translator
translator = Translator()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/languages')
def get_languages():
    """Get all supported languages"""
    return jsonify(LANGUAGES)

@app.route('/translate', methods=['POST'])
def translate_text():
    try:
        data = request.get_json()
        text = data.get('text', '')
        source_lang = data.get('source', 'auto')
        target_lang = data.get('target', 'en')
        
        if not text.strip():
            return jsonify({'error': 'No text provided'}), 400
        
        # Perform translation
        result = translator.translate(text, src=source_lang, dest=target_lang)
        
        return jsonify({
            'translatedText': result.text,
            'detectedLanguage': result.src,
            'confidence': getattr(result, 'confidence', None)
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/detect', methods=['POST'])
def detect_language():
    try:
        data = request.get_json()
        text = data.get('text', '')
        
        if not text.strip():
            return jsonify({'error': 'No text provided'}), 400
        
        # Detect language
        result = translator.detect(text)
        
        return jsonify({
            'language': result.lang,
            'confidence': result.confidence
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/tts', methods=['POST'])
def text_to_speech():
    """Get text-to-speech URL (using Web Speech API on frontend)"""
    try:
        data = request.get_json()
        text = data.get('text', '')
        lang = data.get('lang', 'en')
        
        # This endpoint confirms the text and language for TTS
        # Actual TTS will be handled by Web Speech API in JavaScript
        return jsonify({
            'success': True,
            'text': text,
            'language': lang,
            'message': 'Ready for TTS'
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Get port from environment variable or default to 5000
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=False, host='0.0.0.0', port=port)