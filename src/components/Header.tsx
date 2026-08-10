import React from "react";
import { NavigationTab, QCSpecs } from "../types";

interface HeaderProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  specs: QCSpecs;
  onOpenSystemStatus: () => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  specs,
  onOpenSystemStatus,
  mobileMenuOpen,
  setMobileMenuOpen,
}) => {
  const getBreadcrumb = () => {
    switch (activeTab) {
      case "dashboard":
        return "/ 라인 A / 대시보드 - 공정 개요";
      case "control":
        return "/ 라인 A / 공정 제어 및 인라인 센서";
      case "ai-diagnosis":
        return "/ 라인 A / AI 진단 리포트";
      case "history":
        return "/ 라인 A / 이력 데이터 및 실제 데이터 업로드";
      case "spec":
        return "/ 라인 A / 규격(LSL/USL) 및 Target 관리";
    }
  };

  return (
    <header className="bg-[#F8FAFC] dark:bg-[#1a1c1e] w-full h-16 border-b border-[#E2E8F0] dark:border-slate-800 flex justify-between items-center px-6 sticky top-0 z-40">
      {/* Mobile Header Left */}
      <div className="flex items-center gap-3 md:hidden">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 text-slate-700 hover:bg-slate-200 rounded-lg dark:text-slate-200"
        >
          <span className="material-symbols-outlined text-2xl">menu</span>
        </button>
        <span className="font-bold text-base text-[#022448] dark:text-blue-100 truncate max-w-[180px]">
          도장 품질 대시보드
        </span>
      </div>

      {/* Desktop Breadcrumb */}
      <div className="hidden md:flex items-center gap-2 text-[#505f76] font-mono text-xs dark:text-slate-400">
        <span className="material-symbols-outlined text-sm">home</span>
        <span>{getBreadcrumb()}</span>
      </div>

      {/* Top Header Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSystemStatus}
          className="hidden sm:flex items-center gap-2 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-mono dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>시스템 상태: 정상</span>
        </button>

        <button
          onClick={onOpenSystemStatus}
          className="text-[#505f76] hover:bg-slate-200/70 dark:hover:bg-slate-800 p-2 rounded-full transition-colors relative"
          title="알림"
        >
          <span className="material-symbols-outlined text-[20px]">notifications</span>
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500"></span>
        </button>

        <button
          onClick={() => setActiveTab("spec")}
          className="text-[#505f76] hover:bg-slate-200/70 dark:hover:bg-slate-800 p-2 rounded-full transition-colors"
          title="설정 / 규격 관리"
        >
          <span className="material-symbols-outlined text-[20px]">settings</span>
        </button>

        <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden border border-[#E2E8F0] ml-1 shrink-0">
          <img
            src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=120"
            alt="Quality Engineer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </header>
  );
};
