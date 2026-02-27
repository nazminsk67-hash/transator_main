// Global variables
let languages = {};
let translationHistory = [];
let isListening = false;
let recognition = null;
let currentAudio = null;

// DOM elements
const inputText = document.getElementById('input-text');
const outputText = document.getElementById('output-text');
const sourceLang = document.getElementById('source-lang');
const targetLang = document.getElementById('target-lang');
const swapBtn = document.getElementById('swap-languages');
const clearBtn = document.getElementById('clear-input');
const voiceBtn = document.getElementById('voice-input');
const speakBtn = document.getElementById('speak-output');
const copyBtn = document.getElementById('copy-output');
const charCount = document.getElementById('char-count');
const detectedLang = document.getElementById('detected-lang');
const detectedLangText = document.getElementById('detected-lang-text');
const outputLang = document.getElementById('output-lang');
const loading = document.getElementById('loading');
const toast = document.getElementById('toast');
const translationInfo = document.getElementById('translation-info');
const confidence = document.getElementById('confidence');

// Initialize app
document.addEventListener('DOMContentLoaded', initializeApp);

async function initializeApp() {
    try {
        await loadLanguages();
        setupEventListeners();
        setupSpeechRecognition();
        loadTranslationHistory();
        
        showToast('Translator ready!', 'success');
    } catch (error) {
        console.error('Failed to initialize app:', error);
        showToast('Failed to initialize translator', 'error');
    }
}

// Load supported languages
async function loadLanguages() {
    try {
        const response = await fetch('/languages');
        if (!response.ok) throw new Error('Failed to load languages');
        
        languages = await response.json();
        populateLanguageSelects();
    } catch (error) {
        console.error('Error loading languages:', error);
        // Fallback languages
        languages = {
            'en': 'English',
            'es': 'Spanish',
            'fr': 'French',
            'de': 'German',
            'it': 'Italian',
            'pt': 'Portuguese',
            'ru': 'Russian',
            'ja': 'Japanese',
            'ko': 'Korean',
            'zh': 'Chinese'
        };
        populateLanguageSelects();
    }
}

// Populate language select dropdowns
function populateLanguageSelects() {
    const sortedLanguages = Object.entries(languages).sort((a, b) => a[1].localeCompare(b[1]));
    
    // Clear existing options except auto-detect
    targetLang.innerHTML = '';
    
    // Populate target language
    sortedLanguages.forEach(([code, name]) => {
        const option = document.createElement('option');
        option.value = code;
        option.textContent = name;
        targetLang.appendChild(option);
    });
    
    // Populate source language (with auto-detect)
    sourceLang.innerHTML = '<option value="auto">Detect Language</option>';
    sortedLanguages.forEach(([code, name]) => {
        const option = document.createElement('option');
        option.value = code;
        option.textContent = name;
        sourceLang.appendChild(option);
    });
    
    // Set default values
    targetLang.value = 'en';
    sourceLang.value = 'auto';
}

// Setup event listeners
function setupEventListeners() {
    inputText.addEventListener('input', handleInputChange);
    inputText.addEventListener('paste', handleInputChange);
    
    sourceLang.addEventListener('change', handleLanguageChange);
    targetLang.addEventListener('change', handleLanguageChange);
    
    swapBtn.addEventListener('click', swapLanguages);
    clearBtn.addEventListener('click', clearInput);
    voiceBtn.addEventListener('click', toggleVoiceInput);
    speakBtn.addEventListener('click', speakOutput);
    copyBtn.addEventListener('click', copyOutput);
    
    // Update character count
    inputText.addEventListener('input', updateCharCount);
}

// Handle input changes with debounce
let debounceTimer;
function handleInputChange() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        if (inputText.value.trim()) {
            translateText();
        } else {
            clearOutput();
        }
    }, 500);
}

// Handle language changes
function handleLanguageChange() {
    if (inputText.value.trim()) {
        translateText();
    }
    updateOutputLanguageLabel();
}

