// components/HistoryTimeline.jsx
// Vertical timeline rendering historical milestones for a heritage destination
// Displays authentic destination history narrative and verified chronological phases.

import React from "react";
import { Landmark, Calendar } from "lucide-react";

export function HistoryTimeline({ events = [], historyText = "" }) {
  return (
    <div className="space-y-8">
      {/* Historical Narrative Overview */}
      {historyText && (
        <div className="prose dark:prose-invert max-w-none bg-white dark:bg-[#211A16] p-6 sm:p-8 rounded-2xl border border-[#EADBBF] dark:border-[#382C25] shadow-xs">
          <h4 className="text-base sm:text-lg font-serif font-bold text-[#211A16] dark:text-[#F4E8CE] mb-3 flex items-center gap-2">
            <Landmark className="w-5 h-5 text-[#E85A16]" />
            Architectural & Cultural Legacy
          </h4>
          <p className="text-sm leading-relaxed text-[#5C4A3E] dark:text-[#C5B7A1]">
            {historyText}
          </p>
        </div>
      )}

      {/* Vertical Timeline */}
      <div>
        <h4 className="text-sm font-semibold uppercase tracking-wider text-[#806A53] dark:text-[#A89885] mb-6 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#E85A16]" /> Chronological
          Milestones
        </h4>

        {events.length === 0 ? (
          <p className="text-sm text-[#806A53] dark:text-[#A89885]">No timeline events recorded.</p>
        ) : (
          <div className="relative border-l-2 border-[#EADBBF] dark:border-[#382C25] ml-4 md:ml-6 space-y-8 pb-4">
            {events.map((evt, idx) => (
              <div key={evt.id || idx} className="relative pl-6 md:pl-8 group">
                {/* Timeline node icon */}
                <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-white dark:bg-[#211A16] border-2 border-[#E85A16] group-hover:scale-125 group-hover:bg-[#E85A16] transition-all duration-200" />

                <div className="bg-white dark:bg-[#211A16] p-5 rounded-2xl border border-[#EADBBF] dark:border-[#382C25] shadow-xs group-hover:border-[#E85A16] transition">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FAF3E6] dark:bg-[#2C231E] text-[#E85A16] dark:text-[#F2B632] border border-[#EADBBF] dark:border-[#382C25] font-mono">
                      {evt.year}
                    </span>
                    <span className="text-[11px] text-[#806A53] dark:text-[#A89885]">
                      Phase {idx + 1}
                    </span>
                  </div>

                  <h5 className="text-base font-bold text-[#211A16] dark:text-[#F4E8CE] font-serif">
                    {evt.title}
                  </h5>

                  <p className="mt-1.5 text-sm text-[#5C4A3E] dark:text-[#C5B7A1] leading-relaxed">
                    {evt.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
