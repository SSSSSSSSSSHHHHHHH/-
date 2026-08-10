import React, { useState } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { QCDataSample, QCSpecs, QCKPIs } from "../types";

interface HistoryDataViewProps {
  samples: QCDataSample[];
  specs: QCSpecs;
  kpis: QCKPIs;
  onUpdateSamples: (newSamples: QCDataSample[]) => void;
  onAddSingleSample: (thickness: number, bodyId?: string, station?: string) => void;
  onDeleteSample: (id: string) => void;
  onClearAllSamples: () => void;
}

export const HistoryDataView: React.FC<HistoryDataViewProps> = ({
  samples,
  specs,
  kpis,
  onUpdateSamples,
  onAddSingleSample,
  onDeleteSample,
  onClearAllSamples,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [manualThickness, setManualThickness] = useState<string>("");
  const [manualBodyId, setManualBodyId] = useState<string>("");
  const [manualStation, setManualStation] = useState<string>(specs.station);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);

  // Manual submission
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(manualThickness);
    if (!isNaN(val)) {
      onAddSingleSample(val, manualBodyId || undefined, manualStation);
      setManualThickness("");
      setManualBodyId("");
      setUploadMessage(`신규 데이터 (${val} µm)가 성공적으로 추가 및 판단되었습니다.`);
      setTimeout(() => setUploadMessage(null), 3500);
    }
  };

  // CSV or XLSX File Upload Processing
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileName = file.name.toLowerCase();

    if (fileName.endsWith(".csv")) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          processParsedRows(results.data);
        },
        error: (err) => {
          alert("CSV 파일 파싱 중 오류 발생: " + err.message);
        },
      });
    } else if (fileName.endsWith(".xlsx") || fileName.endsWith(".xls")) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const bstr = evt.target?.result;
          const wb = XLSX.read(bstr, { type: "binary" });
          const wsName = wb.SheetNames[0];
          const ws = wb.Sheets[wsName];
          const data = XLSX.utils.sheet_to_json(ws);
          processParsedRows(data);
        } catch (err: any) {
          alert("엑셀 파일 읽기 오류: " + err.message);
        }
      };
      reader.readAsBinaryString(file);
    } else {
      alert("CSV 또는 XLSX / XLS 파일만 지원됩니다.");
    }
  };

  const processParsedRows = (rows: any[]) => {
    if (!rows || rows.length === 0) {
      alert("업로드한 파일에 데이터가 없습니다.");
      return;
    }

    const newSamplesList: QCDataSample[] = [];
    const now = new Date();

    rows.forEach((row, idx) => {
      // Look for thickness column insensitive to casing
      const thicknessKey = Object.keys(row).find((k) =>
        /thickness|두께|도막|value|val/i.test(k)
      );
      const bodyIdKey = Object.keys(row).find((k) =>
        /body|id|차체|유닛|unit/i.test(k)
      );
      const timestampKey = Object.keys(row).find((k) =>
        /time|date|시간|일시/i.test(k)
      );
      const stationKey = Object.keys(row).find((k) =>
        /station|스테이션|라인/i.test(k)
      );

      const rawVal = thicknessKey ? row[thicknessKey] : Object.values(row)[0];
      const thicknessNum = parseFloat(String(rawVal));

      if (!isNaN(thicknessNum)) {
        let status: 'normal' | 'warning' | 'error' = 'normal';
        if (thicknessNum > specs.usl || thicknessNum < specs.lsl) {
          status = 'error';
        } else if (
          thicknessNum > specs.target + 3.5 ||
          thicknessNum < specs.target - 3.5
        ) {
          status = 'warning';
        }

        const bodyId = bodyIdKey
          ? String(row[bodyIdKey])
          : `BODY-UP-${String(idx + 1).padStart(3, "0")}`;
        const timeStr = timestampKey
          ? String(row[timestampKey])
          : new Date(now.getTime() - (rows.length - idx) * 60000)
              .toTimeString()
              .substring(0, 5);
        const stationStr = stationKey ? String(row[stationKey]) : specs.station;

        newSamplesList.push({
          id: `SMP-UP-${Date.now()}-${idx + 1}`,
          sampleNo: idx + 1,
          timestamp: timeStr,
          bodyId,
          thickness: Number(thicknessNum.toFixed(1)),
          station: stationStr,
          status,
        });
      }
    });

    if (newSamplesList.length > 0) {
      onUpdateSamples(newSamplesList);
      setUploadMessage(
        `총 ${newSamplesList.length}개의 실제 측정이 성공적으로 업로드 및 자동 판정되었습니다!`
      );
      setTimeout(() => setUploadMessage(null), 4000);
    } else {
      alert("파일에서 유효한 두께(Thickness) 숫자 데이터를 찾지 못했습니다.");
    }
  };

  // Sample CSV Download
  const handleDownloadSampleCSV = () => {
    const csvContent =
      "Timestamp,Body_ID,Thickness,Station\n" +
      "14:00,BODY-3001,124.8,4번 스테이션\n" +
      "14:02,BODY-3002,125.2,4번 스테이션\n" +
      "14:04,BODY-3003,129.5,4번 스테이션\n" +
      "14:06,BODY-3004,131.2,4번 스테이션\n" +
      "14:08,BODY-3005,119.4,4번 스테이션\n";

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "paint_quality_sample_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export Results
  const handleExportCSV = () => {
    const csvRows = [
      ["Sample_No", "Timestamp", "Body_ID", "Station", "Thickness_um", "Dev_vs_Target", "Status"],
      ...samples.map((s) => [
        s.sampleNo,
        s.timestamp,
        s.bodyId,
        s.station,
        s.thickness,
        (s.thickness - specs.target).toFixed(1),
        s.status === "error" ? "규격이탈(Error)" : s.status === "warning" ? "주의(Warning)" : "정상(Normal)",
      ]),
    ];

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.map((e) => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `QC_Evaluation_Results_${specs.batchId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered samples
  const filteredSamples = samples.filter((s) => {
    const matchesSearch =
      s.bodyId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.station.toLowerCase().includes(searchTerm.toLowerCase());
    if (filterStatus === "ERROR") return matchesSearch && s.status === "error";
    if (filterStatus === "WARNING") return matchesSearch && s.status === "warning";
    if (filterStatus === "NORMAL") return matchesSearch && s.status === "normal";
    return matchesSearch;
  });

  return (
    <div className="p-6 max-w-[1440px] mx-auto w-full flex-1 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#022448] dark:text-slate-100 flex items-center gap-3">
            <span className="material-symbols-outlined text-3xl text-[#455f87]">
              upload_file
            </span>
            <span>데이터 업로드 & 이력 판단</span>
          </h2>
          <p className="text-sm text-[#505f76] dark:text-slate-400 mt-1">
            실제 측정 데이터(CSV/Excel)를 입력하면 실시간으로 규격 이탈, Cpk, 통계 수치를 판정합니다.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadSampleCSV}
            className="px-3.5 py-2 bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-[#022448] dark:text-blue-300 hover:bg-slate-50 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 shadow-xs"
          >
            <span className="material-symbols-outlined text-base">download</span>
            <span>양식 파일 다운로드 (.csv)</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-[#022448] hover:bg-[#1e3a5f] text-white text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 shadow-sm"
          >
            <span className="material-symbols-outlined text-base">file_export</span>
            <span>판단 결과 내보내기</span>
          </button>
        </div>
      </div>

      {uploadMessage && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between shadow-xs animate-fade-in dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-emerald-600">check_circle</span>
            <span>{uploadMessage}</span>
          </div>
          <button onClick={() => setUploadMessage(null)} className="text-emerald-700 hover:text-emerald-900">
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
      )}

      {/* Upload & Manual Input Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Drag & Drop File Upload Area */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border-2 border-dashed border-[#d0e1fb] dark:border-slate-700 hover:border-[#022448] rounded-xl p-6 transition-all flex flex-col items-center justify-center text-center relative group">
          <input
            type="file"
            accept=".csv, .xlsx, .xls"
            onChange={handleFileUpload}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="w-12 h-12 rounded-full bg-[#d0e1fb]/50 dark:bg-slate-800 text-[#022448] dark:text-blue-300 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <span className="material-symbols-outlined text-2xl">cloud_upload</span>
          </div>
          <h3 className="font-bold text-base text-[#1a1c1e] dark:text-slate-100">
            실제 품질 측정 파일 끌어놓기 또는 클릭
          </h3>
          <p className="text-xs text-[#505f76] dark:text-slate-400 mt-1 max-w-md">
            CSV, XLSX, XLS 형식 지원 • 컬럼명에 <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">Thickness (두께)</code> 포함 필요
          </p>
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#022448] text-white rounded-lg text-xs font-semibold shadow-xs">
            <span className="material-symbols-outlined text-sm">folder_open</span>
            <span>파일 선택하기</span>
          </div>
        </div>

        {/* Manual Data Input Form */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-[#022448] dark:text-blue-300">edit_note</span>
              <h3 className="font-semibold text-base text-[#1a1c1e] dark:text-slate-100">
                개별 측정 데이터 직접 입력
              </h3>
            </div>
            <p className="text-xs text-[#505f76] dark:text-slate-400 mb-4">
              차체 ID와 측정된 두께(µm) 값을 즉시 반영하여 합격/불합격을 판정합니다.
            </p>

            <form onSubmit={handleManualSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#505f76] dark:text-slate-300 mb-1">
                  차체 바코드 ID (Body ID)
                </label>
                <input
                  type="text"
                  placeholder="예: BODY-2024-051"
                  value={manualBodyId}
                  onChange={(e) => setManualBodyId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAFAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-lg text-xs font-mono text-[#1a1c1e] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#022448]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#505f76] dark:text-slate-300 mb-1">
                    측정 두께 (µm) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="예: 125.4"
                    value={manualThickness}
                    onChange={(e) => setManualThickness(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-[#FAFAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-lg text-xs font-mono font-bold text-[#1a1c1e] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#022448]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#505f76] dark:text-slate-300 mb-1">
                    스테이션
                  </label>
                  <input
                    type="text"
                    value={manualStation}
                    onChange={(e) => setManualStation(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAFAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-lg text-xs text-[#1a1c1e] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#022448]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#022448] hover:bg-[#1e3a5f] text-white rounded-lg text-xs font-semibold transition-all flex justify-center items-center gap-1.5 shadow-sm mt-2"
              >
                <span className="material-symbols-outlined text-base">add</span>
                <span>입력 및 품질 판정 실행</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Data Table & Filtering */}
      <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
        {/* Table Controls Header */}
        <div className="p-4 border-b border-[#E2E8F0] dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#FAFAFC] dark:bg-slate-850">
          <div className="flex items-center gap-3">
            <h3 className="font-bold text-base text-[#1a1c1e] dark:text-slate-100">
              측정 이력 판단 목록 ({filteredSamples.length}건)
            </h3>
            <span className="text-xs font-mono bg-[#d0e1fb] text-[#022448] px-2 py-0.5 rounded-full font-bold">
              USL: {specs.usl} | LSL: {specs.lsl}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {/* Search */}
            <div className="relative flex-1 sm:flex-initial">
              <span className="material-symbols-outlined text-slate-400 absolute left-2.5 top-2 text-sm">
                search
              </span>
              <input
                type="text"
                placeholder="차체 ID 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-[#022448] w-full sm:w-44"
              />
            </div>

            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="ALL">전체 보기</option>
              <option value="ERROR">규격 이탈 (Out of Spec)</option>
              <option value="WARNING">주의 (Warning)</option>
              <option value="NORMAL">정상 (Normal)</option>
            </select>

            <button
              onClick={onClearAllSamples}
              className="px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors font-medium ml-auto"
              title="모든 데이터 초기화"
            >
              전체 삭제
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800/80 text-[#505f76] dark:text-slate-400 uppercase font-mono font-semibold border-b border-[#E2E8F0] dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Sample #</th>
                <th className="py-3 px-4">측정 시간</th>
                <th className="py-3 px-4">차체 바코드 ID</th>
                <th className="py-3 px-4">스테이션</th>
                <th className="py-3 px-4 text-right">도막 두께 (µm)</th>
                <th className="py-3 px-4 text-right">목표 편차</th>
                <th className="py-3 px-4 text-center">품질 판정 (QC Status)</th>
                <th className="py-3 px-4 text-center">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
              {filteredSamples.length > 0 ? (
                filteredSamples.map((sample) => {
                  const dev = sample.thickness - specs.target;
                  const isError = sample.status === "error";
                  const isWarning = sample.status === "warning";

                  return (
                    <tr
                      key={sample.id}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${
                        isError ? "bg-red-50/50 dark:bg-red-950/20" : ""
                      }`}
                    >
                      <td className="py-2.5 px-4 font-bold text-slate-500">
                        #{sample.sampleNo}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                        {sample.timestamp}
                      </td>
                      <td className="py-2.5 px-4 font-bold text-[#022448] dark:text-blue-300">
                        {sample.bodyId}
                      </td>
                      <td className="py-2.5 px-4 font-sans text-slate-600 dark:text-slate-300">
                        {sample.station}
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-sm text-slate-900 dark:text-slate-100">
                        {sample.thickness} µm
                      </td>
                      <td
                        className={`py-2.5 px-4 text-right font-semibold ${
                          dev > 0
                            ? "text-red-500"
                            : dev < 0
                            ? "text-blue-600"
                            : "text-slate-500"
                        }`}
                      >
                        {dev > 0 ? `+${dev.toFixed(1)}` : dev.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-4 text-center font-sans">
                        {isError ? (
                          <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 px-2.5 py-0.5 rounded-full text-[11px] font-bold border border-red-300 dark:border-red-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                            규격 이탈 (Out of Spec)
                          </span>
                        ) : isWarning ? (
                          <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 px-2.5 py-0.5 rounded-full text-[11px] font-bold border border-amber-300 dark:border-amber-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                            주의 (Caution)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 px-2.5 py-0.5 rounded-full text-[11px] font-bold border border-emerald-300 dark:border-emerald-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            정상 (Normal)
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <button
                          onClick={() => onDeleteSample(sample.id)}
                          className="text-slate-400 hover:text-red-600 p-1 rounded transition-colors"
                          title="삭제"
                        >
                          <span className="material-symbols-outlined text-sm">delete</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400 font-sans">
                    조건에 해당하는 데이터가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
