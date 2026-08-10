import { QCDataSample, QCSpecs, QCKPIs } from "../types";

export const defaultSpecs: QCSpecs = {
  target: 125,
  usl: 130,
  lsl: 120,
  cpkTarget: 1.33,
  batchId: "#PX-2024",
  lineName: "Line A: Paint Shop",
  station: "4번 스테이션",
};

export function generateInitialSamples(specs: QCSpecs = defaultSpecs): QCDataSample[] {
  const samples: QCDataSample[] = [];
  const baseValue = specs.target;
  const now = new Date();

  // Create 50 samples matching the screenshot's wave pattern
  for (let i = 1; i <= 50; i++) {
    const timeOffset = (50 - i) * 2; // minutes ago
    const sampleTime = new Date(now.getTime() - timeOffset * 60000);
    const timeStr = sampleTime.toTimeString().substring(0, 5);

    // Sine-ish wave with minor noise
    const wave = Math.sin(i * 0.5) * 2.1 + (Math.cos(i * 0.2) * 1.2);
    // Add slight upward drift towards the end to justify Cpk dropping
    const drift = i > 35 ? (i - 35) * 0.18 : 0;
    
    let thickness = Number((baseValue + wave + drift - 0.5).toFixed(1));

    // Ensure within reasonable bounds for initial set
    if (i === 17) thickness = 122.8;
    if (i === 42) thickness = 128.4;

    let status: 'normal' | 'warning' | 'error' = 'normal';
    if (thickness > specs.usl || thickness < specs.lsl) {
      status = 'error';
    } else if (thickness > specs.target + 3.5 || thickness < specs.target - 3.5) {
      status = 'warning';
    }

    samples.push({
      id: `SMP-${1000 + i}`,
      sampleNo: i,
      timestamp: timeStr,
      bodyId: `BODY-2024-${String(i).padStart(3, '0')}`,
      thickness,
      station: specs.station,
      status,
    });
  }

  return samples;
}

export function calculateKPIs(samples: QCDataSample[], specs: QCSpecs): QCKPIs {
  if (!samples || samples.length === 0) {
    return {
      mean: 0,
      stdDev: 0,
      cpk: 0,
      defectRate: 0,
      outOfSpecCount: 0,
      trendVsTargetPercent: 0,
    };
  }

  const values = samples.map((s) => s.thickness);
  const sum = values.reduce((acc, v) => acc + v, 0);
  const mean = sum / values.length;

  // Sample Standard Deviation
  const variance = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (values.length > 1 ? values.length - 1 : 1);
  const stdDev = Math.sqrt(variance);

  // Cpk calculation
  const cpu = stdDev > 0 ? (specs.usl - mean) / (3 * stdDev) : 0;
  const cpl = stdDev > 0 ? (mean - specs.lsl) / (3 * stdDev) : 0;
  const cpk = Math.min(cpu, cpl);

  // Defect count
  const outOfSpec = samples.filter((s) => s.thickness > specs.usl || s.thickness < specs.lsl);
  const defectRate = (outOfSpec.length / samples.length) * 100;

  // Trend vs Target %
  const trendVsTargetPercent = ((mean - specs.target) / specs.target) * 100;

  return {
    mean: Number(mean.toFixed(1)),
    stdDev: Number(stdDev.toFixed(1)),
    cpk: Number(cpk.toFixed(2)),
    defectRate: Number(defectRate.toFixed(2)),
    outOfSpecCount: outOfSpec.length,
    trendVsTargetPercent: Number(trendVsTargetPercent.toFixed(1)),
  };
}
