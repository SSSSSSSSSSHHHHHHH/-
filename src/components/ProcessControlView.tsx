import React, { useState } from "react";
import { QCSpecs } from "../types";

interface ProcessControlViewProps {
  specs: QCSpecs;
  onSimulateParamChange: (deltaThickness: number) => void;
}

export const ProcessControlView: React.FC<ProcessControlViewProps> = ({
  specs,
  onSimulateParamChange,
}) => {
  const [viscosity, setViscosity] = useState<number>(25.8); // cP (slightly high)
  const [sprayPressure, setSprayPressure] = useState<number>(3.1); // bar
  const [conveyorSpeed, setConveyorSpeed] = useState<number>(1.2); // m/s
  const [temperature, setTemperature] = useState<number>(23.5); // °C
  const [humidity, setHumidity] = useState<number>(64); // %

  const handleApplyControl = () => {
    // Viscosity higher -> thicker coat. Speed higher -> thinner coat.
    const viscosityImpact = (viscosity - 24.0) * 0.4;
    const speedImpact = (1.2 - conveyorSpeed) * 3.0;
    const pressureImpact = (sprayPressure - 3.2) * 1.5;

    const totalDelta = viscosityImpact + speedImpact + pressureImpact;
    onSimulateParamChange(totalDelta);
  };

  return (
    <div className="p-6 max-w-[1440px] mx-auto w-full flex-1 flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#022448] dark:text-slate-100 flex items-center gap-3">
            <span className="material-symbols-outlined text-3xl text-[#455f87]">
              analytics
            </span>
            <span>공정 제어 및 인라인 파라미터 (Process Control)</span>
          </h2>
          <p className="text-sm text-[#505f76] dark:text-slate-400 mt-1">
            {specs.station} 도장 로봇 및 액송 시스템의 실시간 물리 인자 제어 파라미터입니다.
          </p>
        </div>

        <button
          onClick={handleApplyControl}
          className="px-5 py-2.5 bg-[#022448] hover:bg-[#1e3a5f] text-white text-xs font-semibold rounded-lg transition-all flex items-center gap-2 shadow-sm"
        >
          <span className="material-symbols-outlined text-base">tune</span>
          <span>제어 파라미터 적용 & 시뮬레이션</span>
        </button>
      </div>

      {/* Control Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Param 1: Viscosity */}
        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-500 text-xl">opacity</span>
              <h3 className="font-bold text-base text-[#1a1c1e] dark:text-slate-100">
                도료 점도 (Viscosity)
              </h3>
            </div>
            <span className="text-xs font-mono font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-2.5 py-0.5 rounded-full">
              센서: V-102
            </span>
          </div>

          <div className="my-4">
            <div className="flex justify-between text-xs font-mono text-slate-600 dark:text-slate-300 mb-1">
              <span>현재 설정치:</span>
              <span className="font-bold text-sm text-[#022448] dark:text-blue-300">
                {viscosity.toFixed(1)} cP
              </span>
            </div>
            <input
              type="range"
              min="20.0"
              max="30.0"
              step="0.1"
              value={viscosity}
              onChange={(e) => setViscosity(parseFloat(e.target.value))}
              className="w-full accent-[#022448] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
              <span>20.0 cP (Low)</span>
              <span>목표: 24.0 cP</span>
              <span>30.0 cP (High)</span>
            </div>
          </div>

          <p className="text-xs text-[#505f76] dark:text-slate-400 leading-relaxed bg-[#FAFAFC] dark:bg-slate-800 p-2.5 rounded-lg border border-[#E2E8F0] dark:border-slate-700">
            점도가 높아지면 도막 두께가 두꺼워져 USL(130µm)을 초과할 위험이 커집니다.
          </p>
        </div>

        {/* Param 2: Spray Pressure */}
        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-blue-500 text-xl">air</span>
              <h3 className="font-bold text-base text-[#1a1c1e] dark:text-slate-100">
                노즐 토출 압력 (Bell Pressure)
              </h3>
            </div>
            <span className="text-xs font-mono font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 px-2.5 py-0.5 rounded-full">
              Bell 2
            </span>
          </div>

          <div className="my-4">
            <div className="flex justify-between text-xs font-mono text-slate-600 dark:text-slate-300 mb-1">
              <span>현재 설정치:</span>
              <span className="font-bold text-sm text-[#022448] dark:text-blue-300">
                {sprayPressure.toFixed(1)} bar
              </span>
            </div>
            <input
              type="range"
              min="2.0"
              max="4.5"
              step="0.1"
              value={sprayPressure}
              onChange={(e) => setSprayPressure(parseFloat(e.target.value))}
              className="w-full accent-[#022448] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
              <span>2.0 bar</span>
              <span>목표: 3.2 bar</span>
              <span>4.5 bar</span>
            </div>
          </div>

          <p className="text-xs text-[#505f76] dark:text-slate-400 leading-relaxed bg-[#FAFAFC] dark:bg-slate-800 p-2.5 rounded-lg border border-[#E2E8F0] dark:border-slate-700">
            압력이 저하되면 미세 분무 효율이 떨어져 도막 균일성(표준편차)이 저하됩니다.
          </p>
        </div>

        {/* Param 3: Conveyor Speed */}
        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-500 text-xl">speed</span>
              <h3 className="font-bold text-base text-[#1a1c1e] dark:text-slate-100">
                컨베이어 이송 속도
              </h3>
            </div>
            <span className="text-xs font-mono font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-2.5 py-0.5 rounded-full">
              Main Line
            </span>
          </div>

          <div className="my-4">
            <div className="flex justify-between text-xs font-mono text-slate-600 dark:text-slate-300 mb-1">
              <span>현재 설정치:</span>
              <span className="font-bold text-sm text-[#022448] dark:text-blue-300">
                {conveyorSpeed.toFixed(2)} m/s
              </span>
            </div>
            <input
              type="range"
              min="0.8"
              max="1.6"
              step="0.05"
              value={conveyorSpeed}
              onChange={(e) => setConveyorSpeed(parseFloat(e.target.value))}
              className="w-full accent-[#022448] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
              <span>0.8 m/s</span>
              <span>목표: 1.20 m/s</span>
              <span>1.6 m/s</span>
            </div>
          </div>

          <p className="text-xs text-[#505f76] dark:text-slate-400 leading-relaxed bg-[#FAFAFC] dark:bg-slate-800 p-2.5 rounded-lg border border-[#E2E8F0] dark:border-slate-700">
            이송 속도가 빨라지면 도포량이 줄어들어 LSL(120µm) 미만 결함이 발생할 수 있습니다.
          </p>
        </div>
      </div>

      {/* Environmental Status Banner */}
      <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-50 dark:bg-blue-950 text-[#022448] dark:text-blue-300 rounded-xl">
            <span className="material-symbols-outlined text-2xl">thermostat</span>
          </div>
          <div>
            <h4 className="font-bold text-sm text-[#1a1c1e] dark:text-slate-100">
              도장 부스 온습도 환경 지표 (Environmental Chamber)
            </h4>
            <p className="text-xs text-[#505f76] dark:text-slate-400">
              부스 내부 온습도 안정성 지수: <span className="font-bold text-emerald-600">98.4% (정상)</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 font-mono text-xs">
          <div className="text-center">
            <span className="text-[#505f76] dark:text-slate-400 block">부스 온도</span>
            <span className="font-bold text-base text-[#1a1c1e] dark:text-slate-100">{temperature} °C</span>
          </div>
          <div className="text-center">
            <span className="text-[#505f76] dark:text-slate-400 block">부스 상대습도</span>
            <span className="font-bold text-base text-[#1a1c1e] dark:text-slate-100">{humidity} %</span>
          </div>
        </div>
      </div>
    </div>
  );
};
