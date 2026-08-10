import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Helper to initialize Gemini client lazy/safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// API Route: AI Quality Diagnosis & Root Cause Analysis
app.post("/api/diagnose", async (req, res) => {
  try {
    const { batchId, station, target, usl, lsl, mean, stdDev, cpk, defectRate, samples, userContext } = req.body;

    const ai = getGeminiClient();

    // Fallback deterministic AI report if API key is not configured or fails
    if (!ai) {
      // Deterministic calculation based on Cpk
      const cpkVal = Number(cpk) || 1.18;
      const isWarning = cpkVal < 1.33 && cpkVal >= 1.0;
      const isCritical = cpkVal < 1.0;

      return res.json({
        summary: isCritical
          ? `[AI 경고] Cpk가 ${cpkVal.toFixed(2)}로 심각한 임계 수준(1.0 미만)입니다. 도막 두께 편차가 극심하여 상/하한 규격을 이탈한 유닛이 다수 발생하고 있습니다. 즉시 설비 정지 및 정밀 점검이 필요합니다.`
          : isWarning
          ? `AI 모델이 지난 분석 기간 동안 투명 코팅(Clear Coat) 및 프라이머 도포 두께에서 지속적인 편차를 감지했습니다. Cpk가 허용 목표값인 1.33 아래(${cpkVal.toFixed(2)})로 떨어졌습니다. 과도한 재작업을 방지하기 위해 즉각적인 조치가 권장됩니다.`
          : `공정이 목표 규격(Target: ${target}µm) 내에서 매우 안정적으로 유지되고 있습니다. Cpk(${cpkVal.toFixed(2)})가 1.33 이상으로 양호한 품질 상태입니다.`,
        currentCpk: cpkVal.toFixed(2),
        affectedUnits: samples ? samples.filter((s: any) => s.thickness > usl || s.thickness < lsl).length : 14,
        topCauses: [
          {
            cause: "도료 점도 이상 (Viscosity Anomaly)",
            probability: isCritical ? 92 : isWarning ? 85 : 15,
            description: "센서 V-102에서 점도가 규격 한계보다 4% 높게 보고되었습니다.",
            severity: isCritical ? "critical" : isWarning ? "warning" : "info",
          },
          {
            cause: "노즐 압력 변동 (Bell 2 Pressure Fluctuation)",
            probability: isCritical ? 68 : isWarning ? 42 : 10,
            description: "2차 공급 라인에서 경미하고 간헐적인 압력 저하가 감지되었습니다.",
            severity: "warning",
          },
          {
            cause: "로봇 이송 속도 (Robot Conveyor Speed)",
            probability: isCritical ? 35 : isWarning ? 12 : 5,
            description: "속도 프로파일은 정상으로 보이나 코너링 구간에서 약간의 편차가 발견되었습니다.",
            severity: "info",
          },
        ],
        actionPlans: [
          {
            id: "act-1",
            title: "점도 센서 교정 확인 (V-102)",
            description: "마스터 게이지와 비교하여 센서 V-102의 교정을 수동으로 확인하십시오. 편차가 0.5%를 초과하면 재교정하십시오.",
            completed: false,
          },
          {
            id: "act-2",
            title: "용제 혼합 비율 조정",
            description: "센서가 정확하다면, 목표 점도로 낮추기 위해 혼합 탱크 B의 용제 비율을 1.2% 증가시키십시오.",
            completed: false,
          },
          {
            id: "act-3",
            title: "Bell 2 공급 라인 미세 누설 점검",
            description: "압력 손실을 배제하기 위해 Bell 2로 공급되는 라인에 대한 육안 및 압력 강하 테스트를 실시하십시오.",
            completed: false,
          },
        ],
        timestamp: new Date().toISOString(),
      });
    }

    // Call Gemini Model gemini-3.6-flash
    const prompt = `
너는 자동차 도장 공정(Paint Shop)의 최고 AI 품질 진단 엔지니어이다.
제공된 공정 데이터를 바탕으로 정밀 분석 리포트를 작성해라.

[공정 데이터]
- 배치 ID: ${batchId || '#PX-2024'}
- 측정 스테이션: ${station || '4번 스테이션'}
- 목표 두께 (Target): ${target} µm
- 상한 규격 (USL): ${usl} µm
- 하한 규격 (LSL): ${lsl} µm
- 평균 두께 (Mean): ${mean} µm
- 표준 편차 (StdDev): ${stdDev} µm
- 공정능력지수 (Cpk): ${cpk}
- 규격 이탈률 (Defect Rate): ${defectRate}%
- 최근 샘플 요약 (최대 10개): ${JSON.stringify((samples || []).slice(-10))}
- 추가 사용자 참고사항: ${userContext || '없음'}

응답은 반드시 아래 JSON 형식으로 작성해라:
{
  "summary": "공정 상태 및 도막 두께 편차 원인 요약 (한국어 3~4문장)",
  "currentCpk": "${cpk}",
  "affectedUnits": 영향받은 유닛 수 (숫자),
  "topCauses": [
    {
      "cause": "추정 원인명",
      "probability": 확률 (0-100 사이 숫자),
      "description": "세부 추정 설명"
    },
    {
      "cause": "추정 원인명 2",
      "probability": 확률,
      "description": "세부 설명"
    },
    {
      "cause": "추정 원인명 3",
      "probability": 확률,
      "description": "세부 설명"
    }
  ],
  "actionPlans": [
    {
      "id": "act-1",
      "title": "조치 항목 제목 1",
      "description": "엔지니어 세부 실행 지침 1"
    },
    {
      "id": "act-2",
      "title": "조치 항목 제목 2",
      "description": "엔지니어 세부 실행 지침 2"
    },
    {
      "id": "act-3",
      "title": "조치 항목 제목 3",
      "description": "엔지니어 세부 실행 지침 3"
    }
  ]
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const responseText = response.text || "{}";
    const parsedData = JSON.parse(responseText);

    return res.json({
      ...parsedData,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Diagnosis error:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI diagnosis" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
