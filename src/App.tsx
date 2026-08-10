import React, { useState, useMemo } from "react";
import {
  QCDataSample,
  QCSpecs,
  AIDiagnosisReport,
  NavigationTab,
} from "./types";
import {
  defaultSpecs,
  generateInitialSamples,
  calculateKPIs,
} from "./utils/qcCalculations";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { DashboardView } from "./components/DashboardView";
import { AIDiagnosisView } from "./components/AIDiagnosisView";
import { HistoryDataView } from "./components/HistoryDataView";
import { ProcessControlView } from "./components/ProcessControlView";
import { SpecManagementView } from "./components/SpecManagementView";
import { SystemStatusModal } from "./components/SystemStatusModal";

export default function App() {
  const [specs, setSpecs] = useState<QCSpecs>(defaultSpecs);
  const [samples, setSamples] = useState<QCDataSample[]>(() =>
    generateInitialSamples(defaultSpecs)
  );
  const [activeTab, setActiveTab] = useState<NavigationTab>("dashboard");
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [systemStatusOpen, setSystemStatusOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Default initial AI Report
  const [aiReport, setAiReport] = useState<AIDiagnosisReport>({
    summary:
      "AI 모델이 지난 45분 동안 투명 코팅(Clear Coat) 및 프라이머 도포 두께에서 지속적인 편차를 감지했습니다. Cpk가 허용 임계값인 1.33 아래(1.18)로 떨어졌습니다. 과도한 재작업을 방지하기 위해 즉각적인 조치가 권장됩니다.",
    currentCpk: "1.18",
    affectedUnits: 14,
    topCauses: [
      {
        cause: "도료 점도 이상 (Viscosity Anomaly)",
        probability: 85,
        description:
          "센서 V-102에서 점도가 규격 한계보다 4% 높게 보고되었습니다.",
      },
      {
        cause: "노즐 압력 변동 (Bell 2)",
        probability: 42,
        description:
          "2차 공급 라인에서 경미하고 간헐적인 압력 저하가 감지되었습니다.",
      },
      {
        cause: "로봇 이송 속도",
        probability: 12,
        description:
          "속도 프로파일은 정상으로 보이나 코너링 중 약간의 편차가 발견되었습니다.",
      },
    ],
    actionPlans: [
      {
        id: "act-1",
        title: "점도 센서 교정 확인 (V-102)",
        description:
          "마스터 게이지와 비교하여 센서 V-102의 교정을 수동으로 확인하십시오. 편차가 0.5%를 초과하면 재교정하십시오.",
        completed: false,
      },
      {
        id: "act-2",
        title: "용제 혼합 비율 조정",
        description:
          "센서가 정확하다면, 목표 점도로 낮추기 위해 혼합 탱크 B의 용제 비율을 1.2% 증가시키십시오.",
        completed: false,
      },
      {
        id: "act-3",
        title: "Bell 2 공급 라인 미세 누설 점검",
        description:
          "압력 손실을 배제하기 위해 Bell 2로 공급되는 라인에 대한 육안 및 압력 강하 테스트를 실시하십시오.",
        completed: false,
      },
    ],
    timestamp: "2024-05-20T14:32:05.000Z",
  });

  // Dynamically calculate KPIs whenever samples or specs change
  const kpis = useMemo(() => calculateKPIs(samples, specs), [samples, specs]);

  // Handler: Add new single sample
  const handleAddSingleSample = (
    thickness: number,
    bodyId?: string,
    station?: string
  ) => {
    let status: "normal" | "warning" | "error" = "normal";
    if (thickness > specs.usl || thickness < specs.lsl) {
      status = "error";
    } else if (
      thickness > specs.target + 3.5 ||
      thickness < specs.target - 3.5
    ) {
      status = "warning";
    }

    const now = new Date();
    const timeStr = now.toTimeString().substring(0, 5);

    const newSample: QCDataSample = {
      id: `SMP-${Date.now()}`,
      sampleNo: samples.length + 1,
      timestamp: timeStr,
      bodyId: bodyId || `BODY-2024-${String(samples.length + 1).padStart(3, "0")}`,
      thickness: Number(thickness.toFixed(1)),
      station: station || specs.station,
      status,
    };

    setSamples((prev) => [...prev, newSample]);
  };

  // Handler: Update full samples list (file upload)
  const handleUpdateSamples = (newSamplesList: QCDataSample[]) => {
    setSamples(newSamplesList);
  };

  // Handler: Delete single sample
  const handleDeleteSample = (id: string) => {
    setSamples((prev) => prev.filter((s) => s.id !== id));
  };

  // Handler: Clear all samples
  const handleClearAllSamples = () => {
    if (window.confirm("모든 측정 이력 데이터를 삭제하시겠습니까?")) {
      setSamples([]);
    }
  };

  // Handler: Reset to default samples
  const handleResetData = () => {
    setSpecs(defaultSpecs);
    setSamples(generateInitialSamples(defaultSpecs));
    alert("기본 도장 공정 샘플 데이터가 성공적으로 초기화되었습니다.");
  };

  // Handler: Toggle action plan checklist
  const handleToggleActionPlan = (id: string) => {
    setAiReport((prev) => ({
      ...prev,
      actionPlans: prev.actionPlans.map((a) =>
        a.id === id ? { ...a, completed: !a.completed } : a
      ),
    }));
  };

  // Handler: Mark all actions complete -> normalize status
  const handleMarkAllActionsCompleted = () => {
    setAiReport((prev) => ({
      ...prev,
      actionPlans: prev.actionPlans.map((a) => ({ ...a, completed: true })),
      summary:
        "엔지니어 조치 계획이 완료되었습니다! 점도 센서 V-102 교정 및 용제 혼합 비율이 수선되어 Cpk 가 정상 목표(1.33 이상)로 회복 중입니다.",
      currentCpk: "1.42",
      affectedUnits: 0,
      topCauses: prev.topCauses.map((c) => ({
        ...c,
        probability: Math.max(5, c.probability - 60),
      })),
    }));

    // Adjust samples slightly towards target
    setSamples((prev) =>
      prev.map((s, idx) => {
        if (idx > prev.length - 15) {
          const adj = specs.target + (Math.random() * 2 - 1);
          return {
            ...s,
            thickness: Number(adj.toFixed(1)),
            status: "normal",
          };
        }
        return s;
      })
    );

    alert("모든 조치 항목이 완료로 표시되었으며, 도막 두께 품질 지표가 즉시 정상화되었습니다!");
  };

  // Handler: Trigger AI Diagnosis with Gemini API Endpoint
  const handleReanalyzeWithGemini = async () => {
    setIsAnalyzing(true);
    try {
      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batchId: specs.batchId,
          station: specs.station,
          target: specs.target,
          usl: specs.usl,
          lsl: specs.lsl,
          mean: kpis.mean,
          stdDev: kpis.stdDev,
          cpk: kpis.cpk,
          defectRate: kpis.defectRate,
          samples: samples.slice(-15),
        }),
      });

      if (!response.ok) {
        throw new Error("Diagnosis API call failed");
      }

      const data = await response.json();
      setAiReport({
        summary: data.summary,
        currentCpk: String(data.currentCpk || kpis.cpk.toFixed(2)),
        affectedUnits: data.affectedUnits ?? kpis.outOfSpecCount,
        topCauses: data.topCauses || aiReport.topCauses,
        actionPlans: data.actionPlans || aiReport.actionPlans,
        timestamp: data.timestamp || new Date().toISOString(),
      });

      setActiveTab("ai-diagnosis");
    } catch (err: any) {
      console.error("Gemini diagnosis error:", err);
      // Fallback update
      setAiReport((prev) => ({
        ...prev,
        timestamp: new Date().toISOString(),
      }));
      setActiveTab("ai-diagnosis");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handler: Simulation parameter change from Process Control view
  const handleSimulateParamChange = (deltaThickness: number) => {
    setSamples((prev) =>
      prev.map((s, idx) => {
        if (idx > prev.length - 10) {
          const newThick = Number(
            Math.max(110, Math.min(140, s.thickness + deltaThickness)).toFixed(1)
          );
          let newStatus: "normal" | "warning" | "error" = "normal";
          if (newThick > specs.usl || newThick < specs.lsl) newStatus = "error";
          else if (
            newThick > specs.target + 3.5 ||
            newThick < specs.target - 3.5
          )
            newStatus = "warning";

          return { ...s, thickness: newThick, status: newStatus };
        }
        return s;
      })
    );
    alert(
      `인라인 파라미터가 적용되었습니다. 최근 10개 샘플의 두께 변화량: ${
        deltaThickness > 0 ? "+" : ""
      }${deltaThickness.toFixed(1)} µm`
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#1a1c1e] text-[#1a1c1e] dark:text-slate-100 flex flex-col font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setMobileMenuOpen(false);
        }}
        specs={specs}
        onGenerateAIReport={handleReanalyzeWithGemini}
        onOpenSystemStatus={() => setSystemStatusOpen(true)}
        onResetData={handleResetData}
      />

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 md:hidden flex flex-col">
          <div className="bg-[#F8FAFC] dark:bg-slate-900 w-72 h-full p-4 flex flex-col gap-3 shadow-2xl">
            <div className="flex justify-between items-center pb-3 border-b border-[#E2E8F0] dark:border-slate-800">
              <span className="font-bold text-sm text-[#022448] dark:text-white">
                도장 품질 메뉴
              </span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-800"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-1 my-2">
              <button
                onClick={() => {
                  setActiveTab("dashboard");
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-left ${
                  activeTab === "dashboard"
                    ? "bg-[#d0e1fb] text-[#022448]"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <span className="material-symbols-outlined text-base">dashboard</span>
                <span>대시보드</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("control");
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-left ${
                  activeTab === "control"
                    ? "bg-[#d0e1fb] text-[#022448]"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <span className="material-symbols-outlined text-base">analytics</span>
                <span>공정 제어</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("ai-diagnosis");
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-left ${
                  activeTab === "ai-diagnosis"
                    ? "bg-[#d0e1fb] text-[#022448]"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <span className="material-symbols-outlined text-base">psychology</span>
                <span>AI 진단</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("history");
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-left ${
                  activeTab === "history"
                    ? "bg-[#d0e1fb] text-[#022448]"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <span className="material-symbols-outlined text-base">upload_file</span>
                <span>데이터 업로드 & 이력</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("spec");
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-left ${
                  activeTab === "spec"
                    ? "bg-[#d0e1fb] text-[#022448]"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <span className="material-symbols-outlined text-base">tune</span>
                <span>규격 / 스펙 관리</span>
              </button>
            </div>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleReanalyzeWithGemini();
              }}
              className="mt-auto w-full py-2.5 bg-[#022448] text-white rounded-lg text-xs font-bold flex justify-center items-center gap-2"
            >
              <span className="material-symbols-outlined text-base">auto_awesome</span>
              <span>AI 리포트 생성</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:ml-[280px] min-h-screen">
        {/* Top Header */}
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          specs={specs}
          onOpenSystemStatus={() => setSystemStatusOpen(true)}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />

        {/* Dynamic Views */}
        <main className="flex-1 pb-12">
          {activeTab === "dashboard" && (
            <DashboardView
              samples={samples}
              kpis={kpis}
              specs={specs}
              onNavigateToAIDiagnosis={() => setActiveTab("ai-diagnosis")}
              onNavigateToHistory={() => setActiveTab("history")}
              onAddQuickSample={handleAddSingleSample}
            />
          )}

          {activeTab === "ai-diagnosis" && (
            <AIDiagnosisView
              report={aiReport}
              kpis={kpis}
              specs={specs}
              samples={samples}
              onToggleActionPlan={handleToggleActionPlan}
              onMarkAllActionsCompleted={handleMarkAllActionsCompleted}
              onReanalyzeWithGemini={handleReanalyzeWithGemini}
              isAnalyzing={isAnalyzing}
            />
          )}

          {activeTab === "history" && (
            <HistoryDataView
              samples={samples}
              specs={specs}
              kpis={kpis}
              onUpdateSamples={handleUpdateSamples}
              onAddSingleSample={handleAddSingleSample}
              onDeleteSample={handleDeleteSample}
              onClearAllSamples={handleClearAllSamples}
            />
          )}

          {activeTab === "control" && (
            <ProcessControlView
              specs={specs}
              onSimulateParamChange={handleSimulateParamChange}
            />
          )}

          {activeTab === "spec" && (
            <SpecManagementView
              specs={specs}
              onSaveSpecs={(updatedSpecs) => setSpecs(updatedSpecs)}
            />
          )}
        </main>
      </div>

      {/* System Status Diagnostic Modal */}
      <SystemStatusModal
        isOpen={systemStatusOpen}
        onClose={() => setSystemStatusOpen(false)}
        onCalibrateSensors={() => {
          setSystemStatusOpen(false);
          alert("모든 인라인 센서 및 점도계 V-102의 기준점이 초기화 및 재교정되었습니다.");
        }}
      />
    </div>
  );
}
