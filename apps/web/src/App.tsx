import { useCallback, useEffect, useState } from "react";
import {
  api,
  SAMPLE_GO,
  SAMPLE_PYTHON,
  SAMPLE_TS,
  type AnalyzeResult,
  type ExplainResult,
  type VibeScoreResult,
} from "./api";
import { translateBreakdownKey, translateText } from "./i18n";
import { useLocale } from "./LocaleContext";

type Tab = "analyze" | "vibe" | "explain";

const SAMPLES = [
  { label: "Go", code: SAMPLE_GO, lang: "go" },
  { label: "Python", code: SAMPLE_PYTHON, lang: "python" },
  { label: "TypeScript", code: SAMPLE_TS, lang: "javascript" },
];

function LocaleToggle() {
  const { locale, toggleLocale, t } = useLocale();
  const isRu = locale === "ru";

  return (
    <button
      type="button"
      onClick={toggleLocale}
      className="locale-toggle group"
      title={isRu ? t.switchToEn : t.switchToRu}
      aria-label={isRu ? t.switchToEn : t.switchToRu}
    >
      <span className={`locale-flag ${isRu ? "locale-flag--en" : "locale-flag--ru"}`} aria-hidden>
        {isRu ? (
          <>
            <span className="locale-flag-stripe locale-flag-stripe--uk-1" />
            <span className="locale-flag-stripe locale-flag-stripe--uk-2" />
            <span className="locale-flag-stripe locale-flag-stripe--uk-3" />
          </>
        ) : (
          <>
            <span className="locale-flag-stripe locale-flag-stripe--ru-white" />
            <span className="locale-flag-stripe locale-flag-stripe--ru-blue" />
            <span className="locale-flag-stripe locale-flag-stripe--ru-red" />
          </>
        )}
      </span>
      <span className="text-xs font-medium text-zinc-300 group-hover:text-white transition">
        {isRu ? "EN" : "RU"}
      </span>
    </button>
  );
}

