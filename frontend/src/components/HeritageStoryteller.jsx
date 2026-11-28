// frontend/src/components/HeritageStoryteller.jsx
// AI Heritage Storyteller Component
// Transforms text-heavy historical narratives into engaging, digestible, destination-specific stories
// Supports: Storyteller, Architecture Deep-Dive, Kid-Friendly, Timeline, and 60s Summary
// Grounded in verified Archaeological Survey of India (ASI) and UNESCO archives with audio speech playback.

"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  BookOpen,
  Landmark,
  Smile,
  Clock,
  Zap,
  Volume2,
  VolumeX,
  Send,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Languages,
  Compass,
  FileText,
  AlertCircle,
  Layers,
  Calendar,
  Check,
  Star,
  HelpCircle as QuestionIcon,
} from "lucide-react";
import { getDestinationPhoto, DEFAULT_FALLBACK_IMAGE } from "@/lib/destinationPhotos";

const MODES = [
  { id: "storyteller", labelEn: "Storyteller", labelHi: "ऐतिहासिक कथा", icon: BookOpen, descEn: "Engaging & human narrative", descHi: "रोचक व प्रेरक दास्तान" },
  { id: "architecture", labelEn: "Architecture", labelHi: "स्थापत्य विशेषज्ञ", icon: Landmark, descEn: "5-part structural deep-dive", descHi: "5-भागों में वास्तुकला विश्लेषण" },
  { id: "child_friendly", labelEn: "Kid-Friendly", labelHi: "बाल मित्र गाइड", icon: Smile, descEn: "Fun analogies for kids 8-12", descHi: "बच्चों के लिए मजेदार कहानी" },
  { id: "timeline", labelEn: "Timeline", labelHi: "कालक्रम (टाइमलाइन)", icon: Clock, descEn: "Chronological milestones", descHi: "ऐतिहासिक घटनाओं का क्रम" },
  { id: "quick_summary", labelEn: "60s Summary", labelHi: "60 सेकंड सारांश", icon: Zap, descEn: "5 fast executive takeaways", descHi: "5 मुख्य प्रश्नों के उत्तर" },
];