// Main translation function
async function translateText() {
    const text = inputText.value.trim();
    if (!text) return;
    
    showLoading(true);
    
    try {
        const response = await fetch('/translate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                text: text,
                source: sourceLang.value,
                target: targetLang.value
            })
        });
        
        if (!response.ok) throw new Error('Translation failed');
        
        const result = await response.json();
        
        if (result.error) {
            throw new Error(result.error);
        }
        
        displayTranslation(result, text);
        
    } catch (error) {
        console.error('Translation error:', error);
        showToast('Translation failed: ' + error.message, 'error');
        clearOutput();
    } finally {
        showLoading(false);
    }
}

// Display translation results
function displayTranslation(result, originalText) {
    outputText.innerHTML = result.translatedText;
    outputText.className = 'output-text';
    
    // Show detected language
    if (result.detectedLanguage && sourceLang.value === 'auto') {
        const langName = languages[result.detectedLanguage] || result.detectedLanguage.toUpperCase();
        detectedLangText.textContent = `Detected: ${langName}`;
        detectedLang.style.display = 'flex';
    } else {
        detectedLang.style.display = 'none';
    }
    
    // Show confidence if available
    if (result.confidence !== null && result.confidence !== undefined) {
        confidence.textContent = `Confidence: ${Math.round(result.confidence * 100)}%`;
        translationInfo.style.display = 'block';
    } else {
        translationInfo.style.display = 'none';
    }
    
    // Add to history
    addToHistory({
        original: originalText,
        translated: result.translatedText,
        sourceLang: result.detectedLanguage || sourceLang.value,
        targetLang: targetLang.value,
        timestamp: new Date().toLocaleTimeString()
    });
    
    updateOutputLanguageLabel();
}

// Clear output
function clearOutput() {
    outputText.innerHTML = '<div class="placeholder">Translation will appear here...</div>';
    detectedLang.style.display = 'none';
    translationInfo.style.display = 'none';
    updateOutputLanguageLabel();
}

// Update output language label
function updateOutputLanguageLabel() {
    const targetLangName = languages[targetLang.value] || targetLang.value.toUpperCase();
    outputLang.textContent = targetLangName;
}

// Swap languages
function swapLanguages() {
    if (sourceLang.value === 'auto') return;
    
    const sourceVal = sourceLang.value;
    const targetVal = targetLang.value;
    
    sourceLang.value = targetVal;
    targetLang.value = sourceVal;
    
    // Swap text content
    const inputVal = inputText.value;
    const outputVal = outputText.textContent;
    
    if (outputVal && outputVal !== 'Translation will appear here...') {
        inputText.value = outputVal;
        if (inputVal) {
            translateText();
        }
    }
    
    updateOutputLanguageLabel();
    updateCharCount();
}

// Clear input
function clearInput() {
    inputText.value = '';
    clearOutput();
    updateCharCount();
    inputText.focus();
}

// Update character count
function updateCharCount() {
    const count = inputText.value.length;
    charCount.textContent = count;
    
    if (count > 4500) {
        charCount.style.color = 'var(--error)';
    } else if (count > 4000) {
        charCount.style.color = 'var(--text-secondary)';
    } else {
        charCount.style.color = 'var(--text-secondary)';
    }
}

// Speech Recognition Setup
function setupSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = sourceLang.value === 'auto' ? 'en-US' : sourceLang.value;
        
        recognition.onstart = () => {
            isListening = true;
            voiceBtn.classList.add('voice-active');
            showToast('Listening... Speak now!', 'success');
        };
        
        recognition.onresult = (event) => {
            let finalTranscript = '';
            let interimTranscript = '';
            
            for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                } else {
                    interimTranscript += event.results[i][0].transcript;
                }
            }
            
            inputText.value = finalTranscript || interimTranscript;
            updateCharCount();
        };
        
        recognition.onend = () => {
            isListening = false;
            voiceBtn.classList.remove('voice-active');
            if (inputText.value.trim()) {
                translateText();
            }
        };
        
        recognition.onerror = (event) => {
            isListening = false;
            voiceBtn.classList.remove('voice-active');
            showToast('Speech recognition error: ' + event.error, 'error');
        };
    } else {
        voiceBtn.style.display = 'none';
    }
}

