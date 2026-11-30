// app/api/admin/model-evaluation/route.js
// REST Endpoint: Evaluates and compares crowd forecasting models
// Returns MAE, RMSE, and hold-out test metrics for Baseline vs Multi-Factor vs ML models

import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { evaluateCrowdModels } from "@/lib/modelEvaluation";

export async function GET() {
  try {
    const authCheck = requireApiRole(["ADMIN"]);
    if (authCheck.error) {
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }

    const evaluationResults = await evaluateCrowdModels();
    return NextResponse.json(evaluationResults);
  } catch (error) {
    console.error("GET /api/admin/model-evaluation Error:", error);
    return NextResponse.json(
      { error: "Failed to evaluate forecasting models." },
      { status: 500 }
    );
  }
}
