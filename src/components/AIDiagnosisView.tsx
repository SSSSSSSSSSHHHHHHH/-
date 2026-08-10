import React, { useState } from "react";
import { AIDiagnosisReport, QCKPIs, QCSpecs, QCDataSample } from "../types";

interface AIDiagnosisViewProps {
  report: AIDiagnosisReport;
  kpis: QCKPIs;
  specs: QCSpecs;
  samples: QCDataSample[];
  onToggleActionPlan: (id: string) => void;
  onMarkAllActionsCompleted: () => void;
  onReanalyzeWithGemini: () => void;
  isAnalyzing: boolean;
}

export const AIDiagnosisView: React.FC<AIDiagnosisViewProps> = ({
  report,
  kpis,
  specs,
  samples,
  onToggleActionPlan,
  onMarkAllActionsCompleted,
  onReanalyzeWithGemini,
  isAnalyzing,
}) => {
  const [userNote, setUserNote] = useState<string>("");

  return (
    <div className="p-6 max-w-[1440px] mx-auto w-full flex-1 flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-1">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#022448] dark:text-blue-100 flex items-center gap-3">
            <span className="material-symbols-outlined text-3xl text-[#455f87]">
              psychology
            </span>
            <span>AI 분석 리포트</span>
          </h2>
          <p className="text-sm text-[#505f76] dark:text-slate-400 mt-1">
            배치 {specs.batchId}에서 최근 감지된 이상 현상을 바탕으로 Gemini AI 모델이 정밀 생성했습니다.
          </p>
        </div>

        <div className="text-left sm:text-right font-mono text-xs text-[#505f76] dark:text-slate-400">
          <p>분석 일시: {report.timestamp ? new Date(report.timestamp).toLocaleString("ko-KR") : "2024-05-20 14:32:05 Z"}</p>
          <button
            onClick={onReanalyzeWithGemini}
            disabled={isAnalyzing}
            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#022448] hover:bg-[#1e3a5f] active:scale-95 text-white rounded-md text-xs font-sans font-semibold transition-all disabled:opacity-50"
          >
            <span className={`material-symbols-outlined text-sm ${isAnalyzing ? "animate-spin" : ""}`}>
              sync
            </span>
            <span>{isAnalyzing ? "AI 재분석 진행 중..." : "AI 실시간 재분석 실행"}</span>
          </button>
        </div>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-12 gap-6">
        {/* Summary Card (4 columns) */}
        <div className="col-span-12 lg:col-span-4 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-5 shadow-sm border-t-4 border-t-[#EF4444] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-[#EF4444] text-xl">warning</span>
              <h3 className="font-semibold text-lg text-[#1a1c1e] dark:text-slate-100">
                공정 상태 요약
              </h3>
            </div>
            <p className="text-sm text-[#43474e] dark:text-slate-300 leading-relaxed mb-6">
              {report.summary}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="bg-[#f4f3f7] dark:bg-slate-800 p-3 rounded.lg">
              <p className="text-[#505f76] dark:text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-1">
                현재 Cpk
              </p>
              <p className="text-3xl font-bold text-[#EF4444] font-sans">
                {report.currentCpk || kpis.cpk.toFixed(2)}
              </p>
            </div>
            <div className="bg-[#f4f3f7] dark:bg-slate-800 p-3 rounded-lg">
              <p className="text-[#505f76] dark:text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-1">
                영향받은 유닛
              </p>
              <p className="text-3xl font-bold text-[#1a1c1e] dark:text-slate-100 font-sans">
                {report.affectedUnits} <span className="text-xs font-normal text-[#505f76]">유닛</span>
              </p>
            </div>
          </div>
        </div>

        {/* Top 3 Causes (8 columns) */}
        <div className="col-span-12 lg:col-span-8 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#E2E8F0] dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#022448] dark:text-blue-300">
                troubleshoot
              </span>
              <h3 className="font-semibold text-lg text-[#1a1c1e] dark:text-slate-100">
                추정 원인 Top 3
              </h3>
            </div>
            <span className="bg-[#d0e1fb] text-[#54647a] dark:bg-blue-950 dark:text-blue-200 px-2.5 py-1 rounded-full text-xs font-semibold">
              신뢰도: 높음 (Confidence: High)
            </span>
          </div>

          <div className="flex flex-col gap-5 flex-grow justify-center">
            {report.topCauses && report.topCauses.length > 0 ? (
              report.topCauses.map((cause, idx) => {
                let barColor = "bg-[#022448]";
                let textColor = "text-[#022448]";

                if (cause.probability >= 70) {
                  barColor = "bg-[#EF4444]";
                  textColor = "text-[#EF4444]";
                } else if (cause.probability >= 40) {
                  barColor = "bg-[#F59E0B]";
                  textColor = "text-[#F59E0B]";
                }

                return (
                  <div key={idx} className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-center text-sm font-semibold">
                      <span className="text-[#1a1c1e] dark:text-slate-100 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 font-mono flex items-center justify-center border border-slate-300 dark:border-slate-700">
                          {idx + 1}
                        </span>
                        {cause.cause}
                      </span>
                      <span className={`font-mono font-bold text-sm ${textColor}`}>
                        {cause.probability}% 확률
                      </span>
                    </div>

                    <div className="w-full bg-[#eeedf1] dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                      <div
                        className={`${barColor} h-2.5 rounded-full transition-all duration-700`}
                        style={{ width: `${cause.probability}%` }}
                      ></div>
                    </div>

                    <p className="text-xs text-[#505f76] dark:text-slate-400 pl-7">
                      {cause.description}
                    </p>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-slate-500 text-center py-6">
                추정 원인 분석 데이터를 로딩 중입니다.
              </p>
            )}
          </div>
        </div>

        {/* Engineer Action Plan (12 columns) */}
        <div className="col-span-12 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[#E2E8F0] dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#10B981] text-xl">
                assignment_turned_in
              </span>
              <h3 className="font-semibold text-lg text-[#1a1c1e] dark:text-slate-100">
                엔지니어 조치 계획 (Action Plan)
              </h3>
            </div>
            <span className="text-xs text-[#505f76] dark:text-slate-400 font-mono">
              완료 상태: {report.actionPlans.filter((a) => a.completed).length} / {report.actionPlans.length}
            </span>
          </div>

          <div className="space-y-3">
            {report.actionPlans.map((plan) => (
              <label
                key={plan.id}
                className={`flex items-start gap-3.5 p-3.5 rounded-lg border cursor-pointer transition-all ${
                  plan.completed
                    ? "bg-emerald-50/60 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800"
                    : "bg-[#FAFAFC] dark:bg-slate-850 border-[#E2E8F0] dark:border-slate-800 hover:border-slate-400"
                }`}
              >
                <input
                  type="checkbox"
                  checked={plan.completed}
                  onChange={() => onToggleActionPlan(plan.id)}
                  className="mt-1 h-4 w-4 text-[#022448] focus:ring-[#022448] border-slate-300 rounded cursor-pointer"
                />
                <div className="flex-1">
                  <span
                    className={`font-semibold text-sm block ${
                      plan.completed
                        ? "line-through text-slate-400 dark:text-slate-500"
                        : "text-[#1a1c1e] dark:text-slate-100"
                    }`}
                  >
                    {plan.title}
                  </span>
                  <span className="text-xs text-[#505f76] dark:text-slate-400 leading-relaxed block mt-0.5">
                    {plan.description}
                  </span>
                </div>
                {plan.completed && (
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/60 dark:text-emerald-300 px-2 py-0.5 rounded shrink-0">
                    완료됨
                  </span>
                )}
              </label>
            ))}
          </div>

          <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-[#E2E8F0] dark:border-slate-800">
            <p className="text-xs text-[#505f76] dark:text-slate-400">
              * 조치를 완료 표시하면 AI 가 공정능력지수(Cpk) 및 시스템 상태를 정상 상태로 업데이트합니다.
            </p>
            <button
              onClick={onMarkAllActionsCompleted}
              className="w-full sm:w-auto bg-[#022448] hover:bg-[#1e3a5f] active:scale-95 text-white px-6 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <span className="material-symbols-outlined text-base">done_all</span>
              <span>모든 조치 완료 표시 & 공정 정상화</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
