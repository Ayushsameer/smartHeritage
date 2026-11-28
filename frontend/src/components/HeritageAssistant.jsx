// frontend/src/components/HeritageAssistant.jsx
// Floating Interactive Unified AI Assistant for HeritageSmart
// Fully rebuilt architecture: 3-key Gemini failover, dynamic chat titles, session history manager, and allowlisted navigation.

"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  Send,
  Bot,
  User,
  ArrowRight,
  Languages,
  RotateCcw,
  RefreshCw,
  AlertCircle,
  MapPin,
  Clock,
  Sparkles,
  ChevronDown,
  History,
  Plus,
  Trash2,
  MessageSquare,
} from "lucide-react";
import { Button } from "./ui/Button";

const INITIAL_WELCOME = {
  en: "Namaste! I'm your HeritageSmart AI Assistant.\n\nI can converse on general topics (cities, states, history, AI, or even tell a joke) as well as guide your journey across India's 16 UNESCO & ASI heritage monuments with instant ticket bookings, live crowd telemetry, and GIS mapping.\n\nHow may I help you today?",
  hi: "नमस्ते! मैं आपका हेरिटेजस्मार्ट एआई सहायक हूँ।\n\nमैं सामान्य विषयों (शहरों, राज्यों, इतिहास, एआई, या चुटकुलों) पर स्वाभाविक बातचीत के साथ-साथ भारत के 16 यूनेस्को/एएसआई स्मारकों के लिए टिकट बुकिंग, लाइव भीड़ और मानचित्र नेविगेशन में आपकी पूरी मदद कर सकता हूँ।\n\nआज आप क्या जानना या देखना चाहते हैं?",
  hinglish:
    "Namaste! Main aapka HeritageSmart AI Assistant hoon.\n\nMain general topics (cities, states, Indian history, AI, ya jokes) par naturally chat kar sakta hoon, aur saath hi India ke 16 UNESCO monuments ke liye instant ticket booking, live crowd check aur map navigation provide karta hoon.\n\nAap kya explore karna chahte hain?",
};

function generateChatTitle(query) {
  if (!query) return "New Conversation";
  const q = query.toLowerCase().trim();

  if (/\bludhiana\b/i.test(q)) return "Exploring Ludhiana";
  if (/\bpunjab\b/i.test(q)) return "Punjab Heritage & Culture";
  if (/\btaj mahal\b/i.test(q)) return "Taj Mahal Visit & History";
  if (/\bhampi\b/i.test(q)) return "Hampi Ruins & Guide";
  if (/\bred fort|lal qila\b/i.test(q)) return "Red Fort Architecture";
  if (/\bagra fort\b/i.test(q)) return "Agra Fort Discovery";
  if (/\bcompare\b/i.test(q)) return "Monument Comparison";
  if (/\bjoke|chutkula\b/i.test(q)) return "Travel Humor & Fun";
  if (/\bartificial intelligence|\bai\b/i.test(q)) return "Understanding AI";
  if (/\bhistory|itihas\b/i.test(q)) return "Indian History Insights";
  if (/\bbooking|ticket\b/i.test(q)) return "Smart Ticket Booking";
  if (/\bcrowd|bheed\b/i.test(q)) return "Live Crowd Telemetry";

  // Take first 4-5 words
  const words = query.trim().split(/\s+/).slice(0, 5).join(" ");
  return words.length > 30 ? words.slice(0, 27) + "..." : words;
}

function renderFormattedMessage(text) {
  if (!text) return null;
  const lines = text.split("\n");
  return lines.map((line, idx) => {
    if (line.startsWith("### ")) {
      return (
        <h4 key={idx} className="font-bold text-sm text-stone-900 dark:text-stone-100 mt-2 mb-1 font-serif">
          {line.replace("### ", "")}
        </h4>
      );
    }
    if (line.startsWith("## ")) {
      return (
        <h3 key={idx} className="font-bold text-base text-stone-900 dark:text-stone-100 mt-2 mb-1 font-serif">
          {line.replace("## ", "")}
        </h3>
      );
    }

    const trimmed = line.trim();
    const isBullet = trimmed.startsWith("- ") || trimmed.startsWith("* ");
    const cleanLine = isBullet ? trimmed.replace(/^[-*]\s+/, "") : line;

    const parts = cleanLine.split(/(\*\*.*?\*\*|\*.*?\*)/g);
    const formatted = parts.map((part, pIdx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={pIdx} className="font-bold text-stone-950 dark:text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("*") && part.endsWith("*")) {
        return (
          <em key={pIdx} className="italic text-amber-700 dark:text-amber-300">
            {part.slice(1, -1)}
          </em>
        );
      }
      return part;
    });

    if (isBullet) {
      return (
        <div key={idx} className="flex items-start gap-1.5 my-0.5 ml-2">
          <span className="text-terracotta-600 dark:text-terracotta-400 mt-0.5 leading-none">•</span>
          <span className="flex-1">{formatted}</span>
        </div>
      );
    }

    if (!trimmed) {
      return <div key={idx} className="h-1.5" />;
    }

    return (
      <p key={idx} className="leading-relaxed">
        {formatted}
      </p>
    );
  });
}

