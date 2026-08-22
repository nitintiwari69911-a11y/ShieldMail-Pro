import React, { useState, useEffect, useRef } from 'react';

const VoiceLiveInput = ({ onStart, onLiveText, onSpeechEnd }) => {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState(null);
  
  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  
  // 🧠 NEW: Permanent memory to store words even if Chrome restarts the mic
  const finalTranscriptRef = useRef(''); 
  const shouldListenRef = useRef(false); 

  const onLiveTextRef = useRef(onLiveText);
  const onSpeechEndRef = useRef(onSpeechEnd);

  useEffect(() => {
    onLiveTextRef.current = onLiveText;
    onSpeechEndRef.current = onSpeechEnd;
  }, [onLiveText, onSpeechEnd]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true; // This gives the "khat-khat" instant typing feel
    recognition.lang = 'en-IN'; 

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalChunk = '';

      // Loop only through new results
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalChunk += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      // Save finalized words safely
      if (finalChunk) {
        finalTranscriptRef.current += finalChunk;
      }

      // 🔥 INSTANT UI UPDATE: Combine permanent memory with current live guess
      const currentFullText = finalTranscriptRef.current + interimTranscript;
      if (onLiveTextRef.current) onLiveTextRef.current(currentFullText);

      // Reset the 3.5s breathing room timer
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = setTimeout(() => {
        stopCompletely(); // Only stop if TRULY silent for 3.5 seconds
      }, 3500); 
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setError('Mic permission denied.');
        shouldListenRef.current = false;
        setIsListening(false);
      }
      // We ignore all other errors because our onend function will force a restart!
    };

    recognition.onend = () => {
      // 🛡️ THE BULLETPROOF SHIELD: 
      // If Chrome cuts off the mic, but the 3.5s timer hasn't finished,
      // we instantly force the mic to restart and keep appending text!
      if (shouldListenRef.current) {
        try {
          recognition.start();
        } catch (e) {
          console.error("Auto-restart failed", e);
        }
      } else {
        setIsListening(false);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      shouldListenRef.current = false;
      if (recognitionRef.current) recognitionRef.current.abort();
      clearTimeout(silenceTimerRef.current);
    };
  }, []);

  const stopCompletely = () => {
    shouldListenRef.current = false;
    setIsListening(false);
    if (recognitionRef.current) recognitionRef.current.stop();
    if (onSpeechEndRef.current) onSpeechEndRef.current(); // Trigger Analysis
  };

  const toggleListening = () => {
    if (isListening) {
      stopCompletely(); // Manual stop
    } else {
      shouldListenRef.current = true;
      finalTranscriptRef.current = ''; // Clear memory for fresh recording
      if (onStart) onStart();
      try {
        recognitionRef.current?.start();
      } catch (e) {
        console.error("Mic start error:", e);
      }
    }
  };

  if (!window.SpeechRecognition && !window.webkitSpeechRecognition) {
    return <span className="text-xs text-red-500 font-medium">Browser doesn't support live dictation.</span>;
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={toggleListening}
        title="Speak directly to analyze"
        className={`flex items-center gap-2 px-4 py-2 rounded-md font-semibold text-sm transition-all duration-300 ${
          isListening
            ? 'bg-red-50 text-red-600 border border-red-400 shadow-inner'
            : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 hover:shadow-sm'
        }`}
      >
        {isListening ? (
          <>
            <span className="w-2.5 h-2.5 bg-red-600 rounded-full animate-pulse mr-1"></span>
            Listening... (Click to Stop)
          </>
        ) : (
          <>
            🎤 Live Voice
          </>
        )}
      </button>
      {error && <span className="text-xs text-red-500 font-medium">{error}</span>}
    </div>
  );
};

export default VoiceLiveInput;