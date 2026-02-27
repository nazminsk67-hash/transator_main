# Google Translator Clone

A modern, feature-rich Google Translator clone built with Python Flask and Web APIs.

## Features

### 🌍 Translation
- **100+ Languages**: Support for all major world languages
- **Auto-Detection**: Automatically detect input language
- **Real-time Translation**: Translate as you type with debounced input
- **Language Swapping**: Quick swap between source and target languages

### 🎙️ Voice Features
- **Speech Recognition**: Voice input using Web Speech API
- **Text-to-Speech**: Listen to translations in natural voices
- **Multi-language Voice**: Voice support for all supported languages

### 💻 User Interface
- **Modern Design**: Google Translate-inspired clean interface
- **Responsive**: Works perfectly on desktop, tablet, and mobile
- **Dark/Light Theme**: Adaptive color scheme
- **Smooth Animations**: Polished user experience

### 🚀 Advanced Features
- **Translation History**: Keep track of recent translations
- **Copy to Clipboard**: One-click copy functionality
- **Keyboard Shortcuts**: Fast navigation with hotkeys
- **Character Counter**: Real-time character counting
- **Error Handling**: Graceful error management

## Installation

1. **Clone or download** this project to your local machine

2. **Navigate** to the project directory:
   ```bash
   cd translator_app/translator
   ```

3. **Create a virtual environment** (recommended):
   ```bash
   python -m venv translator_env
   
   # Activate on Windows:
   translator_env\Scripts\activate
   
   # Activate on macOS/Linux:
   source translator_env/bin/activate
   ```

4. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

## Usage

1. **Start the Flask server**:
   ```bash
   python app.py
   ```

2. **Open your browser** and navigate to:
   ```
   http://localhost:5000
   ```

3. **Start translating!**
   - Type or paste text in the input area
   - Select source and target languages
   - Use voice input by clicking the microphone button
   - Listen to translations with the speaker button
   - Copy results with the copy button

## Keyboard Shortcuts

- **Ctrl/Cmd + Enter**: Translate current text
- **Ctrl/Cmd + K**: Clear input
- **Ctrl/Cmd + S**: Swap languages

## API Endpoints

### POST `/translate`
Translate text from one language to another.

**Request Body:**
```json
{
  "text": "Hello world",
  "source": "en",
  "target": "es"
}
```

**Response:**
```json
{
  "translatedText": "Hola mundo",
  "detectedLanguage": "en",
  "confidence": 0.99
}
```

### POST `/detect`
Detect the language of input text.

**Request Body:**
```json
{
  "text": "Hello world"
}
```

**Response:**
```json
{
  "language": "en",
  "confidence": 0.99
}
```

### GET `/languages`
Get all supported languages.

**Response:**
```json
{
  "en": "English",
  "es": "Spanish",
  "fr": "French",
  ...
}
```

## Technical Stack

- **Backend**: Python Flask
- **Translation**: Google Translate API (via googletrans library)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Voice**: Web Speech API (Speech Recognition & Synthesis)
- **Styling**: Material Icons, Google Fonts

## Browser Support

- **Chrome/Edge**: Full support (recommended)
- **Firefox**: Full support
- **Safari**: Limited voice features
- **Mobile Browsers**: Responsive design support

## Customization

### Adding Custom Styling
Edit `static/css/style.css` to modify the appearance.

### Extending API
Add new routes in `app.py` for additional functionality.

### Language Support
The app automatically loads all supported languages from the Google Translate API.

## Troubleshooting

### Translation Not Working
- Check your internet connection
- Ensure the Google Translate service is accessible
- Try refreshing the page

### Voice Features Not Working
- Use Chrome or Edge for best voice support
- Allow microphone permissions when prompted
- Ensure your device has audio capabilities

### Performance Issues
- Clear browser cache
- Check for JavaScript errors in browser console
- Restart the Flask server

## Contributing

Feel free to contribute to this project by:
- Reporting bugs
- Suggesting new features
- Submitting pull requests
- Improving documentation

## License

This project is open source and available under the MIT License.

---

**Enjoy translating!** 🚀