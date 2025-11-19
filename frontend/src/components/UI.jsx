import { useRef, useState, useEffect } from "react";
import { useChat } from "../hooks/useChat";

export const UI = ({ hidden, ...props }) => {
  const input = useRef();
  const { chat, loading, cameraZoomed, setCameraZoomed, message } = useChat();

  const [callActive, setCallActive] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [listening, setListening] = useState(false);

  const recognitionRef = useRef(null);
  const forceStopRef = useRef(false); // user tapped stop
  const sendingRef = useRef(false); // currently sending a final chunk

  // create and start a fresh recognition instance (idempotent)
  const startRecognition = () => {
    // if already running, do nothing
    if (recognitionRef.current) return;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = async (event) => {
      let interim = "";
      let finalChunk = "";

      // collect results from this event
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = Array.from(result, (x) => x.transcript).join("");
        if (result.isFinal) finalChunk += text;
        else interim += text;
      }

      // show interim live
      setInterimText(interim);

      // If a final chunk arrived, handle it:
      if (finalChunk.trim().length > 0) {
        // Immediately stop this recognition instance to avoid new results while sending
        try {
          recognition.stop();
        } catch (e) {}
        // clear displayed interim
        setInterimText("");
        // mark sending
        sendingRef.current = true;

        try {
          // await chat() - this should show loader in your UI via your hook
          await chat(finalChunk.trim());
        } catch (e) {
          // optional: handle send error
          console.error("sendTranscript error:", e);
        } finally {
          sendingRef.current = false;
          // If call still active and user didn't force stop, restart listening
          if (callActive && !forceStopRef.current) {
            // small timeout to avoid tight restart loops on some devices
            setTimeout(() => {
              // safety: clear old instance reference before creating new
              recognitionRef.current = null;
              startRecognition();
            }, 200);
          } else {
            // cleanup
            recognitionRef.current = null;
            setListening(false);
          }
        }
      }
    };

    recognition.onerror = (err) => {
      // you can log errors; don't auto-restart here
      // console.warn("recognition.onerror", err);
    };

    recognition.onend = () => {
      // if we are sending or the user stopped, do not auto-restart
      setListening(false);
      // only restart automatically if:
      // - user hasn't pressed stop (forceStopRef false)
      // - call still active
      // - not currently sending
      // - not waiting on model response (loading/message false)
      if (
        !forceStopRef.current &&
        callActive &&
        !sendingRef.current &&
        !loading &&
        !message
      ) {
        // give the browser a tiny breather then restart
        setTimeout(() => {
          // ensure not already started
          if (!recognitionRef.current) startRecognition();
        }, 200);
      } else {
        // ensure reference cleared
        recognitionRef.current = null;
      }
    };

    // assign and start
    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (e) {
      // in some browsers start may throw if called too fast — swallow safely
      // console.warn("recognition.start() failed:", e);
    }
  };

  const stopRecognitionImmediate = () => {
    try {
      recognitionRef.current?.stop();
    } catch {}
    recognitionRef.current = null;
    setListening(false);
    setInterimText("");
  };

  // Public controls
  const startCall = async () => {
    if (callActive || loading || message) return;
    setCallActive(true);
    forceStopRef.current = false;
    sendingRef.current = false;

    // request microphone permission first (fail fast)
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      // permission denied or device missing
      setCallActive(false);
      return;
    }

    // start recognition loop
    startRecognition();
  };

  const stopCall = () => {
    if (!callActive) return;
    setCallActive(false);
    forceStopRef.current = true;
    sendingRef.current = false;
    stopRecognitionImmediate();
  };

  // manual text sending
  const sendMessage = () => {
    const text = input.current?.value ?? "";
    if (!text.trim()) return;
    if (!loading && !message && !sendingRef.current) {
      chat(text.trim());
      input.current.value = "";
    }
  };

  // If the app's loading/message state finishes while we were blocked,
  // and call is active, ensure recognition restarts.
  useEffect(() => {
    if (callActive && !sendingRef.current && !loading && !message) {
      // If no recognition is active, start one
      if (!recognitionRef.current) {
        // small debounce
        const t = setTimeout(() => startRecognition(), 180);
        return () => clearTimeout(t);
      }
    }
    // no cleanup here
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, message, callActive]);

  // cleanup on unmount
  useEffect(() => {
    return () => {
      forceStopRef.current = true;
      try {
        recognitionRef.current?.stop();
      } catch {}
      recognitionRef.current = null;
    };
  }, []);

  if (hidden) return null;

  return (
    <div className="fixed top-0 left-0 right-0 bottom-0 z-10 flex justify-between p-4 flex-col pointer-events-none">
      {/* Header */}
      <div className="self-start backdrop-blur-md bg-white bg-opacity-50 p-4 rounded-lg">
        <h1 className="font-black text-xl">Virtual[Bot Name]</h1>

        {callActive && (
          <div className="mt-1 text-sm italic opacity-80">
            {listening
              ? interimText?.trim()
                ? `· ${interimText}`
                : "· Listening…"
              : "· Paused…"}
          </div>
        )}
      </div>

      {/* Right side controls */}
      <div className="w-full flex flex-col items-end justify-center gap-4">
        <button
          onClick={() => setCameraZoomed(!cameraZoomed)}
          className="pointer-events-auto bg-pink-500 hover:bg-pink-600 text-white p-4 rounded-md"
        >
          {cameraZoomed ? "➖" : "➕"}
        </button>

        <button
          onClick={() => document.body.classList.toggle("greenScreen")}
          className="pointer-events-auto bg-pink-500 hover:bg-pink-600 text-white p-4 rounded-md"
        >
          🎥
        </button>
      </div>

      {/* Input bar */}
      <div className="flex items-center gap-2 pointer-events-auto max-w-screen-sm w-full mx-auto">
        <input
          className="w-full placeholder:text-gray-800 placeholder:italic p-4 rounded-md bg-opacity-50 bg-white backdrop-blur-md"
          placeholder={callActive ? "Listening…" : "Type a message..."}
          ref={input}
          disabled={callActive || loading || message || sendingRef.current}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />

        <button
          onClick={() => (callActive ? stopCall() : startCall())}
          disabled={loading || message || sendingRef.current}
          className={`bg-green-500 hover:bg-green-600 text-white p-4 rounded-full ${
            callActive ? "animate-pulse" : ""
          }`}
          title={callActive ? "Stop Voice" : "Start Voice"}
        >
          {callActive ? "🛑" : "📞"}
        </button>

        <button
          disabled={loading || message || sendingRef.current}
          onClick={sendMessage}
          className="bg-pink-500 hover:bg-pink-600 text-white p-4 px-10 font-semibold uppercase rounded-md"
        >
          Send
        </button>
      </div>
    </div>
  );
};
