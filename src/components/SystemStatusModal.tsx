import React from "react";

interface SystemStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCalibrateSensors: () => void;
}

export const SystemStatusModal: React.FC<SystemStatusModalProps> = ({
  isOpen,
  onClose,
  onCalibrateSensors,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#E2E8F0] dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-2xl text-emerald-600">
              monitor_heart
            </span>
            <h3 className="font-bold text-lg text-[#022448] dark:text-blue-100">
              인라인 센서 및 설비 시스템 상태
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-full transition-colors"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        <div className="space-y-3 my-4">
          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-amber-600">warning</span>
              <div>
                <span className="font-bold text-xs text-amber-900 dark:text-amber-200 block">
                  도료 점도 센서 (V-102)
                </span>
                <span className="text-[11px] text-amber-700 dark:text-amber-300">
                  점도 +4% 치우침 감지됨 (교정 추천)
                </span>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-900 px-2 py-0.5 rounded">
              주의
            </span>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-emerald-600">check_circle</span>
              <div>
                <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">
                  Bell 2 토출 압력 레귤레이터
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  3.1 bar (정상 범위: 3.0 ~ 3.5 bar)
                </span>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded">
              정상
            </span>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-emerald-600">check_circle</span>
              <div>
                <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">
                  컨베이어 이송 인코더 (Main Encoder)
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  1.20 m/s 동기화 100%
                </span>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded">
              정상
            </span>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E2E8F0] dark:border-slate-800 flex justify-end gap-2">
          <button
            onClick={onCalibrateSensors}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 shadow-sm"
          >
            <span className="material-symbols-outlined text-base">build</span>
            <span>전체 센서 즉시 리셋 & 교정</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-200 transition-all"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