export default function App() {
  const { locale, t } = useLocale();
  const [code, setCode] = useState(SAMPLE_GO);
  const [language, setLanguage] = useState("auto");
  const [tab, setTab] = useState<Tab>("vibe");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [health, setHealth] = useState<"checking" | "online" | "offline">("checking");
  const [analyze, setAnalyze] = useState<AnalyzeResult | null>(null);
  const [vibe, setVibe] = useState<VibeScoreResult | null>(null);
  const [explain, setExplain] = useState<ExplainResult | null>(null);

  const tabLabels: Record<Tab, string> = {
    analyze: t.tabAnalyze,
    vibe: t.tabVibe,
    explain: t.tabExplain,
  };

  const panelTitles: Record<Tab, string> = {
    analyze: t.panelAnalyze,
    vibe: t.panelVibe,
    explain: t.panelExplain,
  };

  const healthLabel =
    health === "checking" ? t.apiChecking : health === "online" ? t.apiOnline : t.apiOffline;

  useEffect(() => {
    api.health()
      .then((h) => setHealth(h.status === "ok" || h.status === "degraded" ? "online" : "offline"))
      .catch(() => setHealth("offline"));
  }, []);

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (tab === "analyze") setAnalyze(await api.analyze(code, language));
      if (tab === "vibe") setVibe(await api.vibeScore(code, language));
      if (tab === "explain") setExplain(await api.explain(code, language));
    } catch (e) {
      setError(e instanceof Error ? e.message : t.requestFailed);
    } finally {
      setLoading(false);
    }
  }, [code, language, tab, t.requestFailed]);

  return (
    <div className="min-h-screen px-4 py-8 md:px-8 max-w-6xl mx-auto">
      <header className="mb-10">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-mono px-2 py-1 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30">
              {t.polyglot}
            </span>
            <span
              className={`text-xs font-mono px-2 py-1 rounded border ${
                health === "online"
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                  : health === "offline"
                    ? "bg-red-500/20 text-red-300 border-red-500/30"
                    : "bg-zinc-500/20 text-zinc-400 border-zinc-500/30"
              }`}
            >
              {t.apiLabel} {healthLabel}
            </span>
          </div>
          <LocaleToggle />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-3">VibeForge</h1>
        <p className="text-zinc-400 max-w-2xl text-lg">{t.subtitle}</p>
        <p className="text-zinc-500 text-sm mt-2">{t.author}</p>
      </header>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="glass rounded-2xl p-5">
          <div className="flex flex-wrap gap-2 mb-4">
            {SAMPLES.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  setCode(s.code);
                  setLanguage(s.lang);
                }}
                className="text-sm px-3 py-1.5 rounded-lg border border-zinc-700 hover:border-violet-500 hover:bg-violet-500/10 transition"
              >
                {s.label}
              </button>
            ))}
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-72 font-mono text-sm bg-black/40 border border-zinc-800 rounded-xl p-4 focus:outline-none focus:border-violet-500 resize-y"
            spellCheck={false}
          />
          <div className="flex flex-wrap gap-3 mt-4 items-center">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-black/40 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
            >
              <option value="auto">{t.langAuto}</option>
              <option value="go">go</option>
              <option value="python">python</option>
              <option value="javascript">javascript</option>
            </select>
            <div className="flex gap-1 p-1 bg-black/30 rounded-lg border border-zinc-800">
              {(["analyze", "vibe", "explain"] as Tab[]).map((tabKey) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setTab(tabKey)}
                  className={`px-3 py-1.5 text-sm rounded-md ${
                    tab === tabKey ? "bg-violet-600 text-white" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {tabLabels[tabKey]}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={run}
              disabled={loading}
              className="ml-auto px-5 py-2 rounded-lg bg-gradient-to-r from-violet-600 to-cyan-600 font-medium hover:opacity-90 disabled:opacity-50"
            >
              {loading ? t.running : t.run}
            </button>
          </div>
        </section>

        <section className="glass rounded-2xl p-5 min-h-[420px]">
          <h2 className="text-lg font-semibold mb-4">{panelTitles[tab]}</h2>
          {error && (
            <div className="text-red-400 text-sm mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
              {error}
            </div>
          )}
          {!error && !analyze && !vibe && !explain && (
            <p className="text-zinc-500 text-sm">{t.emptyHint}</p>
          )}

          {vibe && tab === "vibe" && (
            <div>
              <div className="flex items-end gap-4 mb-6 flex-wrap">
                <span className="text-6xl font-bold gradient-text">{vibe.score}</span>
                <span className="text-3xl font-mono text-violet-400 mb-2">
                  {t.grade} {vibe.grade}
                </span>
                {vibe.vibe_coder_ready && (
                  <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 mb-3">
                    {t.vibeCoderReady}
                  </span>
                )}
              </div>
              <div className="space-y-2 mb-6">
                {Object.entries(vibe.breakdown).map(([k, v]) => (
                  <div key={k}>
                    <div className="flex justify-between text-xs text-zinc-400 mb-1">
                      <span>{translateBreakdownKey(locale, k)}</span>
                      <span>{v}</span>
                    </div>
                    <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full"
                        style={{ width: `${v}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <ul className="text-sm text-zinc-400 space-y-2">
                {vibe.tips.map((tip) => (
                  <li key={tip}>→ {translateText(locale, tip)}</li>
                ))}
              </ul>
            </div>
          )}

          {analyze && tab === "analyze" && (
            <div className="text-sm space-y-4">
              <p>
                <span className="text-zinc-500">{t.language}:</span> {analyze.language} ·{" "}
                <span className="text-zinc-500">{t.lines}:</span> {analyze.lines} ·{" "}
                <span className="text-zinc-500">{t.complexity}:</span> {analyze.complexity_score}
              </p>
              {analyze.issues.length > 0 && (
                <div>
                  <p className="text-amber-400 mb-1">{t.issues}</p>
                  <ul className="text-zinc-400 space-y-1">
                    {analyze.issues.map((issue) => (
                      <li key={issue}>• {translateText(locale, issue)}</li>
                    ))}
                  </ul>
                </div>
              )}
              {analyze.suggestions.length > 0 && (
                <div>
                  <p className="text-cyan-400 mb-1">{t.suggestions}</p>
                  <ul className="text-zinc-400 space-y-1">
                    {analyze.suggestions.map((suggestion) => (
                      <li key={suggestion}>• {translateText(locale, suggestion)}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {explain && tab === "explain" && (
            <div className="text-sm space-y-4">
              <p className="text-zinc-300">{translateText(locale, explain.summary)}</p>
              <p>
                <span className="text-zinc-500">{t.patterns}:</span>{" "}
                {explain.patterns.map((p) => translateText(locale, p)).join(", ")}
              </p>
              <p>
                <span className="text-zinc-500">{t.readability}:</span>{" "}
                {t.readabilityLevel[explain.readability as keyof typeof t.readabilityLevel] ??
                  explain.readability}
              </p>
            </div>
          )}
        </section>
      </div>

      <footer className="mt-12 text-center text-zinc-600 text-xs">{t.footer}</footer>
    </div>
  );
}
