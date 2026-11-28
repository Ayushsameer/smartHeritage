// frontend/src/components/PlannerLeftSidebar.jsx
// Dedicated internal left sidebar for HeritageSmart /planner AI Concierge.
// Houses Section 1: New Chat, Section 2: Chat History, and Section 3: Saved Plans.
// Fully scoped to the AI Ticket Booking experience without modifying global application navigation.

"use client";

import React, { useState } from "react";
import {
  Plus,
  MessageSquare,
  Clock,
  BookmarkCheck,
  Search,
  Trash2,
  Pencil,
  Compass,
  Loader2,
  X,
  MapPin,
  Calendar,
  Sparkles,
  Check,
  LogIn,
} from "lucide-react";

export function PlannerLeftSidebar({
  user,
  conversations = [],
  savedPlans = [],
  activeConversationId,
  loading = false,
  searchFilter = "",
  setSearchFilter,
  onSearch,
  onStartNewChat,
  onLoadConversation,
  onRenameConversation,
  onDeleteConversation,
  onResumePlan,
  onRenamePlan,
  onDeletePlan,
  onQuickDemoLogin,
  demoLoginLoading = false,
  onCloseMobile,
  isMobile = false,
}) {
  // Inline rename states
  const [editingConvId, setEditingConvId] = useState(null);
  const [editingConvTitle, setEditingConvTitle] = useState("");

  const [editingPlanId, setEditingPlanId] = useState(null);
  const [editingPlanTitle, setEditingPlanTitle] = useState("");

  const startRenameConv = (e, conv) => {
    e.stopPropagation();
    setEditingConvId(conv.id);
    setEditingConvTitle(conv.title);
  };

  const saveRenameConv = async (e, convId) => {
    e.stopPropagation();
    if (!editingConvTitle.trim()) {
      setEditingConvId(null);
      return;
    }
    await onRenameConversation(convId, editingConvTitle.trim());
    setEditingConvId(null);
  };

  const startRenamePlan = (e, plan) => {
    e.stopPropagation();
    setEditingPlanId(plan.id);
    setEditingPlanTitle(plan.title);
  };

  const saveRenamePlan = async (e, planId) => {
    e.stopPropagation();
    if (!editingPlanTitle.trim()) {
      setEditingPlanId(null);
      return;
    }
    await onRenamePlan(planId, editingPlanTitle.trim());
    setEditingPlanId(null);
  };

  return (
    <div className="flex flex-col h-full space-y-4 text-[#E8DFD0] select-none">
      {/* Mobile Drawer Header with Close Button */}
      {isMobile && (
        <div className="flex items-center justify-between pb-3 border-b border-stone-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C69A45]" />
            <h3 className="font-serif font-bold text-sm text-[#E8DFD0]">Planning Library</h3>
          </div>
          <button
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white bg-stone-900 transition-colors"
            aria-label="Close Planning Library"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* SECTION 1: PROMINENT NEW CHAT BUTTON */}
      <div>
        <button
          onClick={() => {
            onStartNewChat();
            if (isMobile && onCloseMobile) onCloseMobile();
          }}
          className="w-full py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-[#D85A25] to-[#C69A45] hover:opacity-95 text-white font-serif font-bold text-xs shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all transform active:scale-98"
          title="Start a fresh planning session"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Planning Chat</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-stone-800">
        {/* SECTION 2: CHAT HISTORY */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-stone-400 uppercase tracking-wider">
              <Clock className="w-3.5 h-3.5 text-[#C69A45]" />
              <span>Chat History</span>
            </div>
            <span className="text-[10px] bg-stone-900 border border-stone-800 text-stone-400 px-1.5 py-0.2 rounded-full font-mono">
              {user ? conversations.length : 0}
            </span>
          </div>

          {/* Search Input for Quick Finding */}
          {user && (
            <div className="relative">
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onSearch && onSearch()}
                placeholder="Search conversations..."
                className="w-full bg-stone-950/80 border border-stone-800/80 rounded-xl py-1.5 pl-8 pr-2.5 text-xs text-[#E8DFD0] placeholder-stone-500 focus:outline-none focus:border-[#C69A45] transition-colors"
              />
              <Search className="w-3.5 h-3.5 text-stone-500 absolute left-2.5 top-2" />
            </div>
          )}

          {!user ? (
            <div className="p-3 rounded-xl bg-stone-950/60 border border-stone-800/80 text-center space-y-2">
              <p className="text-[11px] text-stone-400">
                Sign in to save and access your past conversations.
              </p>
              <button
                onClick={onQuickDemoLogin}
                disabled={demoLoginLoading}
                className="w-full py-1.5 px-3 rounded-lg text-xs font-semibold bg-[#D85A25] hover:bg-[#D85A25]/90 text-white flex items-center justify-center gap-1.5 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{demoLoginLoading ? "Signing in..." : "Sign In as Tourist"}</span>
              </button>
            </div>
          ) : loading ? (
            <div className="py-6 flex flex-col items-center justify-center gap-1.5 text-stone-400 text-xs">
              <Loader2 className="w-4 h-4 animate-spin text-[#C69A45]" />
              <span>Loading conversations...</span>
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-3 rounded-xl bg-stone-950/40 border border-stone-900 text-center text-xs text-stone-500">
              No saved chat sessions. Your conversations will automatically appear here!
            </div>
          ) : (
            <div className="space-y-1.5 max-h-[36vh] overflow-y-auto pr-1">
              {conversations.map((conv) => {
                const isActive = activeConversationId === conv.id;
                const isEditing = editingConvId === conv.id;

                return (
                  <div
                    key={conv.id}
                    onClick={() => {
                      onLoadConversation(conv.id);
                      if (isMobile && onCloseMobile) onCloseMobile();
                    }}
                    className={`group p-2.5 rounded-xl border cursor-pointer transition-all ${
                      isActive
                        ? "bg-[#C69A45]/15 border-[#C69A45] shadow-xs"
                        : "bg-stone-950/60 hover:bg-stone-900/90 border-stone-800/80 hover:border-stone-700"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <div className="flex items-start gap-1.5 min-w-0 flex-1">
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mt-1.5 shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          {isEditing ? (
                            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="text"
                                value={editingConvTitle}
                                onChange={(e) => setEditingConvTitle(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && saveRenameConv(e, conv.id)}
                                className="w-full bg-stone-900 border border-[#C69A45] rounded px-1.5 py-0.5 text-xs text-[#E8DFD0] focus:outline-none"
                                autoFocus
                              />
                              <button
                                onClick={(e) => saveRenameConv(e, conv.id)}
                                className="p-1 rounded bg-[#C69A45] text-stone-950 hover:bg-[#C69A45]/90"
                              >
                                <Check className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <h4 className="text-xs font-semibold text-[#E8DFD0] truncate group-hover:text-amber-200 transition-colors">
                              {conv.title}
                            </h4>
                          )}
                          <p className="text-[10px] text-stone-400 line-clamp-1 mt-0.5">
                            {conv.lastMessage || "Heritage discussion"}
                          </p>
                          <div className="flex items-center justify-between gap-1 mt-1 pt-0.5">
                            <span className="text-[9px] text-stone-500 font-mono">
                              {new Date(conv.updatedAt).toLocaleDateString([], { month: "short", day: "numeric" })} · {conv.messageCount} msgs
                            </span>
                            {conv.bookingStatus === "COMPLETED" || conv.relatedBookingRef ? (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-full font-medium bg-emerald-950/70 text-emerald-300 border border-emerald-800/80 shrink-0">
                                ✓ Completed
                              </span>
                            ) : conv.bookingStatus === "CANCELLED" ? (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-full font-medium bg-rose-950/70 text-rose-300 border border-rose-800/80 shrink-0">
                                ✕ Cancelled
                              </span>
                            ) : (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-full font-medium bg-amber-950/70 text-amber-300 border border-amber-800/80 shrink-0">
                                ⏳ In Progress
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Inline Actions: Rename & Delete */}
                      {!isEditing && (
                        <div className="flex items-center gap-0.5 opacity-70 group-hover:opacity-100 transition-opacity shrink-0">
                          <button
                            onClick={(e) => startRenameConv(e, conv)}
                            className="p-1 rounded text-stone-400 hover:text-[#C69A45] hover:bg-white/5 transition"
                            title="Rename session"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => onDeleteConversation(e, conv.id)}
                            className="p-1 rounded text-stone-400 hover:text-rose-400 hover:bg-white/5 transition"
                            title="Delete conversation"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* SECTION 3: SAVED PLANS */}
        <div className="space-y-2 pt-2 border-t border-stone-800/80">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-stone-400 uppercase tracking-wider">
              <BookmarkCheck className="w-3.5 h-3.5 text-[#C69A45]" />
              <span>Saved Plans</span>
            </div>
            <span className="text-[10px] bg-stone-900 border border-stone-800 text-stone-400 px-1.5 py-0.2 rounded-full font-mono">
              {user ? savedPlans.length : 0}
            </span>
          </div>

          {!user ? (
            <div className="p-3 rounded-xl bg-stone-950/60 border border-stone-800/80 text-center space-y-1.5">
              <p className="text-[11px] text-stone-400">
                Sign in to save and resume your draft itineraries.
              </p>
            </div>
          ) : loading ? (
            <div className="py-6 flex flex-col items-center justify-center gap-1.5 text-stone-400 text-xs">
              <Loader2 className="w-4 h-4 animate-spin text-[#C69A45]" />
              <span>Loading saved plans...</span>
            </div>
          ) : savedPlans.length === 0 ? (
            <div className="p-3 rounded-xl bg-stone-950/40 border border-stone-900 text-center text-xs text-stone-500">
              No saved itineraries yet. Click &quot;Save Plan for Later&quot; during booking to store drafts!
            </div>
          ) : (
            <div className="space-y-2 max-h-[36vh] overflow-y-auto pr-1">
              {savedPlans.map((plan) => {
                const isEditing = editingPlanId === plan.id;

                return (
                  <div
                    key={plan.id}
                    className="p-2.5 rounded-xl bg-stone-950/70 border border-stone-800/90 space-y-2 hover:border-stone-700 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <div className="min-w-0 flex-1">
                        {isEditing ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              value={editingPlanTitle}
                              onChange={(e) => setEditingPlanTitle(e.target.value)}
                              onKeyDown={(e) => e.key === "Enter" && saveRenamePlan(e, plan.id)}
                              className="w-full bg-stone-900 border border-[#C69A45] rounded px-1.5 py-0.5 text-xs text-[#E8DFD0] focus:outline-none"
                              autoFocus
                            />
                            <button
                              onClick={(e) => saveRenamePlan(e, plan.id)}
                              className="p-1 rounded bg-[#C69A45] text-stone-950 hover:bg-[#C69A45]/90"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <h4 className="text-xs font-bold text-[#E8DFD0] truncate">
                            {plan.title}
                          </h4>
                        )}
                        <div className="flex items-center gap-1 text-[11px] text-[#C69A45] font-semibold mt-0.5">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">{plan.siteName}</span>
                        </div>
                      </div>

                      {/* Actions: Rename & Delete */}
                      {!isEditing && (
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            onClick={(e) => startRenamePlan(e, plan)}
                            className="p-1 rounded text-stone-400 hover:text-[#C69A45] hover:bg-white/5 transition"
                            title="Rename plan"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => onDeletePlan(e, plan.id)}
                            className="p-1 rounded text-stone-400 hover:text-rose-400 hover:bg-white/5 transition"
                            title="Delete saved plan"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Date & Slot Info */}
                    <div className="flex flex-wrap items-center gap-2 text-[10px] text-stone-400 bg-stone-900/50 px-2 py-1 rounded-lg">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#C69A45]" />
                        {plan.targetDate || "Flexible date"}
                      </span>
                      {plan.timeSlot && (
                        <span className="text-stone-500 font-mono">· {plan.timeSlot}</span>
                      )}
                    </div>

                    {/* Resume / Continue Planning Action */}
                    <button
                      onClick={() => {
                        onResumePlan(plan);
                        if (isMobile && onCloseMobile) onCloseMobile();
                      }}
                      className="w-full py-1.5 px-2.5 rounded-lg bg-[#D85A25] hover:bg-[#D85A25]/90 text-white font-semibold text-[11px] flex items-center justify-center gap-1.5 shadow transition-colors"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>Continue Planning →</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
