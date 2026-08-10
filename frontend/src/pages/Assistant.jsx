import { useState } from "react";
import axios from "axios";

function Assistant() {
    const [provider, setProvider] = useState(null);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const [messages, setMessages] = useState([]);

    const selectProvider = (selectedProvider) => {
        setProvider(selectedProvider);

        setMessages([
            {
                sender: "assistant",
                text:
                    selectedProvider === "gemini"
                        ? "Gemini AI selected. How can I help with your security investigation?"
                        : "Ollama selected. Your local AI security assistant is ready."
            }
        ]);
    };

    const switchProvider = () => {
        setProvider(null);
        setMessage("");
    };

    const sendMessage = async () => {
        if (!message.trim() || loading) return;

        const userMessage = {
            sender: "user",
            text: message
        };

        setMessages((prev) => [...prev, userMessage]);
        setLoading(true);

        try {
            const response = await axios.post(
                "http://127.0.0.1:8000/api/assistant/chat",
                {
                    provider: provider,
                    message: message
                }
            );

            setMessages((prev) => [
                ...prev,
                {
                    sender: "assistant",
                    text: response.data.answer
                }
            ]);
        } catch (error) {
            console.error("Assistant API Error:", error);

            setMessages((prev) => [
                ...prev,
                {
                    sender: "assistant",
                    text: "Unable to contact the AI Assistant."
                }
            ]);
        }

        setLoading(false);
        setMessage("");
    };

    /* =========================
       AI PROVIDER SELECTION
    ========================= */

    if (!provider) {
        return (
            <div className="page-container">

                <h1>🤖 AI Security Assistant</h1>

                <p className="page-subtitle">
                    Choose an AI engine for your security investigation.
                </p>

                <div className="ai-provider-grid">

                    {/* Gemini */}

                    <div className="ai-provider-card">

                        <div className="ai-provider-icon">
                            ☁️
                        </div>

                        <h2>Gemini</h2>

                        <p className="ai-provider-model">
                            Google Gemini
                        </p>

                        <p>
                            Cloud-based AI for fast security analysis,
                            investigation guidance and threat reasoning.
                        </p>

                        <ul>
                            <li>Fast responses</li>
                            <li>Strong reasoning</li>
                            <li>Cloud AI</li>
                            <li>Suitable for advanced analysis</li>
                        </ul>

                        <button
                            className="ai-provider-button"
                            onClick={() => selectProvider("gemini")}
                        >
                            Use Gemini →
                        </button>

                    </div>


                    {/* Ollama */}

                    <div className="ai-provider-card">

                        <div className="ai-provider-icon">
                            💻
                        </div>

                        <h2>Ollama</h2>

                        <p className="ai-provider-model">
                            Local LLM
                        </p>

                        <p>
                            Run an AI security assistant locally with
                            privacy-focused, offline-capable analysis.
                        </p>

                        <ul>
                            <li>Runs locally</li>
                            <li>Privacy focused</li>
                            <li>No cloud API required</li>
                            <li>Offline capable</li>
                        </ul>

                        <button
                            className="ai-provider-button"
                            onClick={() => selectProvider("ollama")}
                        >
                            Use Ollama →
                        </button>

                    </div>

                </div>

            </div>
        );
    }


    /* =========================
       CHAT INTERFACE
    ========================= */

    return (
        <div className="page-container">

            <div className="assistant-header">

                <div>

                    <h1>🤖 AI Security Assistant</h1>

                    <p className="page-subtitle">
                        {provider === "gemini"
                            ? "☁️ Gemini AI"
                            : "💻 Ollama Local AI"}
                    </p>

                </div>

                <button
                    className="switch-ai-button"
                    onClick={switchProvider}
                >
                    Switch AI
                </button>

            </div>


            <div className="chat-container">

                {messages.map((msg, index) => (

                    <div
                        key={index}
                        className={
                            msg.sender === "user"
                                ? "message user-message"
                                : "message assistant-message"
                        }
                    >

                        <strong>
                            {msg.sender === "user"
                                ? "You"
                                : "Assistant"}
                        </strong>

                        <br />

                        {msg.text}

                    </div>

                ))}


                {loading && (

                    <div className="message assistant-message">

                        <strong>Assistant</strong>

                        <br />

                        Thinking...

                    </div>

                )}

            </div>


            <div className="chat-input-row">

                <input
                    className="chat-input"
                    type="text"
                    placeholder="Ask about phishing, ransomware, IOC analysis..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            sendMessage();
                        }
                    }}
                />

                <button
                    className="send-button"
                    onClick={sendMessage}
                    disabled={loading}
                >
                    {loading ? "..." : "Send"}
                </button>

            </div>

        </div>
    );
}

export default Assistant;
