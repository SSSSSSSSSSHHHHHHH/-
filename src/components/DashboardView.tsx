import React, { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { QCDataSample, QCKPIs, QCSpecs } from "../types";

interface DashboardViewProps {
  samples: QCDataSample[];
  kpis: QCKPIs;
  specs: QCSpecs;
  onNavigateToAIDiagnosis: () => void;
  onNavigateToHistory: () => void;
  onAddQuickSample: (thickness: number, bodyId?: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  samples,
  kpis,
  specs,
  onNavigateToAIDiagnosis,
  onNavigateToHistory,
  onAddQuickSample,
}) => {
  const [timeRange, setTimeRange] = useState<"1H" | "8H" | "24H" | "ALL">("8H");
  const [quickInput, setQuickInput] = useState<string>("");
  const [quickBodyId, setQuickBodyId] = useState<string>("");

  // Filter samples according to time range selection
  const displayedSamples = React.useMemo(() => {
    if (timeRange === "1H") return samples.slice(-15);
    if (timeRange === "8H") return samples.slice(-30);
    if (timeRange === "24H") return samples.slice(-50);
    return samples;
  }, [samples, timeRange]);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(quickInput);
    if (!isNaN(val)) {
      onAddQuickSample(val, quickBodyId || undefined);
      setQuickInput("");
      setQuickBodyId("");
    }
  };

  // Custom Chart Point Renderer to draw red enlarged dot for out-of-spec points
  const CustomDot = (props: any) => {
    const { cx, cy, payload } = props;
    const isError = payload.thickness > specs.usl || payload.thickness < specs.lsl;
    const isWarning =
      !isError &&
      (payload.thickness > specs.target + 3.5 || payload.thickness < specs.target - 3.5);

    if (isError) {
      return (
        <circle
          cx={cx}
          cy={cy}
          r={6}
          fill="#EF4444"
          stroke="#ffffff"
          strokeWidth={2}
          className="animate-ping-once"
        />
      );
    }

    if (isWarning) {
      return <circle cx={cx} cy={cy} r={4.5} fill="#F59E0B" stroke="#ffffff" strokeWidth={1.5} />;
    }

    return <circle cx={cx} cy={cy} r={3.5} fill="#022448" stroke="#022448" strokeWidth={1} />;
  };

  return (
    <div className="p-6 max-w-[1440px] mx-auto w-full flex-1 flex flex-col gap-6">
      {/* Page Title Area */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1a1c1e] dark:text-slate-100">
              공정 개요
            </h2>
            <div className="group relative cursor-pointer">
              <button
                className="text-[#505f76] hover:text-[#022448] p-1 rounded-full flex items-center justify-center transition-colors"
                aria-label="데이터 정보"
              >
                <span className="material-symbols-outlined text-[20px]">info</span>
              </button>
              <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block w-max max-w-xs bg-[#2f3033] text-white text-xs p-2.5 rounded shadow-xl z-20 font-sans text-center leading-relaxed">
                데이터 업로드: CSV 또는 XLSX 파일 지원
                <br />
                (Timestamp, Body_ID, Thickness 컬럼 포함)
              </div>
            </div>
          </div>
          <p className="text-sm text-[#505f76] mt-1 dark:text-slate-400">
            프라이머 및 클리어코트 도포 실시간 지표.
          </p>
        </div>

        <div className="flex items-center gap-2 text-[#505f76] font-mono text-xs dark:text-slate-300">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          <span>시스템 상태: 정상 (In-Line Sensing Active)</span>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Mean Thickness */}
        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-lg p-5 flex flex-col border-t-[3px] border-t-emerald-500 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-semibold text-[#505f76] dark:text-slate-400 uppercase tracking-wider">
              평균 두께
            </span>
            <span className="material-symbols-outlined text-[#505f76] text-sm">straighten</span>
          </div>
          <div className="text-3xl font-bold text-[#1a1c1e] dark:text-slate-100 mb-1 flex items-baseline gap-1 font-sans">
            {kpis.mean} <span className="text-sm font-mono text-[#505f76] font-normal">µm</span>
          </div>
          <div className="flex items-center gap-1 font-mono text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            <span className="material-symbols-outlined text-[16px]">
              {kpis.trendVsTargetPercent >= 0 ? "arrow_upward" : "arrow_downward"}
            </span>
            <span>
              {Math.abs(kpis.trendVsTargetPercent)}% vs target ({specs.target})
            </span>
          </div>
        </div>

        {/* KPI 2: Std Dev */}
        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-lg p-5 flex flex-col border-t-[3px] border-t-emerald-500 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-semibold text-[#505f76] dark:text-slate-400 uppercase tracking-wider">
              표준 편차
            </span>
            <span className="material-symbols-outlined text-[#505f76] text-sm">scatter_plot</span>
          </div>
          <div className="text-3xl font-bold text-[#1a1c1e] dark:text-slate-100 mb-1 flex items-baseline gap-1 font-sans">
            {kpis.stdDev} <span className="text-sm font-mono text-[#505f76] font-normal">µm</span>
          </div>
          <div className="flex items-center gap-1 font-mono text-xs text-[#505f76] font-medium dark:text-slate-400">
            <span className="material-symbols-outlined text-[16px]">trending_flat</span>
            <span>Stable ({kpis.stdDev <= 1.5 ? "우수" : "관심"})</span>
          </div>
        </div>

        {/* KPI 3: Cpk Index */}
        <div
          className={`bg-white dark:bg-slate-900 border rounded-lg p-5 flex flex-col border-t-[3px] shadow-sm relative overflow-hidden ${
            kpis.cpk < 1.0
              ? "border-red-500 border-t-red-500"
              : kpis.cpk < specs.cpkTarget
              ? "border-amber-400 border-t-amber-500"
              : "border-[#E2E8F0] dark:border-slate-800 border-t-emerald-500"
          }`}
        >
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-semibold text-[#505f76] dark:text-slate-400 uppercase tracking-wider">
              공정능력지수 (Cpk)
            </span>
            {kpis.cpk < specs.cpkTarget ? (
              <div className="bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-300 dark:border-amber-700">
                WARNING
              </div>
            ) : (
              <div className="bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-700">
                GOOD
              </div>
            )}
          </div>
          <div className="text-3xl font-bold text-[#1a1c1e] dark:text-slate-100 mb-1 flex items-baseline gap-1 font-sans">
            {kpis.cpk.toFixed(2)}{" "}
            <span className="text-xs font-mono text-[#505f76]">목표: {specs.cpkTarget}</span>
          </div>
          <div
            className={`flex items-center gap-1 font-mono text-xs font-medium ${
              kpis.cpk < specs.cpkTarget ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">
              {kpis.cpk < specs.cpkTarget ? "arrow_downward" : "check_circle"}
            </span>
            <span>
              {kpis.cpk < specs.cpkTarget
                ? `Dropped below ${specs.cpkTarget} target`
                : `Within target (>= ${specs.cpkTarget})`}
            </span>
          </div>
        </div>

        {/* KPI 4: Out of Spec */}
        <div
          className={`bg-white dark:bg-slate-900 border rounded-lg p-5 flex flex-col border-t-[3px] shadow-sm relative overflow-hidden ${
            kpis.defectRate > 0
              ? "border-red-300 border-t-red-500"
              : "border-[#E2E8F0] dark:border-slate-800 border-t-emerald-500"
          }`}
        >
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-semibold text-[#505f76] dark:text-slate-400 uppercase tracking-wider">
              규격 이탈률
            </span>
            <span className="material-symbols-outlined text-[#505f76] text-sm">
              {kpis.defectRate > 0 ? "error" : "check_circle"}
            </span>
          </div>
          <div className="text-3xl font-bold text-[#1a1c1e] dark:text-slate-100 mb-1 flex items-baseline gap-1 font-sans">
            {kpis.defectRate.toFixed(2)} <span className="text-sm font-mono text-[#505f76] font-normal">%</span>
          </div>
          <div
            className={`flex items-center gap-1 font-mono text-xs font-medium ${
              kpis.defectRate > 0 ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400"
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">
              {kpis.defectRate > 0 ? "warning" : "check_circle"}
            </span>
            <span>
              {kpis.defectRate > 0
                ? `${kpis.outOfSpecCount}개 유닛 이탈 발생`
                : "Within tolerance"}
            </span>
          </div>
        </div>
      </div>

      {/* Control Chart Area */}
      <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-lg flex flex-col min-h-[460px] shadow-sm overflow-hidden">
        {/* Chart Header */}
        <div className="p-4 border-b border-[#E2E8F0] dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-[#FAFAFC] dark:bg-slate-850">
          <div>
            <h3 className="font-semibold text-lg text-[#1a1c1e] dark:text-slate-100">
              도막 두께 (X-관리도)
            </h3>
            <p className="font-mono text-xs text-[#505f76] dark:text-slate-400">
              최근 {displayedSamples.length}개 샘플 • {specs.station} (Target: {specs.target}µm, USL: {specs.usl}µm, LSL: {specs.lsl}µm)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-slate-200 dark:bg-slate-800 p-0.5 rounded-lg text-xs font-medium">
              {(["1H", "8H", "24H", "ALL"] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1 rounded-md transition-all ${
                    timeRange === range
                      ? "bg-white dark:bg-slate-700 text-[#022448] dark:text-white font-bold shadow-xs"
                      : "text-[#505f76] dark:text-slate-300 hover:text-[#022448]"
                  }`}
                >
                  {range === "ALL" ? "전체" : range}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chart Canvas Area */}
        <div className="p-4 flex-1 relative w-full min-h-[320px]">
          <ResponsiveContainer width="100%" height={340}>
            <LineChart
              data={displayedSamples}
              margin={{ top: 15, right: 25, left: 0, bottom: 25 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e3e2e6" vertical={false} />
              <XAxis
                dataKey="sampleNo"
                tickFormatter={(val) => `Sample ${val}`}
                stroke="#74777f"
                tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
                dy={8}
              />
              <YAxis
                domain={[specs.lsl - 5, specs.usl + 5]}
                stroke="#74777f"
                tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
                dx={-5}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as QCDataSample;
                    const isError = data.thickness > specs.usl || data.thickness < specs.lsl;
                    return (
                      <div className="bg-[#1a1c1e] text-white text-xs p-3 rounded-lg shadow-xl font-mono border border-slate-700">
                        <div className="font-bold border-b border-slate-700 pb-1 mb-1 text-slate-200">
                          {data.id} ({data.bodyId})
                        </div>
                        <div className="text-slate-300">시간: {data.timestamp}</div>
                        <div className="text-slate-300">스테이션: {data.station}</div>
                        <div className="text-base font-bold my-1 flex items-center justify-between gap-3">
                          <span>측정 두께:</span>
                          <span
                            className={
                              isError
                                ? "text-red-400 font-bold"
                                : "text-emerald-400 font-bold"
                            }
                          >
                            {data.thickness} µm
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          상한: {specs.usl} | 하한: {specs.lsl} | 목표: {specs.target}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />

              {/* Specification Lines */}
              <ReferenceLine
                y={specs.usl}
                label={{
                  value: `상한 규격 (USL: ${specs.usl})`,
                  fill: "#EF4444",
                  fontSize: 11,
                  fontFamily: "JetBrains Mono",
                  position: "top",
                }}
                stroke="#EF4444"
                strokeWidth={1.5}
              />
              <ReferenceLine
                y={specs.target}
                label={{
                  value: `목표값 (${specs.target})`,
                  fill: "#059669",
                  fontSize: 11,
                  fontFamily: "JetBrains Mono",
                  position: "top",
                }}
                stroke="#059669"
                strokeWidth={1.5}
                strokeDasharray="5 5"
              />
              <ReferenceLine
                y={specs.lsl}
                label={{
                  value: `하한 규격 (LSL: ${specs.lsl})`,
                  fill: "#EF4444",
                  fontSize: 11,
                  fontFamily: "JetBrains Mono",
                  position: "bottom",
                }}
                stroke="#EF4444"
                strokeWidth={1.5}
              />

              {/* Thickness Measurement Line */}
              <Line
                type="monotone"
                dataKey="thickness"
                name="측정 두께"
                stroke="#022448"
                strokeWidth={2}
                dot={<CustomDot />}
                activeDot={{ r: 7, stroke: "#022448", strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>

          {/* Custom Chart Legend */}
          <div className="flex flex-wrap items-center justify-center gap-6 mt-2 pt-2 border-t border-[#E2E8F0] dark:border-slate-800 text-xs font-mono text-[#505f76] dark:text-slate-300">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#022448] inline-block"></span>
              <span>측정 두께</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-0.5 bg-emerald-600 border-t border-dashed border-emerald-600 inline-block"></span>
              <span>목표값 ({specs.target}µm)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-0.5 bg-red-500 inline-block"></span>
              <span>상한 규격 ({specs.usl}µm)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-0.5 bg-red-500 inline-block"></span>
              <span>하한 규격 ({specs.lsl}µm)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span>
              <span>규격 이탈 (Out of Spec)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Real Data Evaluation Bar (Live Input & AI Report Trigger) */}
      <div className="bg-gradient-to-r from-[#022448] to-[#1e3a5f] rounded-xl p-5 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-white/10 rounded-lg text-amber-300 shrink-0">
            <span className="material-symbols-outlined text-2xl">add_chart</span>
          </div>
          <div>
            <h4 className="font-bold text-base flex items-center gap-2">
              <span>실시간 두께 데이터 직접 입력 및 판단</span>
              <span className="text-xs bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 px-2 py-0.5 rounded-full font-mono">
                Live SPC
              </span>
            </h4>
            <p className="text-xs text-blue-100/80 mt-1 max-w-xl">
              측정된 두께(µm) 값을 입력하면 실시간으로 평균, 표준편차, Cpk, 규격이탈 여부를 재산출하고 평가합니다.
            </p>
          </div>
        </div>

        {/* Form Inputs */}
        <form onSubmit={handleQuickSubmit} className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <input
            type="text"
            placeholder="차체 ID (예: BODY-991)"
            value={quickBodyId}
            onChange={(e) => setQuickBodyId(e.target.value)}
            className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-xs text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-400 w-36"
          />
          <input
            type="number"
            step="0.1"
            placeholder="두께 (예: 126.8)"
            value={quickInput}
            onChange={(e) => setQuickInput(e.target.value)}
            required
            className="px-3 py-2 bg-white text-slate-900 border border-white rounded-lg text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-amber-400 w-32"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1 shrink-0 shadow-sm"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            <span>데이터 추가</span>
          </button>
          <button
            type="button"
            onClick={onNavigateToHistory}
            className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-lg transition-all flex items-center gap-1 shrink-0"
          >
            <span className="material-symbols-outlined text-sm">upload_file</span>
            <span>엑셀/CSV 업로드</span>
          </button>
        </form>
      </div>
    </div>
  );
};
