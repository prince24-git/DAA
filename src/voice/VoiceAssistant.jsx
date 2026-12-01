import React, { useCallback, useEffect, useRef, useState } from "react";
import ProductImage from "../ProductImage";
import { executeCommand } from "./commandExecutor";
import { speak, stopSpeaking } from "./speechSynthesis";
import { useSpeechRecognition } from "./useSpeechRecognition";

export default function VoiceAssistant({ context, onClose }) {
  const [language, setLanguage] = useState("en-IN");
  const [muted, setMuted] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([{ role: "bot", text: "Hi, I’m Northstar’s browser voice guide. Ask me to find, filter, compare, or save something." }]);
  const endRef = useRef(null);
  const handleCommand = useCallback(async (text) => {
    const clean = text.trim();
    if (!clean || busy) return;
    stopSpeaking();
    setBusy(true);
    setMessages((items) => [...items, { role: "user", text: clean }]);
    try {
      const answer = await executeCommand(clean, context);
      setMessages((items) => [...items, { role: "bot", text: answer.text, products: answer.products }]);
      if (!muted) speak(answer.text, language);
    } catch (error) {
      const text = error.message || "I could not complete that command.";
      setMessages((items) => [...items, { role: "bot", text }]);
      if (!muted) speak(text, language);
    } finally {
      setBusy(false);
    }
  }, [busy, context, language, muted]);
  const recognition = useSpeechRecognition({ language, onFinal: handleCommand });

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, recognition.interim]);

  function submit(event) {
    event.preventDefault();
    const value = input.trim();
    if (!value) return;
    setInput("");
    handleCommand(value);
  }

  function clearConversation() {
    stopSpeaking();
    setMessages([{ role: "bot", text: "Conversation cleared. What would you like to discover?" }]);
  }

  return <aside className="assistant-panel voice-assistant" aria-label="Northstar voice shopping assistant">
    <div className="assistant-header"><div><span className="wordmark-mark">✳</span><div><b>Northstar guide</b><small>Browser voice shopping assistant</small></div></div><button className="assistant-close" aria-label="Close assistant" onClick={onClose}>×</button></div>
    <div className="voice-toolbar"><label>Language<select value={language} onChange={(event) => setLanguage(event.target.value)}><option value="en-IN">English (India)</option><option value="hi-IN">हिन्दी</option></select></label><button className="voice-tool-button" onClick={() => { setMuted((value) => !value); stopSpeaking(); }} aria-pressed={muted}>{muted ? "Unmute" : "Mute"}</button><button className="voice-tool-button" onClick={clearConversation}>Clear</button></div>
    <div className="voice-status"><button className={`voice-mic ${recognition.listening ? "listening" : ""}`} onClick={recognition.listening ? recognition.stop : recognition.start} aria-label={recognition.listening ? "Stop listening" : "Start listening"}><span>{recognition.listening ? "■" : "●"}</span></button><div><b>{recognition.listening ? "Listening…" : "Push to talk"}</b><small>{recognition.supported ? "Nothing is recorded or stored by Northstar." : "Speech recognition unavailable; use text below."}</small></div></div>
    {(recognition.interim || recognition.error) && <div className={`voice-transcript ${recognition.error ? "error" : ""}`}>{recognition.error || `“${recognition.interim}”`}</div>}
    <div className="assistant-messages">{messages.map((message, index) => <div className={`assistant-message ${message.role}`} key={`${message.role}-${index}`}><p>{message.text}</p>{message.products?.map((product) => <div className="assistant-product" key={product.id}><button onClick={() => context.onProduct(product)}><span className={`mini-art ${product.tone}`}><ProductImage product={product} /></span><span><b>{product.name}</b><small>₹{Number(product.price).toLocaleString("en-IN")}</small></span></button><button onClick={() => context.addToCart(product)} aria-label={`Add ${product.name} to cart`}>+</button></div>)}</div>)}{busy && <div className="assistant-message bot"><p className="voice-thinking">Thinking through the local catalogue…</p></div>}<div ref={endRef} /></div>
    <form className="assistant-form" onSubmit={submit}><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Try “find something under 2000”" aria-label="Type a shopping command" /><button aria-label="Send typed command">↑</button></form>
    <div className="assistant-disclaimer">Rule-based browser assistant · speech recognition may use your browser’s online service · no audio is stored</div>
  </aside>;
}
