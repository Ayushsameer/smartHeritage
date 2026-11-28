// components/ui/Tabs.jsx
// Accessible tabs navigation and panel controller aligned with official HeritageSmart brand guidelines.

"use client";

import React, { createContext, useContext } from "react";

const TabsContext = createContext({
  activeTab: "",
  setActiveTab: () => {},
});

export function Tabs({ defaultValue, value, onValueChange, children, className = "" }) {
  const [internalTab, setInternalTab] = React.useState(defaultValue);
  const activeTab = value !== undefined ? value : internalTab;
  const setActiveTab = onValueChange || setInternalTab;

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab }}>
      <div className={`w-full ${className}`}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ children, className = "" }) {
  return (
    <div
      className={`flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1.5 bg-[#1A1412] dark:bg-[#1A1412] rounded-2xl border border-[#382C25] dark:border-[#382C25] ${className}`}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({ value, children, icon: Icon, className = "" }) {
  const { activeTab, setActiveTab } = useContext(TabsContext);
  const isActive = activeTab === value;

  return (
    <button
      type="button"
      onClick={() => setActiveTab(value)}
      className={`flex items-center gap-2 px-3.5 py-2 text-xs md:text-sm rounded-xl whitespace-nowrap transition-all duration-150 ${
        isActive
          ? "bg-[#2C231E] dark:bg-[#2C231E] text-[#F2B632] dark:text-[#F2B632] shadow-sm font-bold border-2 border-[#E85A16] dark:border-[#F2B632]"
          : "text-[#C5B7A1] dark:text-[#C5B7A1] hover:text-white dark:hover:text-[#F4E8CE] hover:bg-[#241D19] dark:hover:bg-[#2C231E]/60 font-medium"
      } ${className}`}
    >
      {Icon && <Icon className="w-4 h-4 shrink-0 text-[#E85A16]" />}
      <span>{children}</span>
    </button>
  );
}

export function TabsContent({ value, children, className = "" }) {
  const { activeTab } = useContext(TabsContext);
  if (activeTab !== value) return null;

  return <div className={`mt-4 animate-in fade-in-50 duration-200 ${className}`}>{children}</div>;
}