// Toggle voice input
function toggleVoiceInput() {
    if (!recognition) {
        showToast('Speech recognition not supported', 'error');
        return;
    }
    
    if (isListening) {
        recognition.stop();
    } else {
        // Update language
        const lang = sourceLang.value === 'auto' ? 'en-US' : sourceLang.value;
        recognition.lang = lang;
        recognition.start();
    }
}

// Text-to-Speech
function speakOutput() {
    const text = outputText.textContent;
    if (!text || text === 'Translation will appear here...') {
        showToast('No text to speak', 'error');
        return;
    }
    
    // Stop current audio if playing
    if (currentAudio) {
        speechSynthesis.cancel();
    }
    
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = targetLang.value;
        utterance.rate = 0.9;
        utterance.pitch = 1;
        
        utterance.onstart = () => {
            speakBtn.style.color = 'var(--primary-color)';
        };
        
        utterance.onend = () => {
            speakBtn.style.color = 'var(--text-secondary)';
        };
        
        utterance.onerror = (event) => {
            speakBtn.style.color = 'var(--text-secondary)';
            showToast('Speech synthesis error', 'error');
        };
        
        speechSynthesis.speak(utterance);
        currentAudio = utterance;
    } else {
        showToast('Text-to-speech not supported', 'error');
    }
}

// Copy output to clipboard
async function copyOutput() {
    const text = outputText.textContent;
    if (!text || text === 'Translation will appear here...') {
        showToast('No text to copy', 'error');
        return;
    }
    
    try {
        await navigator.clipboard.writeText(text);
        copyBtn.classList.add('copy-success');
        showToast('Text copied to clipboard!', 'success');
        
        setTimeout(() => {
            copyBtn.classList.remove('copy-success');
        }, 1000);
    } catch (error) {
        showToast('Failed to copy text', 'error');
    }
}

// Show/hide loading indicator
function showLoading(show) {
    loading.style.display = show ? 'flex' : 'none';
}

// Show toast notification
function showToast(message, type = 'info') {
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Translation history management
function addToHistory(translation) {
    translationHistory.unshift(translation);
    if (translationHistory.length > 10) {
        translationHistory = translationHistory.slice(0, 10);
    }
    saveTranslationHistory();
    updateHistoryDisplay();
}

function saveTranslationHistory() {
    try {
        localStorage.setItem('translationHistory', JSON.stringify(translationHistory));
    } catch (error) {
        console.error('Failed to save history:', error);
    }
}

function loadTranslationHistory() {
    try {
        const saved = localStorage.getItem('translationHistory');
        if (saved) {
            translationHistory = JSON.parse(saved);
            updateHistoryDisplay();
        }
    } catch (error) {
        console.error('Failed to load history:', error);
        translationHistory = [];
    }
}

function updateHistoryDisplay() {
    const historyContainer = document.getElementById('translation-history');
    const recentTranslations = document.getElementById('recent-translations');
    
    if (translationHistory.length === 0) {
        recentTranslations.style.display = 'none';
        return;
    }
    
    recentTranslations.style.display = 'block';
    historyContainer.innerHTML = '';
    
    translationHistory.slice(0, 5).forEach((item, index) => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <div style="font-weight: 500;">${item.original}</div>
                    <div style="color: var(--text-secondary); font-size: 14px;">${item.translated}</div>
                </div>
                <div style="font-size: 12px; color: var(--text-secondary);">
                    ${item.timestamp}
                </div>
            </div>
        `;
        
        historyItem.addEventListener('click', () => {
            inputText.value = item.original;
            sourceLang.value = item.sourceLang;
            targetLang.value = item.targetLang;
            updateCharCount();
            translateText();
        });
        
        historyContainer.appendChild(historyItem);
    });
}

// Keyboard shortcuts
document.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey) {
        switch (event.key) {
            case 'Enter':
                event.preventDefault();
                if (inputText.value.trim()) {
                    translateText();
                }
                break;
            case 'k':
                event.preventDefault();
                clearInput();
                break;
            case 's':
                event.preventDefault();
                swapLanguages();
                break;
        }
    }
});

// Handle page visibility change
document.addEventListener('visibilitychange', () => {
    if (document.hidden && speechSynthesis.speaking) {
        speechSynthesis.cancel();
    }
});

// Initialize focus
setTimeout(() => {
    inputText.focus();
}, 100);