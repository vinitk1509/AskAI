import { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [sampleLoading, setSampleLoading] = useState(false);

  const askAI = async () => {
    if (!question.trim()) return;

    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:8080/api/chat",
        { question }
      );
      setAnswer(response.data.answer);
    } catch (error) {
      setAnswer("Error connecting to AI server.");
    }
    setLoading(false);
  };

  const clearAll = () => {
    setQuestion("");
    setAnswer("");
  };

  const copyResponse = () => {
    navigator.clipboard.writeText(answer);
    alert("Copied to clipboard!");
  };

  const sampleQuestion = async () => {
    setSampleLoading(true);
    try {
      const res = await axios.get("http://localhost:8080/api/chat/sample");
      const q = res?.data?.question;
      if (q && typeof q === "string") {
        setQuestion(q.trim());
      } else {
        alert("No sample question returned from server.");
      }
    } catch (e) {
      console.error(e);
      alert("Failed to fetch sample question from backend.");
    } finally {
      setSampleLoading(false);
    }
  };

  const containerRef = useRef(null);
  const [isPresentation, setIsPresentation] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("theme") || "light";
    } catch (e) {
      return "light";
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark-theme", theme === "dark");
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {}
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  const togglePresentation = async () => {
    try {
      if (!document.fullscreenElement) {
        if (containerRef.current && containerRef.current.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        } else {
          await document.documentElement.requestFullscreen();
        }
        setIsPresentation(true);
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
        setIsPresentation(false);
      }
    } catch (e) {
      console.error('Fullscreen API error:', e);
    }
  };

  return (
    <div className="container" ref={containerRef}>
      <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
        <span className="knob">{theme === "light" ? "☀" : "🌙"}</span>
      </button>
      <h1>🤖 Ask Anything AI</h1>
      <p className="subtitle">Powered by Vinit</p>

      <textarea
        placeholder="Ask your question here..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />

      <button className="ask-btn" onClick={askAI}>
        {loading ? "Thinking..." : "Ask AI"}
      </button>

      {answer && (
        <div className="response-card">
          <h3>AI Response:</h3>
          <p>{answer}</p>
        </div>
      )}

      <div className="action-buttons">
        <button onClick={clearAll}>Clear</button>
        <button onClick={copyResponse}>Copy Response</button>
        <button onClick={sampleQuestion} disabled={sampleLoading}>
          {sampleLoading ? "Working..." : "Generate Random Question"}
        </button>
        <button onClick={togglePresentation}>
          {isPresentation ? "Exit Presentation" : "Presentation Mode"}
        </button>
      </div>
    </div>
  );
}

export default App;
