import React, { useState } from "react";
import { QCSpecs } from "../types";

interface SpecManagementViewProps {
  specs: QCSpecs;
  onSaveSpecs: (updated: QCSpecs) => void;
}

export const SpecManagementView: React.FC<SpecManagementViewProps> = ({
  specs,
  onSaveSpecs,
}) => {
  const [formSpecs, setFormSpecs] = useState<QCSpecs>({ ...specs });
  const [savedMessage, setSavedMessage] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formSpecs.usl <= formSpecs.lsl) {
      alert("상한 규격(USL)은 하한 규격(LSL)보다 커야 합니다.");
      return;
    }
    if (formSpecs.target >= formSpecs.usl || formSpecs.target <= formSpecs.lsl) {
      alert("목표값(Target)은 상한(USL)과 하한(LSL) 사이에 위치해야 합니다.");
      return;
    }

    onSaveSpecs(formSpecs);
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
  };

  return (
    <div className="p-6 max-w-[1000px] mx-auto w-full flex-1 flex flex-col gap-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#022448] dark:text-slate-100 flex items-center gap-3">
          <span className="material-symbols-outlined text-3xl text-[#455f87]">
            tune
          </span>
          <span>규격 및 스펙 관리 (Specification Management)</span>
        </h2>
        <p className="text-sm text-[#505f76] dark:text-slate-400 mt-1">
          공정의 상/하한 규격(USL/LSL) 및 Cpk 목표 임계값을 설정합니다. 변경 시 전체 데이터 판정 결과가 즉시 재산출됩니다.
        </p>
      </div>

      {savedMessage && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800">
          <span className="material-symbols-outlined text-emerald-600">check_circle</span>
          <span>새로운 규격 및 Target 기준이 저장되었습니다. 대시보드가 업데이트됩니다!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-6">
        <h3 className="font-bold text-base text-[#1a1c1e] dark:text-slate-100 border-b border-[#E2E8F0] dark:border-slate-800 pb-3 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#022448] dark:text-blue-300">straighten</span>
          <span>도막 두께 규격 한계 설정 (µm)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Target */}
          <div>
            <label className="block text-xs font-semibold text-[#505f76] dark:text-slate-300 mb-1">
              목표 두께 (Target, µm) *
            </label>
            <input
              type="number"
              step="0.1"
              value={formSpecs.target}
              onChange={(e) =>
                setFormSpecs({ ...formSpecs, target: parseFloat(e.target.value) || 0 })
              }
              required
              className="w-full px-3.5 py-2.5 bg-[#FAFAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-lg text-sm font-mono font-bold text-[#059669] focus:outline-none focus:ring-2 focus:ring-[#022448]"
            />
            <p className="text-[11px] text-[#505f76] dark:text-slate-400 mt-1">
              권장 설계 목표값 (기본: 125.0 µm)
            </p>
          </div>

          {/* USL */}
          <div>
            <label className="block text-xs font-semibold text-[#505f76] dark:text-slate-300 mb-1">
              상한 규격 (USL, Upper Limit) *
            </label>
            <input
              type="number"
              step="0.1"
              value={formSpecs.usl}
              onChange={(e) =>
                setFormSpecs({ ...formSpecs, usl: parseFloat(e.target.value) || 0 })
              }
              required
              className="w-full px-3.5 py-2.5 bg-[#FAFAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-lg text-sm font-mono font-bold text-[#EF4444] focus:outline-none focus:ring-2 focus:ring-[#022448]"
            />
            <p className="text-[11px] text-[#505f76] dark:text-slate-400 mt-1">
              초과 시 규격 이탈 판정 (기본: 130.0 µm)
            </p>
          </div>

          {/* LSL */}
          <div>
            <label className="block text-xs font-semibold text-[#505f76] dark:text-slate-300 mb-1">
              하한 규격 (LSL, Lower Limit) *
            </label>
            <input
              type="number"
              step="0.1"
              value={formSpecs.lsl}
              onChange={(e) =>
                setFormSpecs({ ...formSpecs, lsl: parseFloat(e.target.value) || 0 })
              }
              required
              className="w-full px-3.5 py-2.5 bg-[#FAFAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-lg text-sm font-mono font-bold text-[#EF4444] focus:outline-none focus:ring-2 focus:ring-[#022448]"
            />
            <p className="text-[11px] text-[#505f76] dark:text-slate-400 mt-1">
              미달 시 규격 이탈 판정 (기본: 120.0 µm)
            </p>
          </div>
        </div>

        <h3 className="font-bold text-base text-[#1a1c1e] dark:text-slate-100 border-b border-[#E2E8F0] dark:border-slate-800 pb-3 pt-2 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#022448] dark:text-blue-300">verified</span>
          <span>공정 품질 목표 & 메타데이터</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-semibold text-[#505f76] dark:text-slate-300 mb-1">
              목표 Cpk 임계값 (Target Cpk)
            </label>
            <input
              type="number"
              step="0.01"
              value={formSpecs.cpkTarget}
              onChange={(e) =>
                setFormSpecs({ ...formSpecs, cpkTarget: parseFloat(e.target.value) || 1.33 })
              }
              required
              className="w-full px-3.5 py-2.5 bg-[#FAFAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-lg text-sm font-mono font-bold text-[#022448] dark:text-blue-300 focus:outline-none focus:ring-2 focus:ring-[#022448]"
            />
            <p className="text-[11px] text-[#505f76] dark:text-slate-400 mt-1">
              자동차 공정 표준: 1.33 이상 (우수)
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#505f76] dark:text-slate-300 mb-1">
              배치 ID (Batch Number)
            </label>
            <input
              type="text"
              value={formSpecs.batchId}
              onChange={(e) => setFormSpecs({ ...formSpecs, batchId: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#FAFAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-lg text-sm font-mono text-[#1a1c1e] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#022448]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#505f76] dark:text-slate-300 mb-1">
              라인 및 스테이션 명칭
            </label>
            <input
              type="text"
              value={formSpecs.lineName}
              onChange={(e) => setFormSpecs({ ...formSpecs, lineName: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#FAFAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-lg text-sm text-[#1a1c1e] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#022448]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#E2E8F0] dark:border-slate-800 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setFormSpecs({ ...specs })}
            className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-200 transition-all"
          >
            변경 취소
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#022448] hover:bg-[#1e3a5f] text-white rounded-lg text-xs font-semibold transition-all shadow-sm flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-base">save</span>
            <span>규격 변경사항 저장 및 적용</span>
          </button>
        </div>
      </form>
    </div>
  );
};
