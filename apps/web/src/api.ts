const API = import.meta.env.VITE_API_URL || "http://localhost:8080";

export type AnalyzeResult = {
  language: string;
  lines: number;
  complexity_score: number;
  issues: string[];
  suggestions: string[];
  metrics: Record<string, unknown>;
};

export type VibeScoreResult = {
  score: number;
  grade: string;
  breakdown: Record<string, number>;
  tips: string[];
  vibe_coder_ready: boolean;
};

export type ExplainResult = {
  summary: string;
  patterns: string[];
  readability: string;
};

async function post<T>(path: string, code: string, language = "auto"): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, language }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  health: () => fetch(`${API}/health`).then((r) => r.json()),
  stack: () => fetch(`${API}/api/v1/stack`).then((r) => r.json()),
  analyze: (code: string, language?: string) =>
    post<AnalyzeResult>("/api/v1/analyze", code, language),
  vibeScore: (code: string, language?: string) =>
    post<VibeScoreResult>("/api/v1/vibe-score", code, language),
  explain: (code: string, language?: string) =>
    post<ExplainResult>("/api/v1/explain", code, language),
};

export const SAMPLE_GO = `package main

import (
	"fmt"
	"net/http"
)

func handleHealth(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintf(w, \`{"status":"ok"}\`)
}

func main() {
	http.HandleFunc("/health", handleHealth)
	http.ListenAndServe(":8080", nil)
}
`;

export const SAMPLE_PYTHON = `from fastapi import FastAPI

app = FastAPI(title="VibeForge Worker")

@app.get("/health")
async def health():
    return {"status": "ok", "service": "ai-worker"}
`;

export const SAMPLE_TS = `export async function fetchVibeScore(code: string) {
  const res = await fetch("/api/v1/vibe-score", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, language: "javascript" }),
  });
  return res.json();
}
`;
