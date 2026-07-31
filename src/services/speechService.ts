// Web Speech API interfaces for TypeScript
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export class SpeechService {
  private static synth: SpeechSynthesis | null = typeof window !== 'undefined' ? window.speechSynthesis : null;
  private static recognition: any = null;
  private static currentUtterance: SpeechSynthesisUtterance | null = null;

  // Initialize Speech Recognition
  public static initRecognition(
    onResult: (transcript: string) => void,
    onEnd: () => void,
    onError: (error: string) => void
  ): boolean {
    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      onError("Speech recognition is not supported in this browser. Try Chrome or Edge.");
      return false;
    }

    try {
      this.recognition = new SpeechRecognitionClass();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        onResult(transcript);
      };

      this.recognition.onend = () => {
        onEnd();
      };

      this.recognition.onerror = (event: any) => {
        onError(event.error || "Speech recognition error");
        onEnd();
      };

      return true;
    } catch (err: any) {
      onError(err.message || "Failed to initialize mic");
      return false;
    }
  }

  public static startListening(): void {
    if (this.recognition) {
      try {
        this.recognition.start();
      } catch (e) {
        console.warn("Recognition already started or error:", e);
      }
    }
  }

  public static stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        console.warn("Recognition stop error:", e);
      }
    }
  }

  // Text-to-Speech (TTS) Voice Synthesis
  public static speak(
    text: string,
    onStart?: () => void,
    onEnd?: () => void
  ): void {
    if (!this.synth) return;

    // Stop current speech
    this.stopSpeaking();

    // Clean markdown / latex for natural voice synthesis
    const cleanText = text
      .replace(/\\\[|\\\]|\\\(|\\\)/g, '') // remove latex wrappers
      .replace(/[\$\*\_`#]/g, '') // remove markdown symbols
      .replace(/frac\{([^}]+)\}\{([^}]+)\}/g, '$1 over $2') // format fractions for reading
      .replace(/\^2/g, ' squared')
      .replace(/\^3/g, ' cubed');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0; // normal speed
    utterance.pitch = 1.05; // slightly warm upbeat pitch for AI tutor

    // Pick best English voice if available
    const voices = this.synth.getVoices();
    const preferredVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha') || v.name.includes('Karen')));
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => {
      this.currentUtterance = utterance;
      if (onStart) onStart();
    };

    utterance.onend = () => {
      this.currentUtterance = null;
      if (onEnd) onEnd();
    };

    utterance.onerror = () => {
      this.currentUtterance = null;
      if (onEnd) onEnd();
    };

    this.synth.speak(utterance);
  }

  public static stopSpeaking(): void {
    if (this.synth) {
      this.synth.cancel();
      this.currentUtterance = null;
    }
  }

  public static isSpeaking(): boolean {
    return this.synth ? this.synth.speaking : false;
  }
}
