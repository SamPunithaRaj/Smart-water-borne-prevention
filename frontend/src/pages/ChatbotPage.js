import { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { Shield, Send, Bot, User, ArrowLeft, AlertCircle } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ChatbotPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState(["What is Cholera?", "Prevention tips", "Common symptoms", "When to see a doctor"]);

  useEffect(() => {
    sendMessage("hello", true);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (text, isInitial = false) => {
    const messageText = text || input.trim();
    if (!messageText || loading) return;

    if (!isInitial) {
      setMessages(prev => [...prev, { type: "user", content: messageText }]);
    }
    setInput("");
    setLoading(true);

    try {
      const response = await axios.post(`${API}/chatbot`, { message: messageText });
      setMessages(prev => [...prev, {
        type: "bot",
        content: response.data.response,
        suggestions: response.data.suggestions
      }]);
      if (response.data.suggestions) {
        setSuggestions(response.data.suggestions);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        type: "bot",
        content: "I'm sorry, I couldn't process your request. Please try again.",
        error: true
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleSuggestion = (suggestion) => {
    setInput(suggestion);
    sendMessage(suggestion);
  };

  return (
    <div className="min-h-screen bg-[#f6f9fc] flex flex-col">
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-[#425466]" />
            </button>
            <Link to="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#635bff] flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-semibold text-[#0a2540]">PHEWS</span>
            </Link>
          </div>
          <button 
            onClick={() => navigate("/awareness")}
            className="text-[#635bff] font-medium hover:underline text-sm"
          >
            View Awareness Content
          </button>
        </div>
      </nav>

      <div className="flex-1 max-w-3xl w-full mx-auto flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-semibold text-[#0a2540] mb-2" data-testid="chatbot-title">
            Health Awareness Assistant
          </h1>
          <p className="text-[#425466]">
            Ask about water-borne diseases, symptoms, prevention, and when to seek medical help.
          </p>
        </div>

        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-6 pb-4 space-y-4"
          data-testid="chat-messages"
        >
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-3 ${message.type === "user" ? "justify-end" : "justify-start"} fade-in`}
            >
              {message.type === "bot" && (
                <div className="w-9 h-9 rounded-full bg-[#635bff] flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5 text-white" />
                </div>
              )}
              <div className={`max-w-[75%] ${message.type === "user" ? "order-first" : ""}`}>
                <div
                  className={`rounded-2xl px-4 py-3 ${
                    message.type === "user"
                      ? "bg-[#635bff] text-white rounded-br-md"
                      : message.error
                      ? "bg-red-50 text-red-800 border border-red-200 rounded-bl-md"
                      : "bg-white text-[#0a2540] shadow-sm border border-gray-100 rounded-bl-md"
                  }`}
                >
                  <div className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</div>
                </div>
              </div>
              {message.type === "user" && (
                <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-[#425466]" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex gap-3 justify-start fade-in">
              <div className="w-9 h-9 rounded-full bg-[#635bff] flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="bg-white shadow-sm border border-gray-100 rounded-2xl rounded-bl-md px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></span>
                  <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 bg-white border-t border-gray-100">
          <div className="flex flex-wrap gap-2 mb-4">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestion(suggestion)}
                className="px-4 py-2 text-sm font-medium text-[#635bff] bg-[#635bff]/5 hover:bg-[#635bff]/10 rounded-full transition-colors"
                data-testid={`suggestion-${index}`}
              >
                {suggestion}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about diseases, symptoms, or prevention..."
              className="stripe-input flex-1"
              disabled={loading}
              data-testid="chat-input"
            />
            <button 
              type="submit" 
              className="stripe-btn px-5"
              disabled={loading || !input.trim()}
              data-testid="chat-send"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
          <div className="mt-4 flex items-start gap-2 p-3 bg-amber-50 rounded-xl">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800">
              This assistant provides awareness information only. It does not diagnose diseases or recommend treatments. Always consult a healthcare professional.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatbotPage;
