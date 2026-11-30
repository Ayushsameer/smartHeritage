// app/planner/page.js
// HERITAGESMART — COMPLETE INTELLIGENT HERITAGE TOURISM CONCIERGE
// Features contextual auto-opening inline date picker, full multi-category visitor tariffs,
// chronological bottom-rendered scannable QR ticket confirmation, persistent chat history,
// and saved heritage itineraries.

"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  Sparkles,
  Compass,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Ticket,
  CloudSun,
  ShieldCheck,
  UserCheck,
  LogIn,
  Download,
  Printer,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  RotateCcw,
  Navigation,
  ExternalLink,
  Users,
  Info,
  Send,
  Loader2,
  AlertTriangle,
  LocateFixed,
  Building2,
  Layers,
  MessageSquare,
  BookmarkCheck,
  Trash2,
  Edit2,
  PlusCircle,
  Search,
  X,
  Languages,
  Check,
  BarChart3,
  CalendarDays,
  Sliders,
  PanelLeft,
  PanelLeftClose,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CrowdBadge } from "@/components/CrowdBadge";
import { useAuth } from "@/context/AuthContext";
import { SUGGESTION_CATEGORIES } from "@/lib/conciergeConstants";
import { PlannerLeftSidebar } from "@/components/PlannerLeftSidebar";
import { getDestinationPhoto, DEFAULT_FALLBACK_IMAGE } from "@/lib/destinationPhotos";
import { generateConversationTitle } from "@/lib/conciergeTitleGenerator";