export function HeritageAssistant() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [language, setLanguage] = useState("en"); // "en" | "hi" | "hinglish"
  const [activeSite, setActiveSite] = useState(null); // { id, slug, name }
  const [currentChatId, setCurrentChatId] = useState(null);
  const [savedChats, setSavedChats] = useState([]);

  const defaultWelcomeMessage = useMemo(
    () => ({
      id: "welcome",
      sender: "bot",
      text: INITIAL_WELCOME[language] || INITIAL_WELCOME.en,
      source: "HeritageSmart Conversational Intelligence",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }),
    [language]
  );

  const [messages, setMessages] = useState([defaultWelcomeMessage]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen && !showHistory) {
      scrollToBottom();
    }
  }, [messages, isOpen, isTyping, errorState, showHistory]);

  // Load chats from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const storedChats = localStorage.getItem("heritage_assistant_saved_chats");
        const activeId = localStorage.getItem("heritage_assistant_active_chat_id");
        if (storedChats) {
          const parsed = JSON.parse(storedChats);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setSavedChats(parsed);
            const active = parsed.find((c) => c.id === activeId) || parsed[0];
            if (active) {
              setCurrentChatId(active.id);
              setMessages(active.messages || [defaultWelcomeMessage]);
              setActiveSite(active.activeSite || null);
              if (active.language) setLanguage(active.language);
            }
          }
        }
      } catch (e) {
        console.warn("Failed to load saved chats from storage:", e);
      }
    }
  }, []);

  // Save active conversation to savedChats and localStorage
  const syncChatState = (newMessages, site = activeSite, lang = language) => {
    if (typeof window === "undefined") return;

    // Only persist if there's real interaction beyond initial welcome
    const hasUserTurn = newMessages.some((m) => m.sender === "user");
    if (!hasUserTurn) return;

    const firstUserMsg = newMessages.find((m) => m.sender === "user");
    const chatId = currentChatId || `chat_${Date.now()}`;
    if (!currentChatId) setCurrentChatId(chatId);

    const title = generateChatTitle(firstUserMsg?.text || "");

    setSavedChats((prev) => {
      const existingIdx = prev.findIndex((c) => c.id === chatId);
      const chatRecord = {
        id: chatId,
        title,
        updatedAt: new Date().toISOString(),
        language: lang,
        activeSite: site,
        messages: newMessages,
      };

      let updated;
      if (existingIdx >= 0) {
        updated = [...prev];
        updated[existingIdx] = chatRecord;
      } else {
        updated = [chatRecord, ...prev];
      }

      try {
        localStorage.setItem("heritage_assistant_saved_chats", JSON.stringify(updated));
        localStorage.setItem("heritage_assistant_active_chat_id", chatId);
      } catch (e) {
        console.warn("Failed to save chats to storage:", e);
      }
      return updated;
    });
  };

  const handleCreateNewChat = () => {
    const newId = `chat_${Date.now()}`;
    setCurrentChatId(newId);
    setMessages([
      {
        id: "welcome",
        sender: "bot",
        text: INITIAL_WELCOME[language] || INITIAL_WELCOME.en,
        source: "HeritageSmart Conversational Intelligence",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setActiveSite(null);
    setErrorState(null);
    setShowHistory(false);
    if (typeof window !== "undefined") {
      localStorage.setItem("heritage_assistant_active_chat_id", newId);
    }
  };

  const handleSelectChat = (chat) => {
    setCurrentChatId(chat.id);
    setMessages(chat.messages || [defaultWelcomeMessage]);
    setActiveSite(chat.activeSite || null);
    if (chat.language) setLanguage(chat.language);
    setShowHistory(false);
    if (typeof window !== "undefined") {
      localStorage.setItem("heritage_assistant_active_chat_id", chat.id);
    }
  };

  const handleDeleteChat = (e, chatId) => {
    e.stopPropagation();
    setSavedChats((prev) => {
      const filtered = prev.filter((c) => c.id !== chatId);
      try {
        localStorage.setItem("heritage_assistant_saved_chats", JSON.stringify(filtered));
      } catch (_) {}
      return filtered;
    });

    if (currentChatId === chatId) {
      handleCreateNewChat();
    }
  };

  // Language switch
  const selectLanguage = (newLang) => {
    setLanguage(newLang);
    setShowLangMenu(false);
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === "welcome") {
        return [
          {
            ...prev[0],
            text: INITIAL_WELCOME[newLang] || INITIAL_WELCOME.en,
          },
        ];
      }
      return prev;
    });
  };

  // Dynamic context-aware suggestion prompts
  const getSuggestionPrompts = () => {
    const lastBotMsg = [...messages].reverse().find((m) => m.sender === "bot");
    if (
      lastBotMsg &&
      Array.isArray(lastBotMsg.suggestedQuestions) &&
      lastBotMsg.suggestedQuestions.length > 0
    ) {
      return lastBotMsg.suggestedQuestions;
    }

    if (activeSite) {
      if (language === "hi") {
        return [
          `${activeSite.name} के टिकट बुक करें`,
          `${activeSite.name} की लाइव भीड़ चेक करें`,
          `${activeSite.name} घूमने का सबसे अच्छा समय क्या है?`,
          `${activeSite.name} को मैप पर दिखाएं`,
        ];
      }
      if (language === "hinglish") {
        return [
          `${activeSite.name} ke tickets book karein`,
          `${activeSite.name} ki live crowd check karein`,
          `${activeSite.name} ghoomne ka best time kya hai?`,
          `${activeSite.name} ko map par dikhao`,
        ];
      }
      return [
        `Book ${activeSite.name} tickets`,
        `Check live crowd at ${activeSite.name}`,
        `Best time to visit ${activeSite.name}`,
        `Show on interactive map`,
      ];
    }

    if (language === "hi") {
      return [
        "आप मेरे लिए क्या कर सकते हैं?",
        "लुधियाना के बारे में बताएं",
        "ताजमहल के बारे में बताएं",
        "हम्पी की लाइव भीड़ दिखाएं",
        "एक चुटकुला सुनाओ",
      ];
    }
    if (language === "hinglish") {
      return [
        "What can you do for me?",
        "Ludhiana ke baare mein batao",
        "Taj Mahal tickets kaise book karein?",
        "Hampi ki live crowd dikhao",
        "Ek joke sunao",
      ];
    }
    return [
      "What can you do for me?",
      "Tell me about Ludhiana",
      "Tell me about Taj Mahal",
      "Show live crowd at Hampi",
      "Tell me a joke",
      "Explain Indian history in Hindi",
    ];
  };

  // Real-time Turn Processor
  const handleBotResponse = async (query, updatedMessages) => {
    setIsTyping(true);
    setErrorState(null);

    try {
      const historyPayload = updatedMessages.slice(-8).map((m) => ({
        sender: m.sender,
        text: m.text,
      }));

      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          siteId: activeSite?.id || null,
          language,
          history: historyPayload,
          activeSite,
        }),
      });

      if (!res.ok) {
        throw new Error(`AI service responded with HTTP ${res.status}`);
      }

      const data = await res.json();

      let newActiveSite = activeSite;
      if (data.siteId && data.siteName) {
        newActiveSite = {
          id: data.siteId,
          slug: data.siteSlug,
          name: data.siteName,
        };
        setActiveSite(newActiveSite);
      }

      const botTurn = {
        id: Date.now().toString(),
        sender: "bot",
        text: data.reply,
        action: data.action || null,
        secondaryAction: data.secondaryAction || null,
        source: data.source || "HeritageSmart AI Core",
        historicalPeriod: data.historicalPeriod,
        suggestedQuestions: data.suggestedQuestions,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      const finalMessages = [...updatedMessages, botTurn];
      setMessages(finalMessages);
      syncChatState(finalMessages, newActiveSite, language);
    } catch (err) {
      console.warn("Assistant response error:", err);
      setErrorState({
        query,
        message:
          language === "hi"
            ? "नेटवर्क कनेक्शन में समस्या आई। क्या आप पुनः प्रयास करना चाहेंगे?"
            : language === "hinglish"
            ? "Connection problem aayi. Kya aap retry karna chahenge?"
            : "Unable to reach the assistant service. Would you like to retry?",
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = (textToSend = null) => {
    const text = (textToSend || input).trim();
    if (!text) return;

    const userMessage = {
      id: Date.now().toString(),
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const updated = [...messages, userMessage];
    setMessages(updated);
    setInput("");
    syncChatState(updated, activeSite, language);
    handleBotResponse(text, updated);
  };

  const handleRetry = () => {
    if (errorState?.query) {
      const q = errorState.query;
      setErrorState(null);
      handleBotResponse(q, messages);
    }
  };

  const handleActionClick = (action) => {
    if (!action || !action.href) return;
    const href = action.href;
    if (href.includes("#")) {
      const [path, hash] = href.split("#");
      if (typeof window !== "undefined" && (window.location.pathname === path || !path)) {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
          window.history.pushState(null, "", `#${hash}`);
          return;
        }
      }
    }
    router.push(href);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 print:hidden">
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-2 bg-gradient-to-r from-terracotta-600 to-amber-600 text-white px-4 py-3 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 focus:outline-hidden focus:ring-4 focus:ring-terracotta-400 cursor-pointer"
          aria-label="Open AI Tourist Guide"
        >
          <span className="text-base select-none leading-none">🤠</span>
          <span className="font-serif font-bold text-sm tracking-wide hidden sm:inline">
            AI Tourist Guide
          </span>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
        </button>
      )}

      {/* Chat Window Panel */}
      {isOpen && (
        <div className="bg-white dark:bg-stone-900 border border-sandstone-300 dark:border-stone-800 rounded-2xl shadow-2xl w-[92vw] sm:w-[440px] h-[600px] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="p-3.5 bg-gradient-to-r from-terracotta-700 to-stone-900 text-white flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center text-sm">
                🤠
              </div>
              <div>
                <h3 className="font-serif font-bold text-sm flex items-center gap-1.5 leading-tight">
                  AI Tourist Guide
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-400/30">
                    Live AI
                  </span>
                </h3>
                <span className="text-[10px] text-amber-200/90 flex items-center gap-1">
                  General AI & Smart Navigation
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 relative">
              {/* Chat History Drawer Toggle */}
              <button
                type="button"
                onClick={() => setShowHistory((v) => !v)}
                className={`p-1.5 rounded-lg transition cursor-pointer flex items-center gap-1 text-[11px] ${
                  showHistory ? "bg-white/30 text-white font-bold" : "text-white/80 hover:text-white hover:bg-white/10"
                }`}
                title="View Past Conversations"
                aria-label="Chat History"
              >
                <History className="w-4 h-4" />
              </button>

              {/* 3-Way Language Selector Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowLangMenu((v) => !v)}
                  className="px-2 py-1 rounded-md text-[11px] font-bold bg-white/10 hover:bg-white/20 text-white transition flex items-center gap-1 cursor-pointer"
                  title="Select Language"
                >
                  <Languages className="w-3 h-3 text-amber-300" />
                  <span>
                    {language === "hi" ? "हिंदी" : language === "hinglish" ? "Hinglish" : "English"}
                  </span>
                  <ChevronDown className="w-3 h-3 opacity-70" />
                </button>

                {showLangMenu && (
                  <div className="absolute right-0 top-full mt-1 w-28 bg-white dark:bg-stone-800 border border-sandstone-300 dark:border-stone-700 rounded-lg shadow-xl py-1 z-50 text-stone-900 dark:text-stone-100 text-xs">
                    {[
                      { id: "en", label: "English" },
                      { id: "hi", label: "हिंदी" },
                      { id: "hinglish", label: "Hinglish" },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectLanguage(item.id)}
                        className={`w-full text-left px-3 py-1.5 hover:bg-sandstone-100 dark:hover:bg-stone-700 transition cursor-pointer flex items-center justify-between ${
                          language === item.id ? "font-bold text-terracotta-600 dark:text-terracotta-400" : ""
                        }`}
                      >
                        {item.label}
                        {language === item.id && <span className="text-terracotta-600">✓</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Reset/New Chat */}
              <button
                type="button"
                onClick={handleCreateNewChat}
                className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
                title="Start New Chat"
                aria-label="New Chat"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
                aria-label="Close Assistant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Active Monument Focus Bar */}
          {activeSite && !showHistory && (
            <div className="px-3 py-1.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200/60 dark:border-amber-900/40 flex items-center justify-between text-[11px] text-amber-900 dark:text-amber-200">
              <span className="flex items-center gap-1.5 font-medium truncate">
                <MapPin className="w-3.5 h-3.5 text-terracotta-600 shrink-0" />
                Focus: <strong className="font-bold">{activeSite.name}</strong>
              </span>
              <button
                type="button"
                onClick={() => setActiveSite(null)}
                className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 underline text-[10px] shrink-0 cursor-pointer"
                title="Clear destination focus"
              >
                Clear
              </button>
            </div>
          )}

          {/* Chat History Panel */}
          {showHistory ? (
            <div className="flex-1 p-3 overflow-y-auto space-y-2 bg-sandstone-50 dark:bg-stone-950 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-sandstone-200 dark:border-stone-800">
                <span className="font-serif font-bold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-terracotta-600" />
                  Past Conversations
                </span>
                <button
                  type="button"
                  onClick={handleCreateNewChat}
                  className="flex items-center gap-1 text-[11px] font-bold text-terracotta-600 hover:text-terracotta-700 bg-sandstone-200/60 dark:bg-stone-800 px-2 py-1 rounded-lg transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Chat
                </button>
              </div>

              {savedChats.length === 0 ? (
                <div className="text-center py-12 text-stone-400 space-y-2">
                  <MessageSquare className="w-8 h-8 mx-auto opacity-40 text-stone-500" />
                  <p>No previous conversations yet.</p>
                  <p className="text-[11px]">Start chatting to save history automatically!</p>
                </div>
              ) : (
                <div className="space-y-1.5 pt-1">
                  {savedChats.map((chat) => (
                    <div
                      key={chat.id}
                      onClick={() => handleSelectChat(chat)}
                      className={`group p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        currentChatId === chat.id
                          ? "bg-terracotta-50 dark:bg-terracotta-950/40 border-terracotta-300 dark:border-terracotta-800/60 text-terracotta-900 dark:text-terracotta-200 font-medium"
                          : "bg-white dark:bg-stone-900 border-sandstone-200 dark:border-stone-800 hover:border-terracotta-300 text-stone-700 dark:text-stone-300"
                      }`}
                    >
                      <div className="truncate flex-1">
                        <div className="truncate text-xs font-semibold">{chat.title}</div>
                        <div className="text-[10px] text-stone-400 flex items-center gap-2 pt-0.5">
                          <span>{new Date(chat.updatedAt).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>{chat.messages?.length || 0} messages</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleDeleteChat(e, chat.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-stone-400 hover:text-red-500 transition rounded"
                        title="Delete Chat"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Messages Area */
            <div className="flex-1 p-3.5 overflow-y-auto space-y-3.5 text-xs bg-sandstone-50/50 dark:bg-stone-950/40">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex gap-2 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  {m.sender === "bot" && (
                    <div className="w-6 h-6 rounded-full bg-terracotta-100 dark:bg-terracotta-950 text-terracotta-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] p-3 rounded-2xl space-y-2.5 ${
                      m.sender === "user"
                        ? "bg-terracotta-600 text-white rounded-br-xs"
                        : "bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200 border border-sandstone-200 dark:border-stone-800 rounded-bl-xs shadow-xs"
                    }`}
                  >
                    <div className="font-serif text-xs space-y-1">
                      {renderFormattedMessage(m.text)}
                    </div>

                    {/* Primary Module Navigation Action Button */}
                    {m.sender === "bot" && m.action && m.action.href && (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => handleActionClick(m.action)}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-terracotta-600 to-amber-600 hover:from-terracotta-700 hover:to-amber-700 text-white text-xs font-semibold shadow-sm hover:shadow-md transition active:scale-[0.98] cursor-pointer"
                        >
                          <span className="truncate">{m.action.label}</span>
                          <ArrowRight className="w-4 h-4 shrink-0 text-amber-200" />
                        </button>
                      </div>
                    )}

                    {/* Secondary Action Button if available */}
                    {m.sender === "bot" && m.secondaryAction && m.secondaryAction.href && (
                      <div className="pt-0.5">
                        <button
                          type="button"
                          onClick={() => handleActionClick(m.secondaryAction)}
                          className="w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-sandstone-100 dark:bg-stone-800 hover:bg-sandstone-200 dark:hover:bg-stone-750 text-stone-800 dark:text-stone-200 border border-sandstone-300 dark:border-stone-700 text-[11px] font-semibold transition active:scale-[0.98] cursor-pointer"
                        >
                          <span className="truncate">{m.secondaryAction.label}</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0 text-terracotta-600 dark:text-terracotta-400" />
                        </button>
                      </div>
                    )}

                    {/* Historical Period Badge in Chat Bubble */}
                    {m.sender === "bot" && m.historicalPeriod && (
                      <div className="pt-1 border-t border-sandstone-100 dark:border-stone-800 text-[10px] text-stone-500 dark:text-stone-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-terracotta-600 shrink-0" />
                        <span className="truncate">{m.historicalPeriod}</span>
                      </div>
                    )}

                    {/* Source and Timestamp */}
                    <div className="flex items-center justify-between text-[10px] opacity-75 pt-0.5">
                      {m.source && (
                        <span className="font-mono bg-sandstone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 px-1.5 py-0.2 rounded font-semibold truncate max-w-[200px]">
                          {m.source}
                        </span>
                      )}
                      <span>{m.timestamp}</span>
                    </div>

                    {/* Clickable Suggested Questions */}
                    {m.suggestedQuestions && m.suggestedQuestions.length > 0 && (
                      <div className="pt-1.5 flex flex-wrap gap-1 border-t border-sandstone-100 dark:border-stone-800">
                        {m.suggestedQuestions.map((sq, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => handleSend(sq)}
                            className="text-[10px] text-left px-2 py-0.5 rounded bg-sandstone-50 dark:bg-stone-800 text-terracotta-700 dark:text-terracotta-300 border border-sandstone-200 dark:border-stone-700 hover:border-terracotta-400 cursor-pointer transition"
                          >
                            ✨ {sq}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {m.sender === "user" && (
                    <div className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              ))}

              {/* Error & Retry Banner */}
              {errorState && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 text-red-800 dark:text-red-300 text-xs flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                    <span>{errorState.message}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="px-2 py-1 rounded bg-red-600 hover:bg-red-700 text-white font-medium text-[11px] flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Retry
                  </button>
                </div>
              )}

              {isTyping && (
                <div className="flex items-center gap-2 text-stone-400 text-xs italic">
                  <Bot className="w-3.5 h-3.5 animate-spin text-terracotta-600" />
                  <span>
                    {language === "hi"
                      ? "उत्तर तैयार किया जा रहा है..."
                      : language === "hinglish"
                      ? "Response prepare ho raha hai..."
                      : "Generating intelligent response..."}
                  </span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* Quick Capabilities & Dynamic Prompts Bar (when not in history view) */}
          {!showHistory && (
            <div className="px-3 py-2 bg-sandstone-100/60 dark:bg-stone-900 border-t border-sandstone-200 dark:border-stone-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => handleSend("What can you do for me?")}
                className="text-[11px] whitespace-nowrap bg-gradient-to-r from-amber-600 to-terracotta-600 text-white font-medium px-2.5 py-1 rounded-full shadow-xs hover:shadow transition shrink-0 cursor-pointer flex items-center gap-1"
                title="Explore assistant capabilities"
              >
                <Sparkles className="w-3 h-3" />
                <span>
                  {language === "hi" ? "सुविधाएं देखें" : language === "hinglish" ? "Kya kar sakte ho?" : "Capabilities"}
                </span>
              </button>

              {getSuggestionPrompts().map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="text-[11px] whitespace-nowrap bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 px-2.5 py-1 rounded-full border border-sandstone-300 dark:border-stone-700 hover:border-terracotta-500 transition shrink-0 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white dark:bg-stone-900 border-t border-sandstone-200 dark:border-stone-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === "hi"
                  ? "प्रश्न पूछें (उदा. लुधियाना, ताजमहल, टिकट, चुटकुला)..."
                  : language === "hinglish"
                  ? "Poochhein (e.g. Ludhiana, Taj Mahal, tickets, joke)..."
                  : "Ask anything (e.g. Ludhiana, Taj Mahal, tickets, joke)..."
              }
              className="flex-1 py-1.5 px-3 bg-sandstone-50 dark:bg-stone-800 border border-sandstone-300 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100 focus:outline-hidden focus:ring-2 focus:ring-terracotta-500"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!input.trim() || isTyping}
              className="shrink-0 p-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
