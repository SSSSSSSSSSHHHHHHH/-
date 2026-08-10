import React from "react";
import { NavigationTab, QCSpecs } from "../types";

interface SidebarProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  specs: QCSpecs;
  onGenerateAIReport: () => void;
  onOpenSystemStatus: () => void;
  onResetData: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  specs,
  onGenerateAIReport,
  onOpenSystemStatus,
  onResetData,
}) => {
  return (
    <nav className="hidden md:flex bg-[#F8FAFC] dark:bg-[#1a1c1e] fixed left-0 top-0 h-screen w-[280px] border-r border-[#E2E8F0] dark:border-slate-800 flex-col py-6 px-4 gap-4 z-50">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden shrink-0 border border-[#E2E8F0] flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-300">
          <span className="material-symbols-outlined text-[#022448] text-2xl">
            precision_manufacturing
          </span>
        </div>
        <div>
          <h1 className="font-semibold text-[17px] text-[#022448] leading-tight dark:text-slate-100">
            {specs.lineName}
          </h1>
          <p className="text-xs text-[#505f76] font-mono mt-0.5 dark:text-slate-400">
            배치: {specs.batchId}
          </p>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="flex flex-col gap-1 flex-grow">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
            activeTab === "dashboard"
              ? "bg-[#d0e1fb] text-[#022448] font-semibold dark:bg-[#1e3a5f] dark:text-blue-200"
              : "text-[#505f76] hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          <span
            className="material-symbols-outlined text-[20px]"
            style={{
              fontVariationSettings: activeTab === "dashboard" ? "'FILL' 1" : "'FILL' 0",
            }}
          >
            dashboard
          </span>
          <span>대시보드</span>
        </button>

        <button
          onClick={() => setActiveTab("control")}
          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
            activeTab === "control"
              ? "bg-[#d0e1fb] text-[#022448] font-semibold dark:bg-[#1e3a5f] dark:text-blue-200"
              : "text-[#505f76] hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">analytics</span>
          <span>공정 제어</span>
        </button>

        <button
          onClick={() => setActiveTab("ai-diagnosis")}
          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
            activeTab === "ai-diagnosis"
              ? "bg-[#d0e1fb] text-[#022448] font-semibold dark:bg-[#1e3a5f] dark:text-blue-200"
              : "text-[#505f76] hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">psychology</span>
          <span>AI 진단</span>
          <span className="ml-auto text-[10px] font-bold uppercase bg-blue-600 text-white px-1.5 py-0.5 rounded-full">
            PRO
          </span>
        </button>

        <button
          onClick={() => setActiveTab("history")}
          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
            activeTab === "history"
              ? "bg-[#d0e1fb] text-[#022448] font-semibold dark:bg-[#1e3a5f] dark:text-blue-200"
              : "text-[#505f76] hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">upload_file</span>
          <span>데이터 업로드 & 이력</span>
        </button>

        <button
          onClick={() => setActiveTab("spec")}
          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
            activeTab === "spec"
              ? "bg-[#d0e1fb] text-[#022448] font-semibold dark:bg-[#1e3a5f] dark:text-blue-200"
              : "text-[#505f76] hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">tune</span>
          <span>규격 / 스펙 관리</span>
        </button>
      </div>

      {/* CTA & Footer */}
      <div className="flex flex-col gap-3 mt-auto">
        <button
          onClick={onGenerateAIReport}
          className="w-full py-2.5 px-4 bg-[#022448] hover:bg-[#1e3a5f] active:scale-[0.98] text-white rounded-lg text-sm font-semibold flex justify-center items-center gap-2 transition-all shadow-sm"
        >
          <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
          <span>AI 리포트 생성</span>
        </button>

        <div className="h-px bg-[#E2E8F0] dark:bg-slate-800 w-full my-1"></div>

        <button
          onClick={onOpenSystemStatus}
          className="flex items-center gap-3 px-3 py-2 text-xs font-medium text-[#505f76] hover:bg-slate-200/60 rounded-lg transition-colors text-left dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <span className="material-symbols-outlined text-[18px] text-emerald-600">
            monitor_heart
          </span>
          <span>시스템 상태</span>
          <span className="ml-auto w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        </button>

        <button
          onClick={onResetData}
          className="flex items-center gap-3 px-3 py-2 text-xs font-medium text-[#505f76] hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors text-left dark:text-slate-400 dark:hover:bg-red-950/40"
        >
          <span className="material-symbols-outlined text-[18px]">restart_alt</span>
          <span>기본 데이터 초기화</span>
        </button>
      </div>
    </nav>
  );
};
