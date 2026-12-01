import { useCallback, useEffect, useRef, useState } from "react";

export function useSpeechRecognition({ language = "en-IN", onFinal }) {
  const recognitionRef = useRef(null);
  const lastFinalRef = useRef("");
  const [supported] = useState(() => typeof window !== "undefined" && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition));
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState("");

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  const start = useCallback(() => {
    if (!supported) { setError("Speech recognition is not supported in this browser. Use the text box instead."); return; }
    stop();
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new Recognition();
    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => { setError(""); setInterim(""); setListening(true); };
    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const transcript = event.results[index][0].transcript;
        if (event.results[index].isFinal) finalText += transcript;
        else interimText += transcript;
      }
      setInterim(interimText || finalText);
      if (finalText.trim() && finalText.trim() !== lastFinalRef.current) {
        lastFinalRef.current = finalText.trim();
        onFinal(finalText.trim());
      }
    };
    recognition.onerror = (event) => {
      const messages = { "not-allowed": "Microphone permission was denied. You can still type commands.", "audio-capture": "No microphone was found.", "no-speech": "I did not hear anything. Try again.", network: "Speech recognition needs a browser-supported network connection." };
      setError(messages[event.error] || "Speech recognition stopped unexpectedly.");
      setListening(false);
    };
    recognition.onend = () => { setListening(false); setInterim(""); };
    recognitionRef.current = recognition;
    recognition.start();
  }, [language, onFinal, supported, stop]);

  useEffect(() => () => { recognitionRef.current?.abort(); }, []);
  return { supported, listening, interim, error, start, stop };
}
