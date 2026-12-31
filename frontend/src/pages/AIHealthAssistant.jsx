
import { useState } from "react";
import apiRequest from "../services/api";
import "./AIHealthAssistant.css";

function AIHealthAssistant() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const submittedQuestion = question.trim();

    if (submittedQuestion.length < 3) {
      setError("Please enter at least 3 characters.");
      return;
    }

    if (submittedQuestion.length > 2000) {
      setError("Your question cannot exceed 2000 characters.");
      return;
    }

    setError("");
    setQuestion("");
    setLoading(true);

    setMessages((previous) => [
      ...previous,
      {
        type: "user",
        text: submittedQuestion,
      },
    ]);

    try {
      const response = await apiRequest(
        "/health-assistant/ask",
        {
          method: "POST",
          body: JSON.stringify({
            question: submittedQuestion,
          }),
        }
      );

      setMessages((previous) => [
        ...previous,
        {
          type: "assistant",
          text: response.answer,
        },
      ]);
    } catch (err) {
      setError(err.message || "Unable to get an AI response.");

      setMessages((previous) => [
        ...previous,
        {
          type: "error",
          text: "Sorry, I couldn't process your question. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    if (loading) return;

    setMessages([]);
    setQuestion("");
    setError("");
  };

  return (
    <div className="ai-assistant-page">

      <div className="ai-assistant-header">
        <div>
          <p className="ai-header-label">MEDICARE AI</p>
          <h1>AI Health Assistant</h1>
          <p>
            Ask health-related questions and get AI-powered
            information and guidance.
          </p>
        </div>

        <div className="ai-header-icon">🤖</div>
      </div>

      <div className="ai-chat-card">

        <div className="ai-chat-heading">
          <div className="ai-bot-avatar">✚</div>

          <div>
            <h2>Health Assistant</h2>
            <p>
              <span className="ai-online-dot"></span>
              AI Assistant
            </p>
          </div>

          <button
            type="button"
            className="ai-clear-button"
            onClick={handleClearChat}
            disabled={loading || messages.length === 0}
          >
            Clear Chat
          </button>
        </div>

        <div className="ai-chat-messages">

          {messages.length === 0 && (
            <div className="ai-welcome-message">
              <div className="ai-welcome-icon">💙</div>

              <h3>Hello! How can I help you?</h3>

              <p>
                I'm your AI Health Assistant. Ask me a
                health-related question to get started.
              </p>

              <div className="ai-suggestions">
                <p>Example questions:</p>

                <button
                  type="button"
                  onClick={() =>
                    setQuestion("What are the benefits of drinking enough water?")
                  }
                >
                  What are the benefits of drinking enough water?
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setQuestion("How can I maintain a healthy lifestyle?")
                  }
                >
                  How can I maintain a healthy lifestyle?
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setQuestion("Why is getting enough sleep important?")
                  }
                >
                  Why is getting enough sleep important?
                </button>
              </div>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`ai-message-row ${message.type}`}
            >
              <div className="ai-message-bubble">
                <span className="ai-message-label">
                  {message.type === "user"
                    ? "You"
                    : message.type === "assistant"
                    ? "AI Assistant"
                    : "Notice"}
                </span>

                <p>{message.text}</p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="ai-message-row assistant">
              <div className="ai-message-bubble ai-thinking">
                AI Assistant is thinking...
              </div>
            </div>
          )}

        </div>

        {error && (
          <div className="ai-error-message">
            {error}
          </div>
        )}

        <form
          className="ai-chat-form"
          onSubmit={handleSubmit}
        >
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Type your health-related question..."
            rows="2"
            maxLength="2000"
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading || question.trim().length < 3}
          >
            {loading ? "Sending..." : "Send ➤"}
          </button>
        </form>

        <p className="ai-disclaimer">
          Important: AI responses are for general informational
          purposes only and are not a substitute for professional
          medical advice, diagnosis, or treatment. For urgent
          symptoms, seek medical care.
        </p>

      </div>

    </div>
  );
}

export default AIHealthAssistant;