export default function ConversationalConciergePage() {
  const { user, login } = useAuth();
  const chatBottomRef = useRef(null);

  // Active persistent conversation ID & stable ref to prevent duplicate creation
  const [activeConversationId, setActiveConversationId] = useState(null);
  const activeConversationIdRef = useRef(activeConversationId);
  useEffect(() => {
    activeConversationIdRef.current = activeConversationId;
  }, [activeConversationId]);

  // Conversational Messages State
  const [messages, setMessages] = useState([
    {
      id: "initial-welcome",
      sender: "concierge",
      text: "Namaste! I am your **HeritageSmart Tourism Concierge**. I can help you discover iconic Indian heritage monuments, compare visiting dates, find the best visiting times with the lowest crowds, and reserve official ASI admission passes.\n\nHow would you like to start today? You can choose an option below or type naturally, such as *\"Taj Mahal tomorrow morning for 2 adults\"*, *\"Explore Jaipur\"*, or *\"Compare Taj Mahal crowd on Friday vs Sunday\"*.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      quickReplies: [
        "Explore Jaipur",
        "Taj Mahal tomorrow",
        "Heritage sites near me",
        "Compare Taj Mahal on Friday vs Sunday",
        "Palaces across India",
        "5 hours in Delhi",
        "Less crowded places this weekend",
      ],
      widgets: {},
    },
  ]);

  const [conciergeState, setConciergeState] = useState(null);
  const [inputValue, setInputValue] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [demoLoginLoading, setDemoLoginLoading] = useState(false);
  const [geoLocating, setGeoLocating] = useState(false);
  const [bookingInProgress, setBookingInProgress] = useState(false);

  // Inline Calendar state (Month & Year navigation)
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  // Suggestion Categories
  const [activeCategoryTab, setActiveCategoryTab] = useState("destinations");

  // Dedicated Planner Internal Left Sidebar (Planning Library) State
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [conversationsList, setConversationsList] = useState([]);
  const [savedPlansList, setSavedPlansList] = useState([]);
  const [loadingLibraryData, setLoadingLibraryData] = useState(false);
  const [searchFilter, setSearchFilter] = useState("");

  // Plan saving feedback
  const [savingPlan, setSavingPlan] = useState(false);
  const [planSaveSuccess, setPlanSaveSuccess] = useState(false);

  // Language state ("en" | "hi")
  const [currentLang, setCurrentLang] = useState("en");

  const prevMessagesCountRef = useRef(messages.length);
  const prevLastMessageIdRef = useRef(messages[messages.length - 1]?.id);

  // Auto-scroll chat to latest message smoothly ONLY when a genuinely new conversation message is added
  useEffect(() => {
    const lastMsgId = messages[messages.length - 1]?.id;
    const isNewMessage =
      messages.length > prevMessagesCountRef.current ||
      (lastMsgId && lastMsgId !== prevLastMessageIdRef.current);

    if (isNewMessage) {
      chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    prevMessagesCountRef.current = messages.length;
    prevLastMessageIdRef.current = lastMsgId;
  }, [messages]);

  // Load user conversations & saved plans for internal sidebar
  const fetchLibraryData = async (autoRestore = false) => {
    if (!user) return;
    setLoadingLibraryData(true);
    try {
      const [convRes, planRes] = await Promise.all([
        fetch(`/api/planner/conversations?search=${encodeURIComponent(searchFilter)}`),
        fetch("/api/planner/saved-plans"),
      ]);
      const convData = await convRes.json();
      const planData = await planRes.json();
      if (convData.success) {
        const convs = convData.conversations || [];
        setConversationsList(convs);

        // Auto-restore active conversation if returning from refresh or navigation
        if (autoRestore && typeof window !== "undefined") {
          const urlParams = new URLSearchParams(window.location.search);
          const targetConvId =
            urlParams.get("c") ||
            urlParams.get("convId") ||
            localStorage.getItem("heritagesmart_active_conv_id");

          if (targetConvId) {
            handleLoadConversation(targetConvId);
          } else if (convs.length > 0 && !activeConversationIdRef.current) {
            // Restore latest conversation if user didn't start a fresh blank chat
            handleLoadConversation(convs[0].id);
          }
        }
      }
      if (planData.success) {
        setSavedPlansList(planData.plans || []);
      }
    } catch (e) {
      console.warn("Failed to fetch library records:", e.message);
    } finally {
      setLoadingLibraryData(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchLibraryData(true);
    }
  }, [user]);

  // Execute turn with Concierge API
  const sendTurn = async ({
    message = "",
    action = null,
    actionPayload = null,
    location = null,
  }) => {
    setIsProcessing(true);

    // 1. If it's a user text message or explicit date selection action, append user bubble to stream
    if (message && !action) {
      const userMsg = {
        id: `user-${Date.now()}`,
        sender: "user",
        text: message,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, userMsg]);
    } else if (action === "SELECT_DATE" && actionPayload?.date) {
      const userMsg = {
        id: `user-date-${Date.now()}`,
        sender: "user",
        text: `Selected visiting date: **${actionPayload.date}**`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, userMsg]);
    }

    // 2. IMMEDIATE CHAT CREATION IN FRONTEND & BACKEND
    let currentConvId = activeConversationIdRef.current;
    let dynamicTitle = null;

    if (!currentConvId && user) {
      // Generate a stable conversation ID
      currentConvId = `conv_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      activeConversationIdRef.current = currentConvId;
      setActiveConversationId(currentConvId);

      const queryForTitle =
        message ||
        (action === "SELECT_DATE" ? `Visit on ${actionPayload?.date}` : "Heritage Visit Planning");
      dynamicTitle = generateConversationTitle(queryForTitle, conciergeState?.destination);

      // Immediately display the new conversation at the very top of Chat History sidebar
      const initialConv = {
        id: currentConvId,
        userId: user.id,
        title: dynamicTitle,
        bookingStatus: "IN_PROGRESS",
        lastMessage:
          message ||
          (action === "SELECT_DATE" ? `Visiting date: ${actionPayload?.date}` : "Heritage Planning"),
        messageCount: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setConversationsList((prev) => [initialConv, ...prev.filter((c) => c.id !== currentConvId)]);
    }

    try {
      const res = await fetch("/api/planner/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          state: conciergeState,
          action,
          actionPayload,
          location,
          conversationId: currentConvId,
          title: dynamicTitle,
          language: currentLang,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Concierge response failed");
      }

      setConciergeState(data.state);
      if (data.conversationId) {
        activeConversationIdRef.current = data.conversationId;
        setActiveConversationId(data.conversationId);

        // Update the conversation card in the sidebar with latest preview and status
        setConversationsList((prev) =>
          prev.map((c) =>
            c.id === currentConvId || c.id === data.conversationId
              ? {
                  ...c,
                  id: data.conversationId,
                  title: data.title || c.title,
                  bookingStatus: data.bookingStatus || c.bookingStatus || "IN_PROGRESS",
                  lastMessage: data.reply ? data.reply.substring(0, 100) : c.lastMessage,
                  messageCount: (c.messageCount || 1) + 1,
                  updatedAt: new Date().toISOString(),
                }
              : c
          )
        );
      }

      // Append concierge response to message stream (or update in-place if adjusting visitors)
      const conciergeMsg = {
        id: `concierge-${Date.now()}`,
        sender: "concierge",
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        quickReplies: data.quickReplies || [],
        widgets: data.widgets || {},
      };

      if (action === "UPDATE_VISITORS" && !actionPayload?.proceedToSummary) {
        setMessages((prev) => {
          const updated = [...prev];
          const lastMsgIndex = updated.length - 1;
          if (lastMsgIndex >= 0 && updated[lastMsgIndex].widgets?.visitorControls && data.widgets?.visitorControls) {
            updated[lastMsgIndex] = {
              ...updated[lastMsgIndex],
              widgets: {
                ...updated[lastMsgIndex].widgets,
                visitorControls: data.widgets.visitorControls,
              },
            };
            return updated;
          }
          return [...prev, conciergeMsg];
        });
      } else {
        setMessages((prev) => [...prev, conciergeMsg]);
      }
    } catch (err) {
      console.error("Concierge Turn Error:", err);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "concierge",
          text: "I encountered a brief connection issue. Please try typing your request again or pick one of the options below.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          quickReplies: ["Taj Mahal", "Red Fort", "Amer Fort", "Golden Temple"],
          widgets: {},
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  // Auto-initiate destination planning if siteId or site query param is present
  const hasTriggeredInitialSiteRef = useRef(false);
  useEffect(() => {
    if (typeof window !== "undefined" && !hasTriggeredInitialSiteRef.current) {
      const urlParams = new URLSearchParams(window.location.search);
      const siteParam = urlParams.get("site") || urlParams.get("siteId");
      if (siteParam) {
        hasTriggeredInitialSiteRef.current = true;
        const queryText = `Book tickets for ${siteParam.replace(/-/g, " ")}`;
        sendTurn({ message: queryText });
      }
    }
  }, []);

  // Text input submit
  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isProcessing) return;
    const text = inputValue.trim();
    setInputValue("");
    sendTurn({ message: text });
  };

  // Quick reply pill click
  const handleQuickReplyClick = (replyText) => {
    if (isProcessing) return;
    sendTurn({ message: replyText });
  };

  // Browser Geolocation Trigger
  const handleRequestLiveLocation = () => {
    if (!navigator.geolocation) {
      sendTurn({ message: "Find places near Delhi" });
      return;
    }

    setGeoLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLocating(false);
        sendTurn({
          action: "USE_MY_LOCATION",
          location: {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          },
        });
      },
      (err) => {
        console.warn("Geolocation denied or failed:", err.message);
        setGeoLocating(false);
        sendTurn({ message: "Heritage sites near Delhi" });
      },
      { timeout: 8000, enableHighAccuracy: false }
    );
  };

  // 1-Click Demo Login
  const handleQuickDemoLogin = async () => {
    setDemoLoginLoading(true);
    try {
      await login("user@demo.com", "user123");
    } catch (e) {
      console.error("Demo login error:", e);
    } finally {
      setDemoLoginLoading(false);
    }
  };

  // Confirm & Execute Ticket Booking via POST /api/bookings
  // Places the QR confirmation card chronologically at the bottom of the chat!
  const handleConfirmReservation = async (summary) => {
    if (!user) {
      window.location.href = "/login?redirect=/planner";
      return;
    }

    setBookingInProgress(true);

    try {
      // Filter out categories with 0 visitors; send all selected categories
      const activeItems = summary.visitors
        .filter((v) => v.quantity > 0)
        .map((v) => ({
          ticketTypeId: v.ticketTypeId,
          quantity: v.quantity,
        }));

      if (activeItems.length === 0) {
        throw new Error("Please select at least 1 visitor ticket before confirming.");
      }

      const payload = {
        siteId: summary.site.id,
        slotId: summary.slot.id,
        items: activeItems,
      };

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || (!data.booking && !data.success)) {
        throw new Error(data.error || "Failed to complete ticket reservation.");
      }

      const booking = data.booking;

      // Append official confirmed QR pass message at the bottom of the chronological conversation
      const confirmationMsg = {
        id: `confirmed-${booking.bookingCode}-${Date.now()}`,
        sender: "concierge",
        text: `🎉 **Official Ticket Pass Issued for ${booking.site?.name || summary.site.name}!**\n\nYour admission reservation is confirmed and registered with the Archaeological Survey of India (ASI) turnstile system. Your digital scannable QR ticket pass has been generated below:`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        widgets: {
          confirmedBooking: {
            id: booking.id,
            bookingCode: booking.bookingCode,
            qrToken: booking.qrToken,
            site: booking.site || summary.site,
            slot: booking.slot || summary.slot,
            totalAmount: booking.totalAmount,
            status: booking.status || "CONFIRMED",
            items: booking.items || summary.visitors.filter((v) => v.quantity > 0),
            date: booking.slot?.date || summary.date,
            formattedDate: summary.formattedDate,
            entryWindow: booking.slot
              ? `${booking.slot.startTime} – ${booking.slot.endTime}`
              : `${summary.slot.startTime} – ${summary.slot.endTime}`,
          },
        },
        quickReplies: [
          "View in My Bookings",
          "Get Directions",
          "Monument Guidelines",
          "Plan Another Trip",
        ],
      };

      setMessages((prev) => [...prev, confirmationMsg]);

      // Update state to BOOKED
      setConciergeState((prev) => ({
        ...prev,
        step: "BOOKED",
        bookingReference: booking.bookingCode,
      }));

      // Persist confirmation turn to SQLite conversation messages if thread exists
      const targetConvId = activeConversationIdRef.current || activeConversationId;
      if (targetConvId) {
        try {
          await fetch("/api/planner/concierge", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "CONFIRM_BOOKING",
              conversationId: targetConvId,
              state: { ...conciergeState, step: "BOOKED", bookingReference: booking.bookingCode },
            }),
          });

          // Instantly mark active conversation as COMPLETED in sidebar without page refresh
          setConversationsList((prev) =>
            prev.map((c) =>
              c.id === targetConvId
                ? {
                    ...c,
                    bookingStatus: "COMPLETED",
                    relatedBookingRef: booking.bookingCode,
                    lastMessage: `Confirmed admission pass: ${booking.bookingCode}`,
                    updatedAt: new Date().toISOString(),
                  }
                : c
            )
          );
        } catch (e) {
          // background sync
        }
      }
    } catch (err) {
      console.error("Booking error:", err);
      alert(`Booking Error: ${err.message}`);
    } finally {
      setBookingInProgress(false);
    }
  };

  // Save Current Itinerary as a Saved Plan
  const handleSaveCurrentPlan = async () => {
    if (!conciergeState?.destination || !conciergeState?.date) return;
    setSavingPlan(true);

    try {
      const res = await fetch("/api/planner/saved-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: activeConversationId,
          title: `${conciergeState.destination.name} Tour (${conciergeState.date})`,
          siteSlug: conciergeState.destination.slug,
          siteName: conciergeState.destination.name,
          category: conciergeState.destination.category,
          targetDate: conciergeState.date,
          timeSlot: conciergeState.slot ? `${conciergeState.slot.startTime} – ${conciergeState.slot.endTime}` : null,
          visitorSummary: conciergeState.visitors,
          crowdRecommendation: {
            preference: conciergeState.preference,
          },
        }),
      });

      const data = await res.json();
      if (data.success) {
        setPlanSaveSuccess(true);
        setTimeout(() => setPlanSaveSuccess(false), 3500);
        // Refresh saved plans list in left sidebar
        fetch("/api/planner/saved-plans")
          .then((r) => r.json())
          .then((d) => {
            if (d.success) setSavedPlansList(d.plans || []);
          })
          .catch(() => {});
      }
    } catch (err) {
      console.error("Failed to save plan:", err);
    } finally {
      setSavingPlan(false);
    }
  };

  // Section 1: Start a Fresh New Chat
  const handleStartNewChat = () => {
    activeConversationIdRef.current = null;
    setActiveConversationId(null);
    setConciergeState(null);
    setInputValue("");
    setPlanSaveSuccess(false);
    setIsMobileSidebarOpen(false);

    // Clear active conversation from storage and URL query
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("heritagesmart_active_conv_id");
        const url = new URL(window.location.href);
        url.searchParams.delete("c");
        url.searchParams.delete("convId");
        window.history.replaceState({}, "", url.toString());
      } catch (e) {}
    }
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: "bot",
        text: currentLang === "hi"
          ? "नमस्ते! मैं आपका **हेरिटेजस्मार्ट AI टूरिज़्म कंसीयर्ज** हूँ। आप भारत के 16 प्रमुख ऐतिहासिक स्मारकों के लिए रीयल-टाइम भीड़, मौसम और आधिकारिक ASI टिकट बुक कर सकते हैं। आप किस ऐतिहासिक स्थल या शहर में जाना चाहते हैं?"
          : "Namaste! I am your **HeritageSmart Tourism Concierge**. I can help you discover iconic Indian heritage monuments, compare visiting dates, find the best visiting times with the lowest crowds, and reserve official ASI admission passes.\n\nHow would you like to start today? You can choose an option below or type naturally, such as *\"Taj Mahal tomorrow morning for 2 adults\"*, *\"Explore Jaipur\"*, or *\"Compare Taj Mahal crowd on Friday vs Sunday\"*.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        quickReplies: [
          "Explore Jaipur",
          "Taj Mahal tomorrow",
          "Heritage sites near me",
          "Compare Taj Mahal on Friday vs Sunday",
          "Palaces across India",
          "5 hours in Delhi",
          "Less crowded places this weekend",
        ],
        widgets: {},
      },
    ]);
  };

  // Section 2: Load previous conversation from backend
  const handleLoadConversation = async (convId) => {
    if (!convId) return;
    setIsProcessing(true);
    setIsMobileSidebarOpen(false);

    try {
      const res = await fetch(`/api/planner/conversations/${convId}`);
      const data = await res.json();
      if (data.success && data.conversation) {
        activeConversationIdRef.current = data.conversation.id;
        setActiveConversationId(data.conversation.id);
        setConciergeState(data.conversation.state);
        if (data.conversation.messages && data.conversation.messages.length > 0) {
          setMessages(data.conversation.messages);
        }

        // Persist active conversation across refresh & page navigation
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem("heritagesmart_active_conv_id", data.conversation.id);
            const url = new URL(window.location.href);
            if (url.searchParams.get("c") !== data.conversation.id) {
              url.searchParams.set("c", data.conversation.id);
              window.history.replaceState({}, "", url.toString());
            }
          } catch (storageErr) {}
        }
      }
    } catch (e) {
      console.error("Failed to load conversation:", e);
    } finally {
      setIsProcessing(false);
    }
  };

  // Section 2: Rename conversation
  const handleRenameConversation = async (convId, newTitle) => {
    try {
      const res = await fetch(`/api/planner/conversations/${convId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });
      const data = await res.json();
      if (data.success) {
        setConversationsList((prev) =>
          prev.map((c) => (c.id === convId ? { ...c, title: newTitle } : c))
        );
      }
    } catch (e) {
      console.error("Failed to rename conversation:", e);
    }
  };

  // Section 2: Delete conversation with confirmation
  const handleDeleteConversation = async (e, convId) => {
    if (e) e.stopPropagation();
    if (!confirm("Are you sure you want to delete this conversation? This will not affect any confirmed ticket bookings.")) return;

    try {
      await fetch(`/api/planner/conversations/${convId}`, { method: "DELETE" });
      setConversationsList((prev) => prev.filter((c) => c.id !== convId));
      if (activeConversationId === convId) {
        handleStartNewChat();
      }
    } catch (e) {
      console.error("Failed to delete conversation:", e);
    }
  };

  // Section 3: Resume saved plan inside Concierge
  const handleResumeSavedPlan = (plan) => {
    setIsMobileSidebarOpen(false);
    sendTurn({
      message: `Visit ${plan.siteName} on ${plan.targetDate}`,
    });
  };

  // Section 3: Rename saved plan
  const handleRenamePlan = async (planId, newTitle) => {
    try {
      const res = await fetch(`/api/planner/saved-plans/${planId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });
      const data = await res.json();
      if (data.success) {
        setSavedPlansList((prev) =>
          prev.map((p) => (p.id === planId ? { ...p, title: newTitle } : p))
        );
      }
    } catch (e) {
      console.error("Failed to rename plan:", e);
    }
  };

  // Section 3: Delete saved plan with confirmation
  const handleDeletePlan = async (e, planId) => {
    if (e) e.stopPropagation();
    if (!confirm("Delete this saved plan? This will not cancel any confirmed ticket reservations.")) return;

    try {
      await fetch(`/api/planner/saved-plans/${planId}`, { method: "DELETE" });
      setSavedPlansList((prev) => prev.filter((p) => p.id !== planId));
    } catch (e) {
      console.error("Failed to delete plan:", e);
    }
  };

  // Backward compatibility alias for reset
  const handleReset = handleStartNewChat;

  // Calendar Helpers for Issue 1
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split("T")[0];

  const daysToSat = (6 - today.getDay() + 7) % 7 || 7;
  const sat = new Date(today);
  sat.setDate(today.getDate() + daysToSat);
  const saturdayStr = sat.toISOString().split("T")[0];

  const sun = new Date(today);
  sun.setDate(today.getDate() + daysToSat + 1);
  const sundayStr = sun.toISOString().split("T")[0];

  const nextWeek = new Date(today);
  nextWeek.setDate(today.getDate() + 7);
  const nextWeekStr = nextWeek.toISOString().split("T")[0];

  // Generate days in month for calendarViewDate
  const currentCalYear = calendarMonth.getFullYear();
  const currentCalMonth = calendarMonth.getMonth();
  const firstDayOfMonth = new Date(currentCalYear, currentCalMonth, 1).getDay();
  const daysInCalMonth = new Date(currentCalYear, currentCalMonth + 1, 0).getDate();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const handlePrevCalMonth = () => {
    setCalendarMonth(new Date(currentCalYear, currentCalMonth - 1, 1));
  };

  const handleNextCalMonth = () => {
    setCalendarMonth(new Date(currentCalYear, currentCalMonth + 1, 1));
  };

  const handleInlineDateSelect = (dateStr) => {
    if (!dateStr || isProcessing) return;
    sendTurn({
      action: "SELECT_DATE",
      actionPayload: { date: dateStr },
    });
  };

  // Dedicated in-place quantity update for visitor controls (no auto-scroll, instant response)
  const handleUpdateQuantity = (messageId, ticketTypeId, delta) => {
    setMessages((prevMessages) => {
      return prevMessages.map((msg) => {
        if (msg.id !== messageId || !msg.widgets?.visitorControls) {
          return msg;
        }

        const currentControls = msg.widgets.visitorControls;
        const currentTicketTypes = currentControls.ticketTypes || [];

        const targetIndex = currentTicketTypes.findIndex(
          (tt) => String(tt.ticketTypeId) === String(ticketTypeId)
        );

        if (targetIndex === -1) return msg;

        const currentItem = currentTicketTypes[targetIndex];
        const currentQty = currentItem.quantity || 0;
        const currentTotalVisitors = currentControls.totalVisitors || 0;
        const maxTotal = currentControls.maxTotal || 10;

        // Calculate proposed quantity
        const newQty = Math.max(0, currentQty + delta);
        const qtyDiff = newQty - currentQty;

        // If trying to increase beyond max capacity (10), ignore
        if (qtyDiff > 0 && currentTotalVisitors + qtyDiff > maxTotal) {
          return msg;
        }

        // If no actual change, return msg
        if (qtyDiff === 0) return msg;

        // Build updated ticket types
        const updatedTicketTypes = currentTicketTypes.map((tt, idx) => {
          if (idx === targetIndex) {
            return { ...tt, quantity: newQty };
          }
          return tt;
        });

        // Recalculate combined totals
        const newTotalVisitors = updatedTicketTypes.reduce(
          (sum, tt) => sum + (tt.quantity || 0),
          0
        );
        const newTotalAmount = updatedTicketTypes.reduce(
          (sum, tt) => sum + (tt.quantity || 0) * (tt.price || 0),
          0
        );

        // Keep conciergeState.visitors and totals in exact sync
        setConciergeState((prevState) => {
          if (!prevState) return prevState;
          const updatedVisitors = (prevState.visitors || []).map((v) => {
            if (String(v.ticketTypeId) === String(ticketTypeId)) {
              return { ...v, quantity: newQty };
            }
            return v;
          });
          return {
            ...prevState,
            visitors: updatedVisitors,
            totalVisitors: newTotalVisitors,
            totalAmount: newTotalAmount,
          };
        });

        return {
          ...msg,
          widgets: {
            ...msg.widgets,
            visitorControls: {
              ...currentControls,
              ticketTypes: updatedTicketTypes,
              totalVisitors: newTotalVisitors,
              totalAmount: newTotalAmount,
            },
          },
        };
      });
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-4 pb-20 px-2 sm:px-4">
      {/* Brand Header & Control Bar */}
      <div className="bg-[#171411] border border-[#C69A45]/30 rounded-3xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#D85A25]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#D85A25] to-[#C69A45] p-0.5 shadow-lg shrink-0 flex items-center justify-center">
              <div className="w-full h-full bg-[#171411] rounded-[14px] flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-[#C69A45]" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#E8DFD0] tracking-tight">
                  HeritageSmart Concierge
                </h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#D85A25]/20 text-[#D85A25] border border-[#D85A25]/30">
                  AI Live
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#E8DFD0]/70 mt-0.5">
                Intelligent Heritage Tourism Guide · Crowd Intelligence · Instant ASI Passes
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
            {/* Mobile Planning Library Drawer Toggle (Left Slide-out) */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-[#E8DFD0]/80 hover:text-[#E8DFD0] bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
              title="Open Planning Library"
            >
              <PanelLeft className="w-3.5 h-3.5 text-[#C69A45]" />
              <span>Library</span>
            </button>

            {/* Desktop Planning Library Collapse/Expand Toggle */}
            <button
              onClick={() => setIsSidebarCollapsed((prev) => !prev)}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-[#E8DFD0]/80 hover:text-[#E8DFD0] bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
              title={isSidebarCollapsed ? "Show Planning Library" : "Hide Planning Library"}
            >
              {isSidebarCollapsed ? (
                <>
                  <PanelLeft className="w-3.5 h-3.5 text-[#C69A45]" />
                  <span>Show Library</span>
                </>
              ) : (
                <>
                  <PanelLeftClose className="w-3.5 h-3.5 text-stone-400" />
                  <span>Hide Library</span>
                </>
              )}
            </button>

            {/* Language Switcher */}
            <button
              onClick={() => setCurrentLang((prev) => (prev === "en" ? "hi" : "en"))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-[#E8DFD0] transition-colors"
              title="Toggle Language"
            >
              <Languages className="w-3.5 h-3.5 text-[#C69A45]" />
              <span>{currentLang === "en" ? "EN" : "हिन्दी"}</span>
            </button>

            <button
              onClick={handleStartNewChat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-[#E8DFD0]/80 hover:text-[#E8DFD0] bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
              title="Start a fresh conversation"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>New Chat</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
                <UserCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{user.name || user.email}</span>
              </div>
            ) : (
              <button
                onClick={handleQuickDemoLogin}
                disabled={demoLoginLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#D85A25] hover:bg-[#D85A25]/90 text-white shadow-md transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{demoLoginLoading ? "Signing in..." : "Demo Tourist"}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2-Column Responsive Layout: Left Internal Sidebar + Main AI Concierge Chat */}
      <div className="flex flex-col lg:flex-row gap-4 items-start relative">
        {/* Desktop Left Internal Sidebar */}
        {!isSidebarCollapsed && (
          <aside className="hidden lg:block w-72 xl:w-80 shrink-0 bg-[#171411] border border-stone-800/80 rounded-3xl p-4 shadow-xl sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
            <PlannerLeftSidebar
              user={user}
              conversations={conversationsList}
              savedPlans={savedPlansList}
              activeConversationId={activeConversationId}
              loading={loadingLibraryData}
              searchFilter={searchFilter}
              setSearchFilter={setSearchFilter}
              onSearch={fetchLibraryData}
              onStartNewChat={handleStartNewChat}
              onLoadConversation={handleLoadConversation}
              onRenameConversation={handleRenameConversation}
              onDeleteConversation={handleDeleteConversation}
              onResumePlan={handleResumeSavedPlan}
              onRenamePlan={handleRenamePlan}
              onDeletePlan={handleDeletePlan}
              onQuickDemoLogin={handleQuickDemoLogin}
              demoLoginLoading={demoLoginLoading}
            />
          </aside>
        )}

        {/* Mobile / Tablet Left Slide-Out Drawer Overlay */}
        {isMobileSidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex justify-start bg-black/75 backdrop-blur-xs animate-in fade-in">
            <aside className="w-80 max-w-[85vw] h-full bg-[#171411] border-r border-stone-800 p-4 shadow-2xl overflow-y-auto flex flex-col">
              <PlannerLeftSidebar
                user={user}
                conversations={conversationsList}
                savedPlans={savedPlansList}
                activeConversationId={activeConversationId}
                loading={loadingLibraryData}
                searchFilter={searchFilter}
                setSearchFilter={setSearchFilter}
                onSearch={fetchLibraryData}
                onStartNewChat={handleStartNewChat}
                onLoadConversation={handleLoadConversation}
                onRenameConversation={handleRenameConversation}
                onDeleteConversation={handleDeleteConversation}
                onResumePlan={handleResumeSavedPlan}
                onRenamePlan={handleRenamePlan}
                onDeletePlan={handleDeletePlan}
                onQuickDemoLogin={handleQuickDemoLogin}
                demoLoginLoading={demoLoginLoading}
                onCloseMobile={() => setIsMobileSidebarOpen(false)}
                isMobile={true}
              />
            </aside>
          </div>
        )}

        {/* Main AI Concierge Chat Container */}
        <div className="flex-1 min-w-0 w-full space-y-4">
          {/* Main Conversational Feed (Chronological Order) */}
          <div className="bg-[#171411]/90 border border-stone-800 rounded-3xl p-4 sm:p-6 shadow-xl space-y-6 min-h-[460px]">
        <div className="space-y-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"} space-y-2`}
            >
              {/* Sender Header */}
              <div className="flex items-center gap-2 px-1 text-[11px] text-stone-400">
                {msg.sender === "concierge" ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-[#C69A45]" />
                    <span className="font-semibold text-[#C69A45]">HeritageSmart Concierge</span>
                  </>
                ) : (
                  <>
                    <span className="font-semibold text-stone-300">You</span>
                    <span className="w-2 h-2 rounded-full bg-[#D85A25]" />
                  </>
                )}
                <span>·</span>
                <span>{msg.timestamp}</span>
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-2xl rounded-2xl p-4 text-sm leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-[#D85A25] text-white shadow-md rounded-tr-none"
                    : "bg-stone-900/90 text-[#E8DFD0] border border-stone-800 shadow-md rounded-tl-none"
                }`}
              >
                <div className="whitespace-pre-wrap">{renderFormattedMarkdown(msg.text)}</div>

                {/* Embedded Contextual Widgets Attached Directly Below the AI Turn */}
                {msg.widgets && (
                  <div className="mt-4 space-y-4">
                    {/* ISSUE 1 WIDGET: Contextual Auto-Opening Inline Date Picker */}
                    {msg.widgets.datePicker && (
                      <div className="bg-stone-950 p-4 sm:p-5 rounded-2xl border border-[#C69A45]/40 space-y-4 shadow-xl">
                        <div className="flex items-center justify-between pb-2 border-b border-stone-800">
                          <div className="flex items-center gap-2">
                            <CalendarDays className="w-4 h-4 text-[#C69A45]" />
                            <span className="font-serif font-bold text-sm text-[#E8DFD0]">
                              Select Visiting Date
                            </span>
                          </div>
                          <span className="text-[11px] text-stone-400 font-mono">
                            {monthNames[currentCalMonth]} {currentCalYear}
                          </span>
                        </div>

                        {/* Quick Preset Shortcuts */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          <button
                            onClick={() => handleInlineDateSelect(tomorrowStr)}
                            className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-[#D85A25]/30 hover:border-[#D85A25] border border-stone-800 text-[11px] font-semibold text-[#E8DFD0] transition-colors"
                          >
                            Tomorrow
                          </button>
                          <button
                            onClick={() => handleInlineDateSelect(saturdayStr)}
                            className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-[#D85A25]/30 hover:border-[#D85A25] border border-stone-800 text-[11px] font-semibold text-[#E8DFD0] transition-colors"
                          >
                            Saturday
                          </button>
                          <button
                            onClick={() => handleInlineDateSelect(sundayStr)}
                            className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-[#D85A25]/30 hover:border-[#D85A25] border border-stone-800 text-[11px] font-semibold text-[#E8DFD0] transition-colors"
                          >
                            Sunday
                          </button>
                          <button
                            onClick={() => handleInlineDateSelect(nextWeekStr)}
                            className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-[#D85A25]/30 hover:border-[#D85A25] border border-stone-800 text-[11px] font-semibold text-[#E8DFD0] transition-colors"
                          >
                            Next Week
                          </button>
                        </div>

                        {/* Month / Year Navigator */}
                        <div className="flex items-center justify-between px-1 py-1 bg-stone-900/60 rounded-xl border border-stone-800/80">
                          <button
                            onClick={handlePrevCalMonth}
                            className="p-1 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800"
                            title="Previous Month"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>

                          <div className="flex items-center gap-2">
                            <select
                              value={currentCalMonth}
                              onChange={(e) =>
                                setCalendarMonth(new Date(currentCalYear, parseInt(e.target.value, 10), 1))
                              }
                              className="bg-stone-950 border border-stone-800 rounded-lg px-2 py-1 text-xs text-[#E8DFD0] focus:outline-none"
                            >
                              {monthNames.map((m, idx) => (
                                <option key={idx} value={idx}>
                                  {m}
                                </option>
                              ))}
                            </select>

                            <select
                              value={currentCalYear}
                              onChange={(e) =>
                                setCalendarMonth(new Date(parseInt(e.target.value, 10), currentCalMonth, 1))
                              }
                              className="bg-stone-950 border border-stone-800 rounded-lg px-2 py-1 text-xs text-[#E8DFD0] focus:outline-none"
                            >
                              {[2026, 2027, 2028, 2029].map((y) => (
                                <option key={y} value={y}>
                                  {y}
                                </option>
                              ))}
                            </select>
                          </div>

                          <button
                            onClick={handleNextCalMonth}
                            className="p-1 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800"
                            title="Next Month"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Interactive Calendar Grid */}
                        <div className="grid grid-cols-7 gap-1 text-center text-xs">
                          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((dayName) => (
                            <span key={dayName} className="font-bold text-stone-500 py-1 text-[11px]">
                              {dayName}
                            </span>
                          ))}

                          {/* Empty offset days */}
                          {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                            <div key={`empty-${i}`} className="p-2" />
                          ))}

                          {/* Days in Month */}
                          {Array.from({ length: daysInCalMonth }).map((_, i) => {
                            const dayNum = i + 1;
                            const dStr = `${currentCalYear}-${String(currentCalMonth + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
                            const isPast = dStr < todayStr;
                            const isToday = dStr === todayStr;

                            return (
                              <button
                                key={dStr}
                                disabled={isPast || isProcessing}
                                onClick={() => handleInlineDateSelect(dStr)}
                                className={`p-2 rounded-lg text-xs font-semibold transition-all ${
                                  isPast
                                    ? "opacity-25 text-stone-600 cursor-not-allowed"
                                    : isToday
                                    ? "bg-[#C69A45]/20 text-[#C69A45] border border-[#C69A45]/50 hover:bg-[#C69A45]/30"
                                    : "bg-stone-900 text-[#E8DFD0] hover:bg-[#D85A25] hover:text-white"
                                }`}
                              >
                                {dayNum}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* WIDGET: Location Permission Request */}
                    {msg.widgets.locationRequest && (
                      <div className="bg-stone-950 p-4 rounded-xl border border-stone-800 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#C69A45]">
                          <MapPin className="w-4 h-4" /> Discovery by Location
                        </div>
                        <p className="text-xs text-stone-400">
                          Allow location access to find heritage sites closest to your current coordinates:
                        </p>
                        <button
                          onClick={handleRequestLiveLocation}
                          disabled={geoLocating}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#D85A25] hover:bg-[#D85A25]/90 text-white shadow transition-all"
                        >
                          <LocateFixed className="w-4 h-4" />
                          <span>{geoLocating ? "Detecting coordinates..." : "Use My Live Location"}</span>
                        </button>
                      </div>
                    )}

                    {/* WIDGET: Closure Notice Banner */}
                    {msg.widgets.closureNotice && (
                      <div className="bg-amber-950/40 border border-amber-600/50 rounded-xl p-4 text-xs space-y-2">
                        <div className="flex items-center gap-2 font-semibold text-amber-400">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>Scheduled Monument Closure</span>
                        </div>
                        <p className="text-amber-200/90">{msg.widgets.closureNotice.reason}</p>
                        <button
                          onClick={() =>
                            sendTurn({
                              action: "SELECT_DATE",
                              actionPayload: { date: msg.widgets.closureNotice.suggestedDate },
                            })
                          }
                          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 text-stone-950 font-bold hover:bg-amber-500 transition-colors"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Reschedule to {msg.widgets.closureNotice.suggestedDate}</span>
                        </button>
                      </div>
                    )}

                    {/* WIDGET: Destination Recommendation Cards */}
                    {msg.widgets.destinationCards && msg.widgets.destinationCards.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {msg.widgets.destinationCards.map((site) => {
                          const cardPhoto = getDestinationPhoto(site);
                          return (
                            <div
                              key={site.id}
                              className="bg-stone-950/90 border border-stone-800 hover:border-[#C69A45]/60 rounded-xl overflow-hidden shadow transition-all flex flex-col justify-between group"
                            >
                              <div className="relative h-28 w-full bg-stone-900 overflow-hidden">
                                <img
                                  src={cardPhoto.imagePath}
                                  alt={cardPhoto.alt}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  onError={(e) => {
                                    e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                                  }}
                                />
                                <div className="absolute top-2 left-2 flex gap-1">
                                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-black/70 text-[#C69A45] backdrop-blur-sm">
                                    {site.category}
                                  </span>
                                  {site.accessibilityBadge && (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 backdrop-blur-sm">
                                      ♿ {site.accessibilityBadge}
                                    </span>
                                  )}
                                  {site.distanceText && (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#D85A25]/90 text-white backdrop-blur-sm">
                                      {site.distanceText}
                                    </span>
                                  )}
                                </div>
                              </div>

                            <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                              <div>
                                <h3 className="font-serif font-bold text-sm text-[#E8DFD0] leading-snug line-clamp-1">
                                  {site.name}
                                </h3>
                                <div className="flex items-center gap-1 text-[11px] text-stone-400 mt-0.5">
                                  <MapPin className="w-3 h-3 text-[#D85A25]" />
                                  <span>{site.city}, {site.state}</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 pt-2 border-t border-stone-800/80">
                                <button
                                  onClick={() =>
                                    sendTurn({
                                      action: "SELECT_DESTINATION",
                                      actionPayload: { siteId: site.id },
                                    })
                                  }
                                  className="flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold bg-[#D85A25] hover:bg-[#D85A25]/90 text-white text-center transition-colors"
                                >
                                  Select Destination
                                </button>
                                <Link
                                  href={`/sites/${site.slug}`}
                                  target="_blank"
                                  className="p-1.5 rounded-lg text-stone-400 hover:text-white bg-stone-900 border border-stone-800"
                                  title="View monument dossier"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </Link>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      </div>
                    )}

                    {/* WIDGET: Smart Date Comparison Cards */}
                    {msg.widgets.dateComparison && (
                      <div className="bg-stone-950 p-4 rounded-2xl border border-[#C69A45]/40 space-y-3">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#C69A45]">
                          <span className="inline-flex items-center gap-1.5">
                            <BarChart3 className="w-4 h-4" /> Date Crowd Comparison
                          </span>
                          <span className="text-stone-400 font-mono text-[11px]">
                            {msg.widgets.dateComparison.siteName}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                          {msg.widgets.dateComparison.evaluations.map((evalItem, eIdx) => (
                            <div
                              key={eIdx}
                              className={`p-3 rounded-xl border flex flex-col justify-between space-y-2 transition-all ${
                                evalItem.isRecommended
                                  ? "bg-emerald-950/30 border-emerald-500 shadow-md"
                                  : evalItem.isOpen
                                  ? "bg-stone-900/80 border-stone-800"
                                  : "bg-rose-950/20 border-rose-900/40 opacity-70"
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] uppercase font-bold tracking-wider text-stone-400">
                                    {evalItem.weekday}
                                  </span>
                                  {evalItem.isRecommended && (
                                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500 text-stone-950">
                                      BEST DATE
                                    </span>
                                  )}
                                </div>
                                <h4 className="font-bold text-xs text-[#E8DFD0] mt-0.5">
                                  {evalItem.formattedDate}
                                </h4>

                                <div className="mt-2 space-y-1 text-[11px]">
                                  {evalItem.isOpen ? (
                                    <>
                                      <div className="flex justify-between text-stone-400">
                                        <span>Expected Crowd:</span>
                                        <span className="font-mono font-bold text-[#E8DFD0]">
                                          ~{evalItem.expectedOccupancyPercent}%
                                        </span>
                                      </div>
                                      <div className="w-full bg-stone-800 rounded-full h-1.5 overflow-hidden">
                                        <div
                                          className="h-full rounded-full"
                                          style={{
                                            width: `${evalItem.expectedOccupancyPercent}%`,
                                            backgroundColor: evalItem.badgeColor,
                                          }}
                                        />
                                      </div>
                                      <div className="text-[10px] text-[#C69A45] pt-1">
                                        {evalItem.bestWindow}
                                      </div>
                                    </>
                                  ) : (
                                    <div className="text-rose-400 text-[10px]">
                                      🚫 {evalItem.closureReason || "Closed for ASI Maintenance"}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {evalItem.isOpen && (
                                <button
                                  onClick={() =>
                                    sendTurn({
                                      action: "SELECT_DATE",
                                      actionPayload: { date: evalItem.date },
                                    })
                                  }
                                  className={`w-full py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                    evalItem.isRecommended
                                      ? "bg-emerald-600 hover:bg-emerald-500 text-stone-950 font-bold"
                                      : "bg-stone-800 hover:bg-stone-700 text-[#E8DFD0]"
                                  }`}
                                >
                                  Select {evalItem.weekday}
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* WIDGET: Crowd-Aware Slot Selector */}
                    {msg.widgets.slotSelector && (
                      <div className="bg-stone-950 p-4 rounded-xl border border-stone-800 space-y-3">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#C69A45]">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-4 h-4" /> Hourly Turnstile Entry Slots
                          </span>
                          <span className="text-[11px] text-stone-400">
                            {msg.widgets.slotSelector.date}
                          </span>
                        </div>

                        {/* Best Window Highlight */}
                        {msg.widgets.slotSelector.bestWindow && (
                          <div className="bg-emerald-950/40 border border-emerald-600/40 rounded-lg p-3 text-xs space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-emerald-400 flex items-center gap-1">
                                ⭐ Recommended Time Window
                              </span>
                              <span className="px-2 py-0.5 rounded bg-emerald-900/60 text-emerald-300 font-mono text-[10px]">
                                Crowd: {msg.widgets.slotSelector.bestWindow.predictedCrowd}
                              </span>
                            </div>
                            <p className="text-emerald-200/90 text-[11px]">
                              {msg.widgets.slotSelector.bestWindow.reason}
                            </p>
                          </div>
                        )}

                        {/* Slot Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                          {msg.widgets.slotSelector.slots.map((s) => (
                            <button
                              key={s.id}
                              onClick={() =>
                                sendTurn({
                                  action: "SELECT_SLOT",
                                  actionPayload: { slotId: s.id },
                                })
                              }
                              className={`p-2.5 rounded-lg border text-left transition-all ${
                                s.isRecommended
                                  ? "bg-[#D85A25]/15 border-[#D85A25] hover:bg-[#D85A25]/25"
                                  : "bg-stone-900/80 border-stone-800 hover:border-[#C69A45]/50"
                              }`}
                            >
                              <div className="font-semibold text-xs text-[#E8DFD0]">
                                {s.startTime}
                              </div>
                              <div className="text-[10px] text-stone-400 mt-0.5">
                                to {s.endTime}
                              </div>
                              <div className="mt-1.5 flex items-center justify-between text-[10px]">
                                <span className="text-stone-400">{s.seatsLeft} seats</span>
                                <span
                                  className={`px-1.5 py-0.2 rounded font-mono font-bold ${
                                    s.predictedOccupancyPercent < 45
                                      ? "text-emerald-400 bg-emerald-950"
                                      : s.predictedOccupancyPercent < 75
                                      ? "text-amber-400 bg-amber-950"
                                      : "text-rose-400 bg-rose-950"
                                  }`}
                                >
                                  {s.predictedOccupancyPercent}%
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* ISSUE 2 WIDGET: Restored Multi-Category Visitor Tariffs */}
                    {msg.widgets.visitorControls && (
                      <div className="bg-stone-950 p-4 sm:p-5 rounded-2xl border border-stone-800 space-y-4">
                        <div className="flex items-center justify-between text-xs font-semibold pb-2 border-b border-stone-800">
                          <span className="inline-flex items-center gap-1.5 text-[#C69A45]">
                            <Users className="w-4 h-4" /> Official ASI Visitor Tariffs
                          </span>
                          <span className="text-xs font-bold text-emerald-400 font-mono">
                            Combined Total: ₹{msg.widgets.visitorControls.totalAmount}
                          </span>
                        </div>

                        {/* Multi-Category Quantity List */}
                        <div className="space-y-2.5">
                          {msg.widgets.visitorControls.ticketTypes.map((tt) => (
                            <div
                              key={tt.ticketTypeId}
                              className="p-3 rounded-xl bg-stone-900/80 border border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-all hover:border-stone-700"
                            >
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-xs text-[#E8DFD0]">{tt.name}</span>
                                  {tt.price === 0 ? (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-800/60 text-[10px] text-emerald-400 font-bold">
                                      Free Entry
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.2 rounded-full bg-stone-800 text-[10px] text-[#C69A45] font-mono">
                                      ₹{tt.price} / ticket
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] text-stone-400 block">
                                  {tt.eligibility || "Standard admission tariff"}
                                </span>
                              </div>

                              <div className="flex items-center justify-between sm:justify-end gap-3 self-end sm:self-center">
                                <div className="text-right sm:pr-2">
                                  <span className="text-[10px] text-stone-400 block">Subtotal</span>
                                  <span className="font-mono font-bold text-xs text-[#C69A45]">
                                    {tt.price === 0 ? (
                                      <span className="text-emerald-400">₹0</span>
                                    ) : (
                                      `₹${(tt.quantity || 0) * (tt.price || 0)}`
                                    )}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2 bg-stone-950 px-2 py-1 rounded-xl border border-stone-800">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleUpdateQuantity(msg.id, tt.ticketTypeId, -1);
                                    }}
                                    disabled={(tt.quantity || 0) === 0}
                                    aria-label={`Decrease ${tt.name} quantity`}
                                    className="w-6 h-6 rounded-lg bg-stone-800 hover:bg-stone-700 disabled:opacity-30 disabled:cursor-not-allowed text-stone-200 font-bold flex items-center justify-center transition-colors"
                                  >
                                    -
                                  </button>
                                  <span className="w-6 text-center font-mono font-bold text-xs text-[#E8DFD0]">
                                    {tt.quantity || 0}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleUpdateQuantity(msg.id, tt.ticketTypeId, 1);
                                    }}
                                    disabled={(msg.widgets.visitorControls.totalVisitors || 0) >= (msg.widgets.visitorControls.maxTotal || 10)}
                                    aria-label={`Increase ${tt.name} quantity`}
                                    className="w-6 h-6 rounded-lg bg-stone-800 hover:bg-stone-700 disabled:opacity-30 disabled:cursor-not-allowed text-stone-200 font-bold flex items-center justify-center transition-colors"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Combined Total Summary & Action */}
                        <div className="pt-2 border-t border-stone-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
                          <div className="text-xs text-stone-400">
                            Total Visitors:{" "}
                            <span className="font-bold text-[#E8DFD0] font-mono">
                              {msg.widgets.visitorControls.totalVisitors || 0} of {msg.widgets.visitorControls.maxTotal || 10} tickets
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              const latestVisitors = (msg.widgets.visitorControls.ticketTypes || []).map((tt) => ({
                                ticketTypeId: tt.ticketTypeId,
                                name: tt.name,
                                category: tt.category,
                                price: tt.price,
                                quantity: tt.quantity || 0,
                                eligibility: tt.eligibility,
                              }));
                              sendTurn({
                                action: "REVIEW_SUMMARY",
                                actionPayload: { proceedToSummary: true, visitors: latestVisitors },
                                message: "Proceed to booking summary",
                              });
                            }}
                            disabled={(msg.widgets.visitorControls.totalVisitors || 0) === 0}
                            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#D85A25] hover:bg-[#D85A25]/90 disabled:opacity-40 text-white font-semibold text-xs shadow transition-colors"
                          >
                            Review Booking Summary →
                          </button>
                        </div>
                      </div>
                    )}

                    {/* WIDGET: Booking Summary Card */}
                    {msg.widgets.bookingSummary && (() => {
                      const summaryPhoto = getDestinationPhoto(msg.widgets.bookingSummary.site);
                      return (
                        <div className="bg-stone-950 p-5 rounded-2xl border border-[#C69A45]/40 space-y-4 shadow-xl overflow-hidden">
                          {/* Top Destination Photo Banner */}
                          <div className="relative h-28 sm:h-32 w-full rounded-xl overflow-hidden -mt-1 border border-stone-800 group">
                            <img
                              src={summaryPhoto.imagePath}
                              alt={summaryPhoto.alt}
                              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                              onError={(e) => {
                                e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                              }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/30 to-transparent" />
                            <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-xs">
                              <span className="font-serif font-bold text-white drop-shadow flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-[#C69A45]" />
                                {msg.widgets.bookingSummary.site.name}
                              </span>
                              <span className="text-[10px] font-mono text-amber-300 bg-black/60 px-2 py-0.5 rounded backdrop-blur-sm">
                                {msg.widgets.bookingSummary.site.city}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-[#D85A25] tracking-wider block">
                                Admission Reservation Summary
                              </span>
                              <h4 className="font-serif font-bold text-base text-[#E8DFD0]">
                                {msg.widgets.bookingSummary.site.name}
                              </h4>
                            </div>
                            <span className="text-xs text-stone-400 font-mono">
                              {msg.widgets.bookingSummary.site.city}
                            </span>
                          </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="p-2.5 rounded-lg bg-stone-900 border border-stone-800">
                            <span className="text-[10px] text-stone-400 block">Date</span>
                            <span className="font-semibold text-[#E8DFD0]">
                              {msg.widgets.bookingSummary.formattedDate}
                            </span>
                          </div>
                          <div className="p-2.5 rounded-lg bg-stone-900 border border-stone-800">
                            <span className="text-[10px] text-stone-400 block">Entry Slot</span>
                            <span className="font-semibold text-[#C69A45]">
                              {msg.widgets.bookingSummary.slot.startTime} – {msg.widgets.bookingSummary.slot.endTime}
                            </span>
                          </div>
                        </div>

                        {/* Multi-Category Selected Breakdown */}
                        <div className="p-3 rounded-lg bg-stone-900/60 border border-stone-800/80 space-y-2 text-xs">
                          <div className="flex justify-between items-center">
                            <span className="text-[11px] text-stone-400 font-semibold block">
                              Visitor Category Breakdown ({msg.widgets.bookingSummary.totalVisitors || msg.widgets.bookingSummary.visitors.reduce((s, v) => s + v.quantity, 0)} Total):
                            </span>
                            <button
                              type="button"
                              onClick={() => sendTurn({ action: "CHANGE_VISITORS", message: "Change visitor quantities" })}
                              className="text-[11px] text-[#C69A45] hover:underline"
                            >
                              Edit Categories
                            </button>
                          </div>
                          {msg.widgets.bookingSummary.visitors.map((v, i) => (
                            <div key={i} className="flex justify-between items-center text-stone-300 py-1 border-b border-stone-800/50 last:border-0">
                              <div>
                                <span className="font-semibold text-[#E8DFD0]">
                                  {v.quantity}x {v.name}
                                </span>
                                {v.eligibility && (
                                  <span className="text-[10px] text-stone-500 block">
                                    {v.eligibility}
                                  </span>
                                )}
                              </div>
                              <div className="text-right">
                                <span className="font-mono text-[#C69A45] font-bold">
                                  {v.price === 0 ? (
                                    <span className="text-emerald-400">Free</span>
                                  ) : (
                                    `₹${v.quantity * v.price}`
                                  )}
                                </span>
                                <span className="text-[10px] text-stone-500 block">
                                  {v.price === 0 ? "(Free Entry)" : `(₹${v.price} ea)`}
                                </span>
                              </div>
                            </div>
                          ))}
                          <div className="pt-2 border-t border-stone-800 flex justify-between font-bold text-sm text-[#E8DFD0]">
                            <span>Combined Verified Tariff:</span>
                            <span className="text-[#C69A45] font-mono">
                              ₹{msg.widgets.bookingSummary.totalAmount}
                            </span>
                          </div>
                        </div>

                        {/* Confirmation & Save Buttons */}
                        <div className="space-y-2 pt-1">
                          <button
                            onClick={() => handleConfirmReservation(msg.widgets.bookingSummary)}
                            disabled={bookingInProgress}
                            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#D85A25] to-[#C69A45] hover:opacity-95 text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all"
                          >
                            {bookingInProgress ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Reserving Admission Pass...</span>
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="w-4 h-4" />
                                <span>Confirm & Reserve Tickets (₹{msg.widgets.bookingSummary.totalAmount})</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={handleSaveCurrentPlan}
                            disabled={savingPlan}
                            className="w-full py-2 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <BookmarkCheck className="w-3.5 h-3.5 text-[#C69A45]" />
                            <span>{savingPlan ? "Saving..." : planSaveSuccess ? "Plan Saved!" : "Save Plan for Later"}</span>
                          </button>
                        </div>
                      </div>
                    ); })()}

                    {/* ISSUE 3 WIDGET: Chronological QR Booking Confirmation Pass at Chat Bottom */}
                    {msg.widgets.confirmedBooking && (
                      <div className="bg-[#171411] border-2 border-emerald-500/60 rounded-3xl p-5 sm:p-7 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200 mt-2">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-emerald-500/20 text-emerald-400 rounded-xl flex items-center justify-center shrink-0 border border-emerald-500/40">
                              <CheckCircle2 className="w-6 h-6" />
                            </div>
                            <div>
                              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block">
                                Official ASI Admission Pass Issued
                              </span>
                              <h3 className="text-xl font-serif font-bold text-[#E8DFD0]">
                                {msg.widgets.confirmedBooking.site?.name}
                              </h3>
                            </div>
                          </div>

                          <div className="text-left sm:text-right">
                            <span className="text-[10px] uppercase tracking-wider text-stone-400 block font-mono">
                              Booking Reference
                            </span>
                            <span className="font-mono font-bold text-base text-[#C69A45]">
                              {msg.widgets.confirmedBooking.bookingCode}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
                          {/* Scannable Signed QR Code */}
                          <div className="bg-white p-4 rounded-2xl flex flex-col items-center justify-center shadow-lg border border-stone-200">
                            <QRCodeSVG
                              value={msg.widgets.confirmedBooking.qrToken || msg.widgets.confirmedBooking.bookingCode}
                              size={160}
                              level="H"
                              includeMargin={true}
                            />
                            <span className="text-[10px] font-mono text-stone-600 mt-2 font-semibold">
                              SCAN AT ENTRY TURNSTILE
                            </span>
                          </div>

                          {/* Visit Details & Multi-Category Breakdown */}
                          <div className="md:col-span-2 space-y-3">
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div className="bg-stone-900/80 p-3 rounded-xl border border-stone-800">
                                <span className="text-[10px] text-stone-400 block mb-0.5">Visiting Date</span>
                                <span className="font-semibold text-[#E8DFD0]">
                                  {msg.widgets.confirmedBooking.formattedDate || msg.widgets.confirmedBooking.date}
                                </span>
                              </div>
                              <div className="bg-stone-900/80 p-3 rounded-xl border border-stone-800">
                                <span className="text-[10px] text-stone-400 block mb-0.5">Entry Window</span>
                                <span className="font-semibold text-[#C69A45]">
                                  {msg.widgets.confirmedBooking.entryWindow}
                                </span>
                              </div>
                              <div className="bg-stone-900/80 p-3 rounded-xl border border-stone-800">
                                <span className="text-[10px] text-stone-400 block mb-0.5">Total Tariff Paid</span>
                                <span className="font-semibold text-emerald-400 text-sm">
                                  ₹{msg.widgets.confirmedBooking.totalAmount}
                                </span>
                              </div>
                              <div className="bg-stone-900/80 p-3 rounded-xl border border-stone-800">
                                <span className="text-[10px] text-stone-400 block mb-0.5">Turnstile Status</span>
                                <span className="font-semibold text-emerald-400 inline-flex items-center gap-1">
                                  <ShieldCheck className="w-3.5 h-3.5" /> Valid & Verified
                                </span>
                              </div>
                            </div>

                            {/* Multi-Category Breakdown List */}
                            {msg.widgets.confirmedBooking.items && msg.widgets.confirmedBooking.items.length > 0 && (
                              <div className="bg-stone-900/60 p-3 rounded-xl border border-stone-800 text-xs space-y-1">
                                <span className="text-[10px] text-stone-400 font-semibold block">
                                  Admission Category Breakdown:
                                </span>
                                {msg.widgets.confirmedBooking.items.map((it, idx) => (
                                  <div key={idx} className="flex justify-between text-stone-300 text-[11px]">
                                    <span>
                                      {it.quantity}x {it.ticketType?.name || it.name}
                                    </span>
                                    <span className="font-mono text-stone-400">
                                      ₹{(it.quantity * (it.ticketType?.price ?? it.price ?? 0))}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <Link
                                href="/my-bookings"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#D85A25] hover:bg-[#D85A25]/90 text-white shadow transition-colors"
                              >
                                <Ticket className="w-3.5 h-3.5" /> View in My Bookings
                              </Link>

                              {msg.widgets.confirmedBooking.site?.latitude && msg.widgets.confirmedBooking.site?.longitude && (
                                <a
                                  href={`https://www.google.com/maps/dir/?api=1&destination=${msg.widgets.confirmedBooking.site.latitude},${msg.widgets.confirmedBooking.site.longitude}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-stone-800 hover:bg-stone-700 text-[#E8DFD0] border border-stone-700 transition-colors"
                                >
                                  <Navigation className="w-3.5 h-3.5 text-[#C69A45]" /> Get Directions
                                </a>
                              )}

                              {msg.widgets.confirmedBooking.site?.slug && (
                                <Link
                                  href={`/sites/${msg.widgets.confirmedBooking.site.slug}`}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-stone-800 hover:bg-stone-700 text-[#E8DFD0] border border-stone-700 transition-colors"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" /> Monument Dossier
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isProcessing && (
            <div className="flex items-center gap-2 text-stone-400 text-xs pl-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C69A45]" />
              <span>Concierge analyzing crowd models & itineraries...</span>
            </div>
          )}

          <div ref={chatBottomRef} />
        </div>
      </div>

      {/* Suggestion Categories Ribbon */}
      <div className="bg-[#171411] border border-stone-800/80 rounded-2xl p-3 space-y-2.5 shadow-md">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 border-b border-stone-800/60">
          {SUGGESTION_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategoryTab(cat.id)}
              className={`shrink-0 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                activeCategoryTab === cat.id
                  ? "bg-[#C69A45]/20 text-[#C69A45] border border-[#C69A45]/40"
                  : "text-stone-400 hover:text-stone-200 hover:bg-stone-900"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Actionable Chips for Active Category */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {SUGGESTION_CATEGORIES.find((c) => c.id === activeCategoryTab)?.items.map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleQuickReplyClick(item)}
              disabled={isProcessing}
              className="shrink-0 px-3 py-1.5 rounded-full text-xs font-medium bg-stone-900 hover:bg-[#D85A25]/20 hover:border-[#D85A25]/50 text-stone-300 hover:text-white border border-stone-800 transition-all"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Input Bar */}
      <form onSubmit={handleTextSubmit} className="relative">
        <div className="relative flex items-center">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={
              currentLang === "hi"
                ? "कुछ भी पूछें, जैसे 'Explore Jaipur' या 'Taj Mahal tomorrow for 2 adults'..."
                : "Ask anything, e.g. 'Explore Jaipur' or 'Taj Mahal tomorrow for 2 adults'..."
            }
            disabled={isProcessing}
            className="w-full bg-[#171411] border border-stone-800 focus:border-[#C69A45] rounded-2xl py-3.5 pl-4 pr-14 text-sm text-[#E8DFD0] placeholder-stone-500 focus:outline-none focus:ring-1 focus:ring-[#C69A45] shadow-inner transition-colors"
          />

          <button
            type="submit"
            disabled={!inputValue.trim() || isProcessing}
            className="absolute right-2 p-2 rounded-xl bg-[#D85A25] hover:bg-[#D85A25]/90 disabled:opacity-40 text-white shadow-md transition-colors"
            title="Send inquiry"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>

        </div>
      </div>
    </div>
  );
}

// Markdown Formatter Helper
function renderFormattedMarkdown(text) {
  if (!text) return null;

  const paragraphs = text.split("\n\n");

  return paragraphs.map((para, pIdx) => {
    const lines = para.split("\n");

    return (
      <p key={pIdx} className={pIdx > 0 ? "mt-2" : ""}>
        {lines.map((line, lIdx) => {
          const parts = line.split(/(\*\*.*?\*\*|\*.*?\*)/g);

          return (
            <span key={lIdx} className={lIdx > 0 ? "block mt-1" : ""}>
              {parts.map((part, partIdx) => {
                if (part.startsWith("**") && part.endsWith("**")) {
                  return (
                    <strong key={partIdx} className="font-bold text-[#C69A45]">
                      {part.slice(2, -2)}
                    </strong>
                  );
                }
                if (part.startsWith("*") && part.endsWith("*")) {
                  return (
                    <em key={partIdx} className="italic text-stone-300">
                      {part.slice(1, -1)}
                    </em>
                  );
                }
                return part;
              })}
            </span>
          );
        })}
      </p>
    );
  });
}
