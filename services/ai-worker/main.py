"""VibeForge AI Worker — code analysis & vibe-scoring engine."""

from __future__ import annotations

import ast
import re
import time
from typing import Any

from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(
    title="VibeForge AI Worker",
    description="Python microservice: code analysis, vibe-score, explain",
    version="1.0.0",
)


class CodeRequest(BaseModel):
    code: str = Field(..., min_length=1, max_length=50000)
    language: str = Field(default="auto", description="python|javascript|go|auto")


class AnalyzeResponse(BaseModel):
    language: str
    lines: int
    complexity_score: int
    issues: list[str]
    suggestions: list[str]
    metrics: dict[str, Any]
    processed_by: str = "python-ai-worker"


class VibeScoreResponse(BaseModel):
    score: int
    grade: str
    breakdown: dict[str, int]
    tips: list[str]
    vibe_coder_ready: bool


class ExplainResponse(BaseModel):
    summary: str
    patterns: list[str]
    readability: str


@app.get("/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "service": "vibeforge-ai-worker",
        "language": "python",
        "version": "1.0.0",
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }


@app.post("/analyze", response_model=AnalyzeResponse)
def analyze(req: CodeRequest) -> AnalyzeResponse:
    lang = detect_language(req.code, req.language)
    lines = [ln for ln in req.code.splitlines() if ln.strip()]
    issues: list[str] = []
    suggestions: list[str] = []

    if len(lines) > 200:
        issues.append("File is long (>200 LOC) — consider splitting modules")
    if "TODO" in req.code or "FIXME" in req.code:
        issues.append("Contains TODO/FIXME markers")
    if re.search(r"console\.log|print\(", req.code):
        suggestions.append("Remove debug print/console.log before production")

    complexity = estimate_complexity(req.code, lang)
    if complexity > 70:
        suggestions.append("High complexity — extract functions or add tests")

    if lang == "python":
        py_issues = analyze_python_ast(req.code)
        issues.extend(py_issues)

    return AnalyzeResponse(
        language=lang,
        lines=len(lines),
        complexity_score=complexity,
        issues=issues,
        suggestions=suggestions,
        metrics={
            "chars": len(req.code),
            "functions": count_functions(req.code, lang),
            "has_types": bool(re.search(r":\s*\w+|interface |type ", req.code)),
            "has_tests": "test" in req.code.lower() or "describe(" in req.code,
        },
    )


@app.post("/vibe-score", response_model=VibeScoreResponse)
def vibe_score(req: CodeRequest) -> VibeScoreResponse:
    lang = detect_language(req.code, req.language)
    breakdown = {
        "structure": score_structure(req.code),
        "naming": score_naming(req.code),
        "modern_stack": score_modern(req.code, lang),
        "ai_ready": score_ai_patterns(req.code),
        "maintainability": max(0, 100 - estimate_complexity(req.code, lang)),
    }
    total = int(sum(breakdown.values()) / len(breakdown))
    grade = grade_from_score(total)
    tips = vibe_tips(breakdown)

    return VibeScoreResponse(
        score=total,
        grade=grade,
        breakdown=breakdown,
        tips=tips,
        vibe_coder_ready=total >= 65,
    )


@app.post("/explain", response_model=ExplainResponse)
def explain(req: CodeRequest) -> ExplainResponse:
    lang = detect_language(req.code, req.language)
    patterns = detect_patterns(req.code, lang)
    summary = build_summary(req.code, lang, patterns)
    readability = "high" if score_naming(req.code) >= 70 else "medium" if score_naming(req.code) >= 45 else "low"

    return ExplainResponse(summary=summary, patterns=patterns, readability=readability)


def detect_language(code: str, hint: str) -> str:
    if hint != "auto":
        return hint
    if re.search(r"^\s*package\s+\w+", code, re.M):
        return "go"
    if re.search(r"^(import|from|def |class )", code, re.M):
        return "python"
    if re.search(r"(function|const |=>|interface )", code):
        return "javascript"
    return "unknown"


