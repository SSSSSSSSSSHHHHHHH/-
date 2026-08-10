export interface QCDataSample {
  id: string;
  sampleNo: number;
  timestamp: string;
  bodyId: string;
  thickness: number;
  station: string;
  status: 'normal' | 'warning' | 'error';
}

export interface QCSpecs {
  target: number;
  usl: number;
  lsl: number;
  cpkTarget: number;
  batchId: string;
  lineName: string;
  station: string;
}

export interface QCKPIs {
  mean: number;
  stdDev: number;
  cpk: number;
  defectRate: number;
  outOfSpecCount: number;
  trendVsTargetPercent: number;
}

export interface CauseItem {
  cause: string;
  probability: number;
  description: string;
  severity?: 'critical' | 'warning' | 'info';
}

export interface ActionPlanItem {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

export interface AIDiagnosisReport {
  summary: string;
  currentCpk: string;
  affectedUnits: number;
  topCauses: CauseItem[];
  actionPlans: ActionPlanItem[];
  timestamp: string;
}

export type NavigationTab = 'dashboard' | 'control' | 'ai-diagnosis' | 'history' | 'spec';
