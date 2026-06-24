from main import app, vibe_score, detect_language
from main import CodeRequest


def test_health():
    from fastapi.testclient import TestClient
    client = TestClient(app)
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["service"] == "vibeforge-ai-worker"


def test_vibe_score():
    req = CodeRequest(code="def hello():\n    return 'world'\n", language="python")
    result = vibe_score(req)
    assert 0 <= result.score <= 100
    assert result.grade in {"S", "A", "B", "C", "D"}


def test_detect_go():
    code = "package main\n\nfunc main() {}\n"
    assert detect_language(code, "auto") == "go"