def estimate_complexity(code: str, lang: str) -> int:
    keywords = ["if ", "for ", "while ", "switch", "case ", "catch", "elif ", "else:"]
    count = sum(code.count(k) for k in keywords)
    nesting = max(code.count("{"), code.count("(") // 4, 1)
    return min(100, count * 8 + nesting * 3)


def analyze_python_ast(code: str) -> list[str]:
    issues: list[str] = []
    try:
        tree = ast.parse(code)
    except SyntaxError as e:
        return [f"Python syntax error: {e.msg}"]

    for node in ast.walk(tree):
        if isinstance(node, ast.ExceptHandler) and node.type is None:
            issues.append("Bare except clause — specify exception type")
        if isinstance(node, ast.FunctionDef) and len(node.args.args) > 6:
            issues.append(f"Function '{node.name}' has many parameters (>6)")
    return issues


def count_functions(code: str, lang: str) -> int:
    if lang == "python":
        return len(re.findall(r"^\s*def\s+\w+", code, re.M))
    if lang == "go":
        return len(re.findall(r"^func\s+", code, re.M))
    return len(re.findall(r"function\s+\w+|const\s+\w+\s*=\s*\(", code))


def score_structure(code: str) -> int:
    score = 50
    if re.search(r"^(import|from|package)", code, re.M):
        score += 15
    lines = code.splitlines()
    if lines and all(not ln.startswith("\t") for ln in lines if ln.startswith("  ") or ln.startswith("\t")):
        score += 5
    if len(lines) < 150:
        score += 15
    if "\n\n" in code:
        score += 10
    return min(100, score)


def score_naming(code: str) -> int:
    bad = len(re.findall(r"\b(a|b|x|tmp|data|foo|bar)\b", code, re.I))
    good = len(re.findall(r"\b(handle|fetch|create|update|validate|process)\w*", code, re.I))
    return min(100, max(20, 50 + good * 5 - bad * 8))


def score_modern(code: str, lang: str) -> int:
    modern = ["async", "await", "type ", "interface", "const ", "=>", "useState", "FastAPI", "chi."]
    hits = sum(1 for m in modern if m in code)
    return min(100, 40 + hits * 12)


def score_ai_patterns(code: str) -> int:
    patterns = ["cursor", "agent", "prompt", "llm", "openai", "vibe", "copilot"]
    hits = sum(1 for p in patterns if p.lower() in code.lower())
    base = 55 if hits else 45
    if re.search(r'"""[\s\S]*"""', code) or re.search(r"/\*\*", code):
        base += 15
    if "# " in code or "// " in code:
        base += 10
    return min(100, base + hits * 5)


def grade_from_score(score: int) -> str:
    if score >= 90:
        return "S"
    if score >= 75:
        return "A"
    if score >= 60:
        return "B"
    if score >= 45:
        return "C"
    return "D"


def vibe_tips(breakdown: dict[str, int]) -> list[str]:
    tips: list[str] = []
    if breakdown["structure"] < 60:
        tips.append("Split into smaller modules — vibe-coders ship fast but stay organized")
    if breakdown["naming"] < 60:
        tips.append("Use descriptive names — future-you (and AI) will thank you")
    if breakdown["modern_stack"] < 60:
        tips.append("Adopt async/typing patterns for better AI-assisted refactors")
    if breakdown["ai_ready"] < 60:
        tips.append("Add docstrings and comments — improves Cursor/AI context quality")
    if not tips:
        tips.append("Strong vibe-coding profile — ready for polyglot production work")
    return tips


def detect_patterns(code: str, lang: str) -> list[str]:
    patterns: list[str] = []
    if "async" in code:
        patterns.append("async/await")
    if re.search(r"class\s+\w+", code):
        patterns.append("OOP/class-based")
    if "router" in code.lower() or "Route" in code:
        patterns.append("HTTP routing")
    if lang == "go":
        patterns.append("Go idioms")
    if lang == "python":
        patterns.append("Python idioms")
    if not patterns:
        patterns.append("procedural")
    return patterns


def build_summary(code: str, lang: str, patterns: list[str]) -> str:
    fn_count = count_functions(code, lang)
    loc = len([ln for ln in code.splitlines() if ln.strip()])
    return (
        f"This {lang} snippet (~{loc} lines, ~{fn_count} functions) uses "
        f"{', '.join(patterns)}. Suitable for AI-assisted review and refactoring."
    )
