import { useEffect, useRef, useState } from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  ArrowUp,
  Bot,
  MessageSquare,
  Plus,
  Trash2,
  Sparkles,
  User,
  LoaderCircle,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import API from "../lib/api";
import "./CareerAssistant.css";

function CareerAssistant() {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    fetchChats();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, sending]);

  // Fetch all conversations
  const fetchChats = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/career-chat");

      setChats(response.data.chats || []);
    } catch (err) {
      console.error("Fetch chats error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load conversations."
      );
    } finally {
      setLoading(false);
    }
  };

  // Start a new conversation
  const handleNewChat = () => {
    setActiveChatId(null);
    setMessages([]);
    setInput("");
    setError("");

    textareaRef.current?.focus();
  };

  // Open an existing conversation
  const handleOpenChat = async (chatId) => {
    try {
      setError("");

      const response = await API.get(
        `/career-chat/${chatId}`
      );

      setActiveChatId(chatId);
      setMessages(response.data.chat.messages || []);
    } catch (err) {
      console.error("Open chat error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to open conversation."
      );
    }
  };

  // Send message to AI
  const handleSendMessage = async (customMessage) => {
    const message = (customMessage || input).trim();

    if (!message || sending) return;

    try {
      setSending(true);
      setError("");
      setInput("");

      const response = await API.post(
        "/career-chat/message",
        {
          chatId: activeChatId,
          message,
        }
      );

      setActiveChatId(response.data.chatId);
      setMessages(response.data.messages || []);

      await fetchChats();
    } catch (err) {
      console.error("Send message error:", err);

      setInput(message);

      setError(
        err.response?.data?.message ||
          "Unable to send message. Please try again."
      );
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  };

  // Delete a conversation
  const handleDeleteChat = async (chatId) => {
    try {
      setDeletingId(chatId);
      setError("");

      await API.delete(`/career-chat/${chatId}`);

      setChats((previous) =>
        previous.filter((chat) => chat._id !== chatId)
      );

      if (activeChatId === chatId) {
        setActiveChatId(null);
        setMessages([]);
      }
    } catch (err) {
      console.error("Delete chat error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to delete conversation."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const suggestions = [
    "How can I prepare for a developer interview?",
    "Which programming language should I learn next?",
    "Create a roadmap to become a MERN stack developer.",
    "How can I improve my resume?",
  ];

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="career-assistant-page">

      {/* Sidebar */}
      {sidebarOpen && (
        <>
          <button
            className="career-chat-sidebar-overlay"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          />

          <aside className="career-chat-sidebar open">
            <div className="career-chat-sidebar-header">
              <div className="career-chat-brand">
                <div className="career-chat-brand-icon">
                  <Sparkles size={21} />
                </div>

                <span>CareerPilot AI</span>
              </div>

              <button
                className="career-chat-sidebar-toggle"
                onClick={() => setSidebarOpen(false)}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
              >
                <PanelLeftClose size={19} />
              </button>
            </div>

            <button
              className="career-chat-new-button"
              onClick={handleNewChat}
            >
              <Plus size={19} />
              New Chat
            </button>

            <div className="career-chat-history">
              <h4>RECENT CONVERSATIONS</h4>

              {loading ? (
                <div className="career-chat-history-loading">
                  <LoaderCircle
                    size={19}
                    className="career-chat-spinner"
                  />
                  Loading chats...
                </div>
              ) : chats.length === 0 ? (
                <div className="career-chat-history-empty">
                  <MessageSquare size={23} />
                  <p>No conversations yet</p>
                </div>
              ) : (
                chats.map((chat) => (
                  <div
                    key={chat._id}
                    className={`career-chat-history-item ${
                      activeChatId === chat._id ? "active" : ""
                    }`}
                  >
                    <button
                      className="career-chat-history-open"
                      onClick={() => handleOpenChat(chat._id)}
                    >
                      <MessageSquare size={16} />

                      <span>
                        <strong>{chat.title}</strong>
                        <small>{formatDate(chat.updatedAt)}</small>
                      </span>
                    </button>

                    <button
                      className="career-chat-delete"
                      onClick={() => handleDeleteChat(chat._id)}
                      disabled={deletingId === chat._id}
                      title="Delete conversation"
                    >
                      {deletingId === chat._id ? (
                        <LoaderCircle
                          size={16}
                          className="career-chat-spinner"
                        />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="career-chat-sidebar-footer">
              <Sparkles size={16} />
              Your AI-powered career companion
            </div>
          </aside>
        </>
      )}

      {/* Main Chat Area */}
      <main className="career-chat-main">

        {/* Chat Header */}
        <header className="career-chat-header">
          {!sidebarOpen && (
            <button
              className="career-chat-open-sidebar"
              onClick={() => setSidebarOpen(true)}
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen size={20} />
            </button>
          )}

          <div className="career-chat-header-icon">
            <Bot size={22} />
          </div>

          <div className="career-chat-header-info">
            <h2>AI Career Assistant</h2>
            <p>
              <span className="career-chat-online-dot"></span>
              Your personal career guide
            </p>
          </div>
        </header>

        {/* Messages */}
        <div className="career-chat-messages">
          {messages.length === 0 ? (
            <div className="career-chat-welcome">
              <div className="career-chat-welcome-icon">
                <Sparkles size={34} />
              </div>

              <h1>How can I help your career today?</h1>

              <p>
                Ask me anything about programming, interviews,
                resumes, internships, or career planning.
              </p>

              <div className="career-chat-suggestions">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSendMessage(suggestion)}
                    disabled={sending}
                  >
                    <Sparkles size={15} />
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="career-chat-message-list">
              {messages.map((message, index) => {
                const isUser = message.role === "user";

                return (
                  <div
                    key={message._id || index}
                    className={`career-chat-message ${
                      isUser ? "user" : "assistant"
                    }`}
                  >
                    <div className="career-chat-avatar">
                      {isUser ? (
                        <User size={18} />
                      ) : (
                        <Bot size={19} />
                      )}
                    </div>

                    <div className="career-chat-message-content">
                      <span>
                        {isUser ? "You" : "CareerPilot AI"}
                      </span>

                      <div className="career-chat-bubble">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                        >
                          {message.content || ""}
                        </ReactMarkdown>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* AI Typing Indicator */}
              {sending && (
                <div className="career-chat-message assistant">
                  <div className="career-chat-avatar">
                    <Bot size={19} />
                  </div>

                  <div className="career-chat-message-content">
                    <span>CareerPilot AI</span>

                    <div className="career-chat-bubble career-chat-typing">
                      <LoaderCircle
                        size={17}
                        className="career-chat-spinner"
                      />
                      Thinking...
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="career-chat-error">
            {error}
          </div>
        )}

        {/* Message Input */}
        <div className="career-chat-input-area">
          <div className="career-chat-input-box">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Ask anything about your career..."
              rows={1}
              maxLength={3000}
              disabled={sending}
            />

            <button
              className="career-chat-send"
              onClick={() => handleSendMessage()}
              disabled={!input.trim() || sending}
              title="Send message"
            >
              {sending ? (
                <LoaderCircle
                  size={19}
                  className="career-chat-spinner"
                />
              ) : (
                <ArrowUp size={20} />
              )}
            </button>
          </div>

          <p>
            CareerPilot AI can make mistakes. Verify important career
            information before making decisions.
          </p>
        </div>
      </main>
    </div>
  );
}

export default CareerAssistant;