export function HeritageStoryteller({ site }) {
  const [mode, setMode] = useState("storyteller");
  const [language, setLanguage] = useState("en"); // "en" | "hi"
  const [customQuestion, setCustomQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [storyData, setStoryData] = useState(null);
  const [error, setError] = useState(null);

  // Audio Speech state (Studio TTS via /api/assistant/tts + Web Speech fallback)
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const speechUtteranceRef = useRef(null);
  const audioRef = useRef(null);
  const audioUrlRef = useRef(null);

  // Stop any playing audio (both HTML5 audio element and window.speechSynthesis)
  const stopAllAudio = () => {
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch (e) {}
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      try {
        URL.revokeObjectURL(audioUrlRef.current);
      } catch (e) {}
      audioUrlRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    setIsSpeaking(false);
    setIsLoadingAudio(false);
  };

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      setSpeechSupported(true);
    }
  }, []);

  // Stop speech when component unmounts or language/mode changes
  useEffect(() => {
    stopAllAudio();
    return () => stopAllAudio();
  }, [mode, language]);

  // Fetch story data from API
  const fetchStory = async (questionToAsk = "", currentMode = mode, currentLang = language) => {
    setLoading(true);
    setError(null);
    stopAllAudio();

    try {
      const res = await fetch("/api/assistant/storyteller", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId: site?.id,
          siteSlug: site?.slug,
          question: questionToAsk,
          mode: currentMode,
          language: currentLang,
        }),
      });

      if (!res.ok) throw new Error("Could not load heritage story.");
      const data = await res.json();
      setStoryData(data);
    } catch (err) {
      console.error("Storyteller fetch error:", err);
      setError("Unable to generate story at this moment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Immediate reset on site change to avoid showing previous destination's content
  useEffect(() => {
    if (site?.slug) {
      setStoryData(null);
      setError(null);
      stopAllAudio();
      fetchStory("", mode, language);
    }
  }, [site?.slug, mode, language]);

  // Fallback to browser Web Speech API if server audio stream is unreachable
  const playWebSpeechFallback = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setIsSpeaking(false);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(storyData.story);
      utterance.lang = language === "hi" ? "hi-IN" : "en-IN";
      utterance.rate = language === "hi" ? 0.95 : 1.0;

      const voices = window.speechSynthesis.getVoices();
      if (language === "hi") {
        const hindiVoice = voices.find(
          (v) =>
            v.lang.startsWith("hi") ||
            v.lang === "hi_IN" ||
            v.name.toLowerCase().includes("hindi") ||
            v.name.includes("हिन्दी") ||
            v.name.toLowerCase().includes("swara") ||
            v.name.toLowerCase().includes("kalpana") ||
            v.name.toLowerCase().includes("madhur")
        );
        if (hindiVoice) utterance.voice = hindiVoice;
      } else {
        const englishVoice =
          voices.find((v) => v.lang === "en-IN") ||
          voices.find((v) => v.lang.startsWith("en"));
        if (englishVoice) utterance.voice = englishVoice;
      }

      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      speechUtteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    } catch (e) {
      console.error("Web speech fallback error:", e);
      setIsSpeaking(false);
    }
  };

  // Handle Text-to-Speech audio narration: Primary is High-Fidelity Studio Audio API; Secondary is Web Speech
  const handleToggleSpeech = async () => {
    if (!storyData?.story) return;

    if (isSpeaking || isLoadingAudio) {
      stopAllAudio();
      return;
    }

    stopAllAudio();
    setIsLoadingAudio(true);

    try {
      const res = await fetch("/api/assistant/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: storyData.story,
          lang: language === "hi" ? "hi" : "en",
        }),
      });

      if (res.ok) {
        const blob = await res.blob();
        if (blob.size > 500) {
          const audioUrl = URL.createObjectURL(blob);
          audioUrlRef.current = audioUrl;
          const audio = new Audio(audioUrl);
          audioRef.current = audio;

          audio.onended = () => {
            setIsSpeaking(false);
            if (audioUrlRef.current) {
              URL.revokeObjectURL(audioUrlRef.current);
              audioUrlRef.current = null;
            }
          };

          audio.onerror = (err) => {
            console.warn("HTML5 audio playback error, falling back to Web Speech:", err);
            stopAllAudio();
            playWebSpeechFallback();
          };

          await audio.play();
          setIsSpeaking(true);
          setIsLoadingAudio(false);
          return;
        }
      }

      // If API returned non-OK or empty blob, fallback
      playWebSpeechFallback();
    } catch (err) {
      console.warn("TTS API fetch error, using Web Speech fallback:", err);
      playWebSpeechFallback();
    } finally {
      setIsLoadingAudio(false);
    }
  };

  const handleSubmitQuestion = (e) => {
    e.preventDefault();
    if (!customQuestion.trim()) return;
    fetchStory(customQuestion.trim(), mode, language);
    setCustomQuestion("");
  };

  const handleSuggestedClick = (suggested) => {
    fetchStory(suggested, mode, language);
  };

  const isHindi = language === "hi";

  // Render Story Content Based on Specialist Mode
  const renderSpecialistBody = () => {
    if (!storyData) return null;
    const structured = storyData.structuredData;

    // 1. TIMELINE SPECIALIST MODE
    if (storyData.mode === "timeline") {
      const timelineItems = Array.isArray(structured?.timeline)
        ? structured.timeline
        : Array.isArray(structured)
        ? structured
        : null;

      if (timelineItems && timelineItems.length > 0) {
        return (
          <div className="space-y-4">
            <div className="text-xs font-semibold text-[#C5B7A1] uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#E85A16]" />
              {isHindi ? "ऐतिहासिक कालक्रम मील के पत्थर:" : "Historical Chronological Milestones:"}
            </div>
            <div className="relative border-l-2 border-[#E85A16]/40 ml-3 pl-4 space-y-4">
              {timelineItems.map((item, idx) => (
                <div key={idx} className="relative group">
                  {/* Dot */}
                  <span className="absolute -left-[23px] top-1.5 w-3 h-3 rounded-full bg-[#E85A16] border-2 border-[#17120F] group-hover:scale-125 transition" />
                  <div className="bg-[#211A16] dark:bg-[#211A16] p-3.5 rounded-xl border border-[#382C25] dark:border-[#382C25] space-y-1.5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#2C211B] text-[#F2B632] border border-[#523F33]">
                        {item.yearOrPeriod}
                      </span>
                      <h4 className="text-xs sm:text-sm font-bold text-white dark:text-[#F4E8CE] font-serif">
                        {item.eventTitle}
                      </h4>
                    </div>
                    <p className="text-xs text-[#EADBBF] dark:text-[#EADBBF] leading-relaxed">
                      {item.explanation}
                    </p>
                    {item.whyItMatters && (
                      <div className="pt-1 text-[11px] font-medium text-[#F2B632] flex items-center gap-1">
                        <span className="font-bold">{isHindi ? "महत्व:" : "Why It Matters:"}</span>
                        <span className="text-[#EADBBF]">{item.whyItMatters}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }
    }

    // 2. ARCHITECTURE EXPERT MODE (Strict 5-Part Structure)
    if (storyData.mode === "architecture" && structured && typeof structured === "object" && structured.overview) {
      const sections = [
        { titleEn: "1. Architectural Overview", titleHi: "1. वास्तुकला अवलोकन", content: structured.overview },
        { titleEn: "2. Design and Structure", titleHi: "2. डिजाइन और संरचना", content: structured.designAndStructure },
        { titleEn: "3. Materials and Construction", titleHi: "3. सामग्री और निर्माण तकनीक", content: structured.materialsAndConstruction },
        { titleEn: "4. Unique Architectural Features", titleHi: "4. विशिष्ट वास्तुकला विशेषताएं", content: structured.uniqueFeatures },
        { titleEn: "5. Architectural Significance", titleHi: "5. वास्तुकला महत्व और प्रभाव", content: structured.significance },
      ];

      return (
        <div className="space-y-3.5">
          {sections.map((sec, idx) => (
            <div key={idx} className="bg-[#211A16] dark:bg-[#211A16] p-4 rounded-xl border border-[#382C25] dark:border-[#382C25] space-y-1.5 shadow-xs">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#F2B632] flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-[#E85A16]" />
                {isHindi ? sec.titleHi : sec.titleEn}
              </h4>
              <p className="text-xs sm:text-sm text-[#EADBBF] dark:text-[#EADBBF] leading-relaxed font-serif">
                {sec.content}
              </p>
            </div>
          ))}
        </div>
      );
    }

    // 3. KID-FRIENDLY GUIDE MODE (Strict 5-Part Structure)
    if (storyData.mode === "child_friendly" && structured && typeof structured === "object" && structured.meetMonument) {
      return (
        <div className="space-y-3.5">
          {/* 1. Meet the Monument */}
          <div className="bg-[#261E16] dark:bg-[#261E16] p-3.5 rounded-xl border border-amber-700/50 space-y-1">
            <h4 className="text-xs font-bold text-amber-300 flex items-center gap-1.5 uppercase tracking-wider">
              🏰 {isHindi ? "स्मारक से मिलिए!" : "1. Meet the Monument!"}
            </h4>
            <p className="text-xs sm:text-sm text-[#F4E8CE] leading-relaxed">
              {structured.meetMonument}
            </p>
          </div>

          {/* 2. Its Interesting Story */}
          <div className="bg-[#19241C] dark:bg-[#19241C] p-3.5 rounded-xl border border-emerald-700/50 space-y-1">
            <h4 className="text-xs font-bold text-emerald-300 flex items-center gap-1.5 uppercase tracking-wider">
              📖 {isHindi ? "इसकी मजेदार कहानी" : "2. Its Interesting Story"}
            </h4>
            <p className="text-xs sm:text-sm text-[#F4E8CE] leading-relaxed">
              {structured.interestingStory}
            </p>
          </div>

          {/* 3. What Makes It Special */}
          <div className="bg-[#18232B] dark:bg-[#18232B] p-3.5 rounded-xl border border-sky-700/50 space-y-1">
            <h4 className="text-xs font-bold text-sky-300 flex items-center gap-1.5 uppercase tracking-wider">
              ✨ {isHindi ? "यह इतना खास क्यों है?" : "3. What Makes It Special?"}
            </h4>
            <p className="text-xs sm:text-sm text-[#F4E8CE] leading-relaxed">
              {structured.whatMakesItSpecial}
            </p>
          </div>

          {/* 4. Three Fun Facts */}
          {Array.isArray(structured.funFacts) && structured.funFacts.length > 0 && (
            <div className="bg-[#231A29] dark:bg-[#231A29] p-3.5 rounded-xl border border-purple-700/50 space-y-2">
              <h4 className="text-xs font-bold text-purple-300 flex items-center gap-1.5 uppercase tracking-wider">
                💡 {isHindi ? "तीन मजेदार तथ्य" : "4. Three Fun Facts"}
              </h4>
              <ul className="space-y-1.5">
                {structured.funFacts.map((fact, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-[#F4E8CE] flex items-start gap-2">
                    <span className="text-purple-400 font-bold shrink-0">⭐</span>
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 5. One Thing to Remember */}
          <div className="bg-[#2B1B1D] dark:bg-[#2B1B1D] p-3.5 rounded-xl border border-rose-700/50 space-y-1">
            <h4 className="text-xs font-bold text-rose-300 flex items-center gap-1.5 uppercase tracking-wider">
              🌟 {isHindi ? "याद रखने योग्य एक बात" : "5. One Thing to Remember"}
            </h4>
            <p className="text-xs sm:text-sm text-white font-semibold leading-relaxed">
              {structured.oneThingToRemember}
            </p>
          </div>
        </div>
      );
    }

    // 4. 60-SECOND EXECUTIVE SUMMARY MODE (5 Key Questions)
    if (storyData.mode === "quick_summary" && structured && typeof structured === "object" && structured.whatIsIt) {
      const qList = [
        { qEn: "1. What is this monument?", qHi: "1. यह स्मारक क्या है?", a: structured.whatIsIt },
        { qEn: "2. Who built or established it?", qHi: "2. इसे किसने बनवाया या स्थापित किया?", a: structured.whoBuiltIt },
        { qEn: "3. When and why was it built?", qHi: "3. यह कब और क्यों बनाया गया?", a: structured.whenAndWhy },
        { qEn: "4. What makes it unique?", qHi: "4. इसे क्या विशिष्ट बनाता है?", a: structured.whatMakesItUnique },
        { qEn: "5. Why is it historically important?", qHi: "5. यह ऐतिहासिक रूप से महत्वपूर्ण क्यों है?", a: structured.whyHistoricallyImportant },
      ];

      return (
        <div className="space-y-2.5">
          {qList.map((item, idx) => (
            <div key={idx} className="bg-[#211A16] dark:bg-[#211A16] p-3.5 rounded-xl border border-[#382C25] dark:border-[#382C25] space-y-1">
              <span className="text-xs font-bold text-[#F2B632] block">
                {isHindi ? item.qHi : item.qEn}
              </span>
              <p className="text-xs sm:text-sm text-[#EADBBF] dark:text-[#EADBBF] leading-relaxed">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      );
    }

    // 5. STORYTELLER HISTORICAL NARRATIVE MODE (Default Narrative Prose)
    return (
      <div className="text-[#F4E8CE] text-sm sm:text-base leading-relaxed whitespace-pre-line font-serif">
        {storyData.story}
      </div>
    );
  };

  return (
    <div className="bg-[#17120F] dark:bg-[#17120F] rounded-2xl border-2 border-[#382C25] dark:border-[#382C25] p-5 sm:p-7 shadow-sm space-y-6 text-[#F4E8CE]">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#382C25]">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#261D18] text-[#E85A16] flex items-center justify-center shrink-0 text-xl border border-[#382C25]">
            🤠
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg sm:text-xl font-serif font-bold text-white dark:text-[#F4E8CE] flex items-center gap-1.5">
                <span>🤠</span> {isHindi ? "एआई टूरिस्ट गाइड" : "AI Tourist Guide"}
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700/60 uppercase tracking-wider">
                ASI Verified
              </span>
            </div>
            <p className="text-xs text-[#C5B7A1] dark:text-[#C5B7A1] mt-0.5">
              {isHindi
                ? "लंबे नीरस अनुच्छेदों के बजाय: ऐतिहासिक घटनाएं, स्थापत्य कला और बच्चों के लिए सरल कथाएं।"
                : "Tired of lengthy textbook paragraphs? Discover historical events, architectural wonders, and child-friendly stories."}
            </p>
          </div>
        </div>

        {/* Language Toggle (English / Hindi) */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto bg-[#211A16] dark:bg-[#211A16] p-1 rounded-xl border border-[#382C25] dark:border-[#382C25] shadow-xs">
          <Languages className="w-3.5 h-3.5 text-[#C5B7A1] ml-1.5" />
          <button
            onClick={() => setLanguage("en")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              language === "en"
                ? "bg-[#E85A16] text-white shadow-xs"
                : "text-[#C5B7A1] hover:text-white hover:bg-[#2C231E]"
            }`}
          >
            English
          </button>
          <button
            onClick={() => setLanguage("hi")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              language === "hi"
                ? "bg-[#E85A16] text-white shadow-xs"
                : "text-[#C5B7A1] hover:text-white hover:bg-[#2C231E]"
            }`}
          >
            हिन्दी
          </button>
        </div>
      </div>

      {/* Mode Selector Tabs (5 Independent AI Specialists) */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-[#C5B7A1] uppercase tracking-wider flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-[#E85A16]" />
          {isHindi ? "कहानी मोड चुनें:" : "Choose Storytelling Mode:"}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {MODES.map((m) => {
            const Icon = m.icon;
            const isSelected = mode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition relative ${
                  isSelected
                    ? "bg-[#211A16] dark:bg-[#211A16] border-2 border-[#E85A16] dark:border-[#F2B632] shadow-md ring-2 ring-[#E85A16]/20 font-semibold"
                    : "bg-[#1A1412] dark:bg-[#1A1412] border border-[#382C25] dark:border-[#382C25] hover:border-[#E85A16]/50 dark:hover:border-[#F2B632]/50 hover:bg-[#261E1A]"
                }`}
              >
                {isSelected && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#E85A16] dark:bg-[#F2B632] ring-2 ring-[#17120F]" />
                )}
                <Icon className={`w-4 h-4 mb-1 transition-transform ${isSelected ? "text-[#E85A16] dark:text-[#F2B632] scale-110" : "text-[#A8988B] dark:text-[#A8988B]"}`} />
                <span className={`text-xs ${isSelected ? "text-white dark:text-[#F4E8CE] font-bold" : "text-[#C5B7A1] dark:text-[#C5B7A1] font-medium"}`}>
                  {isHindi ? m.labelHi : m.labelEn}
                </span>
                <span className={`text-[10px] line-clamp-1 mt-0.5 ${isSelected ? "text-[#EADBBF] dark:text-[#EADBBF] font-semibold" : "text-[#8C7E72] dark:text-[#8C7E72]"}`}>
                  {isHindi ? m.descHi : m.descEn}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Authentic Monument Visual Card */}
      {site && (() => {
        const storyPhoto = getDestinationPhoto(site);
        return (
          <div className="relative aspect-[16/6] rounded-xl overflow-hidden border border-sandstone-200 dark:border-stone-800 shadow-xs group">
            <img
              src={storyPhoto.imagePath}
              alt={storyPhoto.alt}
              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/30 to-transparent" />
            <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between text-white text-xs">
              <span className="font-serif font-bold drop-shadow-sm flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-amber-400" />
                {site.name} · {site.city}, {site.state}
              </span>
              <span className="text-[11px] text-stone-300 backdrop-blur-xs px-2.5 py-0.5 rounded-full bg-black/50 font-mono">
                {site.dynasty} ({site.builtYear})
              </span>
            </div>
          </div>
        );
      })()}

      {/* Story & Grounding Display */}
      {loading ? (
        <div className="bg-white dark:bg-stone-800/60 rounded-xl p-8 border border-sandstone-200 dark:border-stone-800 flex flex-col items-center justify-center text-center space-y-3">
          <div className="w-8 h-8 rounded-full border-2 border-terracotta-600 border-t-transparent animate-spin" />
          <p className="text-sm font-medium text-stone-600 dark:text-stone-300">
            {isHindi
              ? "पुरातत्वीय अभिलेखों से स्वतंत्र विशेषज्ञ विश्लेषण तैयार हो रहा है..."
              : "Grounding authentic story from ASI and UNESCO archives..."}
          </p>
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => fetchStory("", mode, language)}
            className="flex items-center gap-1 text-xs font-bold underline"
          >
            <RotateCcw className="w-3.5 h-3.5" /> {isHindi ? "पुनः प्रयास करें" : "Retry"}
          </button>
        </div>
      ) : storyData ? (
        <div className="space-y-5 animate-in fade-in duration-300">
          {/* Main Story Narrative Card */}
          <div className="bg-[#1E1714] dark:bg-[#1E1714] rounded-xl p-5 sm:p-6 border border-[#382C25] dark:border-[#382C25] shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#382C25]">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#2C211B] text-[#F2B632] border border-[#523F33] capitalize">
                  {storyData.mode.replace("_", " ")} Mode
                </span>
                <span className="text-xs font-medium text-[#C5B7A1]">
                  {isHindi ? "हिन्दी विवरण" : "English Narrative"}
                </span>
              </div>

              {/* Text-To-Speech Button */}
              {storyData?.story && (
                <button
                  type="button"
                  onClick={handleToggleSpeech}
                  disabled={isLoadingAudio}
                  className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition ${
                    isSpeaking
                      ? "bg-rose-950 text-rose-300 border-rose-800 animate-pulse shadow-xs"
                      : isLoadingAudio
                      ? "bg-amber-950/60 text-amber-300 border-amber-800 cursor-wait"
                      : "bg-[#2C211B] text-[#F2B632] border border-[#523F33] hover:bg-[#382B23] shadow-2xs"
                  }`}
                  title={isHindi ? "ऑडियो विवरण सुनें" : "Listen to audio story narration"}
                >
                  {isLoadingAudio ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-[#F2B632] border-t-transparent rounded-full animate-spin" />
                      <span>{isHindi ? "ऑडियो लोड हो रहा है..." : "Loading audio..."}</span>
                    </>
                  ) : isSpeaking ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" /> {isHindi ? "ऑडियो रोकें" : "Stop Audio"}
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-[#E85A16]" /> {isHindi ? "ऑडियो सुनें" : "Listen (Audio)"}
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Structured Specialist Content */}
            {renderSpecialistBody()}
          </div>

          {/* 4 Novelty Grounding Metadata Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* 1. Historical Period */}
            <div className="bg-[#211A16] dark:bg-[#211A16] p-3.5 rounded-xl border border-[#382C25] dark:border-[#382C25] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#C5B7A1]">
                <Clock className="w-3.5 h-3.5 text-[#E85A16]" />
                {isHindi ? "ऐतिहासिक कालखंड" : "Historical Period"}
              </div>
              <p className="text-xs font-semibold text-white dark:text-[#F4E8CE] line-clamp-2">
                {storyData.historicalPeriod}
              </p>
            </div>

            {/* 2. Related Monument Section */}
            <div className="bg-[#211A16] dark:bg-[#211A16] p-3.5 rounded-xl border border-[#382C25] dark:border-[#382C25] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#C5B7A1]">
                <Compass className="w-3.5 h-3.5 text-[#E85A16]" />
                {isHindi ? "संबंधित स्मारक खंड" : "Monument Section"}
              </div>
              <p className="text-xs font-semibold text-white dark:text-[#F4E8CE] line-clamp-2">
                {storyData.monumentSection}
              </p>
            </div>

            {/* 3. Architecture Highlights */}
            <div className="bg-[#211A16] dark:bg-[#211A16] p-3.5 rounded-xl border border-[#382C25] dark:border-[#382C25] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#C5B7A1]">
                <Landmark className="w-3.5 h-3.5 text-[#E85A16]" />
                {isHindi ? "मुख्य वास्तुकला तत्व" : "Key Architectural Elements"}
              </div>
              <p className="text-xs font-semibold text-white dark:text-[#F4E8CE] line-clamp-2">
                {storyData.architecturalHighlights?.[0] || (isHindi ? "पारंपरिक पाषाण शिल्प" : "Traditional Stone Craft")}
              </p>
            </div>

            {/* 4. Verified Source */}
            <div className="bg-[#211A16] dark:bg-[#211A16] p-3.5 rounded-xl border border-[#382C25] dark:border-[#382C25] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                {isHindi ? "प्रमाणित स्रोत" : "Official Source"}
              </div>
              <p className="text-[11px] text-[#C5B7A1] line-clamp-2 font-medium">
                {storyData.source}
              </p>
            </div>
          </div>

          {/* Did You Know? / Verified Fact Banner */}
          {storyData.verifiedFact && (
            <div className="bg-[#261E16] dark:bg-[#261E16] border border-amber-700/60 rounded-xl p-4 flex items-start gap-3">
              <div className="p-1 rounded-full bg-amber-500/10 text-amber-400 shrink-0 mt-0.5">
                <AlertCircle className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  {isHindi ? "रोचक प्रामाणिक तथ्य (Fact Check):" : "Verified Historical Fact:"}
                </span>
                <p className="text-xs text-[#F4E8CE] leading-relaxed font-medium">
                  {storyData.verifiedFact}
                </p>
              </div>
            </div>
          )}

          {/* Suggested Follow-up Questions */}
          {storyData.suggestedQuestions && storyData.suggestedQuestions.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#C5B7A1] flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-[#E85A16]" />
                {isHindi ? "सुझाए गए प्रश्न (क्लिक करें):" : "Suggested Next Questions (Click to Ask):"}
              </div>
              <div className="flex flex-wrap gap-2">
                {storyData.suggestedQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestedClick(q)}
                    className="text-xs text-left px-3 py-1.5 rounded-lg bg-[#211A16] dark:bg-[#211A16] text-[#EADBBF] dark:text-[#EADBBF] border border-[#382C25] dark:border-[#382C25] hover:border-[#E85A16] dark:hover:border-[#F2B632] hover:bg-[#2C211B] transition shadow-2xs font-medium"
                  >
                    ✨ {q}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}

      {/* Ask Any Custom Question Bar */}
      <form onSubmit={handleSubmitQuestion} className="relative pt-2">
        <input
          type="text"
          value={customQuestion}
          onChange={(e) => setCustomQuestion(e.target.value)}
          placeholder={
            isHindi
              ? `${site?.name || "स्मारक"} के बारे में कोई भी प्रश्न पूछें (जैसे: इतिहास, वास्तुकला, रहस्य)...`
              : `Ask anything about ${site?.name || "this monument"} (e.g. why is it important, architectural secrets)...`
          }
          className="w-full pl-4 pr-24 py-2.5 rounded-xl bg-[#211A16] dark:bg-[#211A16] border border-[#382C25] dark:border-[#382C25] text-white dark:text-[#F4E8CE] placeholder:text-[#8C7E72] text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#E85A16] shadow-xs"
        />
        <button
          type="submit"
          disabled={loading || !customQuestion.trim()}
          className="absolute right-1.5 top-3.5 px-3 py-1.5 rounded-lg bg-[#E85A16] hover:bg-[#D99016] disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1 transition shadow-xs"
        >
          <span>{isHindi ? "पूछें" : "Ask"}</span>
          <Send className="w-3 h-3" />
        </button>
      </form>
    </div>
  );
}
