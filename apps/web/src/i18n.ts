export type Locale = "en" | "ru";

const STORAGE_KEY = "vibeforge-locale";

export function getStoredLocale(): Locale {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "en" || stored === "ru") return stored;
  return navigator.language.toLowerCase().startsWith("ru") ? "ru" : "en";
}

export function storeLocale(locale: Locale) {
  localStorage.setItem(STORAGE_KEY, locale);
}

const ui = {
  en: {
    polyglot: "polyglot",
    apiChecking: "checking…",
    apiOnline: "online",
    apiOffline: "offline",
    apiLabel: "api",
    subtitle:
      "Polyglot AI Developer Platform — Go gateway · Python worker · TypeScript dashboard",
    author: "Rizvan Bakaev · professional vibe-coding showcase",
    langAuto: "auto",
    tabAnalyze: "Analyze",
    tabVibe: "Vibe Score",
    tabExplain: "Explain",
    run: "Run →",
    running: "Running…",
    panelAnalyze: "Analyze",
    panelVibe: "Vibe Score",
    panelExplain: "Explain",
    emptyHint: "Paste Go, Python or TypeScript code and run analysis via polyglot pipeline.",
    grade: "Grade",
    vibeCoderReady: "vibe-coder ready",
    language: "Language",
    lines: "Lines",
    complexity: "Complexity",
    issues: "Issues",
    suggestions: "Suggestions",
    patterns: "Patterns",
    readability: "Readability",
    footer: "Go gateway :8080 · Python worker :8000 · Built with Cursor vibe-coding",
    requestFailed: "Request failed — start Go gateway + Python worker",
    switchToRu: "Русский",
    switchToEn: "English",
    breakdown: {
      structure: "Structure",
      naming: "Naming",
      modern_stack: "Modern Stack",
      ai_ready: "AI Ready",
      maintainability: "Maintainability",
    },
    readabilityLevel: {
      high: "high",
      medium: "medium",
      low: "low",
    },
  },
  ru: {
    polyglot: "многоязычный",
    apiChecking: "проверка…",
    apiOnline: "в сети",
    apiOffline: "офлайн",
    apiLabel: "API",
    subtitle:
      "Многоязычная AI-платформа для разработчиков — Go-шлюз · Python-воркер · TypeScript-дашборд",
    author: "Rizvan Bakaev · демонстрация профессионального vibe-coding",
    langAuto: "авто",
    tabAnalyze: "Анализ",
    tabVibe: "Оценка вайба",
    tabExplain: "Объяснение",
    run: "Запустить →",
    running: "Выполняется…",
    panelAnalyze: "Анализ",
    panelVibe: "Оценка вайба",
    panelExplain: "Объяснение",
    emptyHint:
      "Вставьте код на Go, Python или TypeScript и запустите анализ через многоязычный пайплайн.",
    grade: "Оценка",
    vibeCoderReady: "готов к vibe-coding",
    language: "Язык",
    lines: "Строк",
    complexity: "Сложность",
    issues: "Проблемы",
    suggestions: "Рекомендации",
    patterns: "Паттерны",
    readability: "Читаемость",
    footer: "Go-шлюз :8080 · Python-воркер :8000 · Собрано с помощью Cursor vibe-coding",
    requestFailed: "Ошибка запроса — запустите Go-шлюз и Python-воркер",
    switchToRu: "Русский",
    switchToEn: "English",
    breakdown: {
      structure: "Структура",
      naming: "Именование",
      modern_stack: "Современный стек",
      ai_ready: "Готовность к AI",
      maintainability: "Поддерживаемость",
    },
    readabilityLevel: {
      high: "высокая",
      medium: "средняя",
      low: "низкая",
    },
  },
} as const;

export type UiStrings = (typeof ui)["en"];

export function getUi(locale: Locale): UiStrings {
  return ui[locale];
}

const issueMap: Record<string, string> = {
  "File is long (>200 LOC) — consider splitting modules":
    "Файл длинный (>200 строк) — разбейте на модули",
  "Contains TODO/FIXME markers": "Есть маркеры TODO/FIXME",
  "Bare except clause — specify exception type":
    "Голый except — укажите тип исключения",
};

const suggestionMap: Record<string, string> = {
  "Remove debug print/console.log before production":
    "Уберите print/console.log перед продакшеном",
  "High complexity — extract functions or add tests":
    "Высокая сложность — вынесите функции или добавьте тесты",
};

const tipMap: Record<string, string> = {
  "Split into smaller modules — vibe-coders ship fast but stay organized":
    "Разбейте на модули — vibe-coders пишут быстро, но остаются организованными",
  "Use descriptive names — future-you (and AI) will thank you":
    "Используйте понятные имена — будущий вы (и AI) скажут спасибо",
  "Adopt async/typing patterns for better AI-assisted refactors":
    "Используйте async и типизацию — так проще рефакторить с помощью AI",
  "Add docstrings and comments — improves Cursor/AI context quality":
    "Добавьте docstring и комментарии — это улучшает контекст для Cursor/AI",
  "Strong vibe-coding profile — ready for polyglot production work":
    "Сильный vibe-coding профиль — готов к многоязычной продакшен-работе",
};

const patternMap: Record<string, string> = {
  "async/await": "async/await",
  "OOP/class-based": "ООП / классы",
  "HTTP routing": "HTTP-маршрутизация",
  "Go idioms": "идиомы Go",
  "Python idioms": "идиомы Python",
  procedural: "процедурный стиль",
};

export function translateText(locale: Locale, text: string): string {
  if (locale === "en") return text;

  if (issueMap[text]) return issueMap[text];
  if (suggestionMap[text]) return suggestionMap[text];
  if (tipMap[text]) return tipMap[text];
  if (patternMap[text]) return patternMap[text];

  const manyParams = text.match(/^Function '(.+)' has many parameters \(>6\)$/);
  if (manyParams) {
    return `Функция «${manyParams[1]}» имеет слишком много параметров (>6)`;
  }

  const syntaxErr = text.match(/^Python syntax error: (.+)$/);
  if (syntaxErr) return `Синтаксическая ошибка Python: ${syntaxErr[1]}`;

  const summary = text.match(
    /^This (\w+) snippet \(~(\d+) lines, ~(\d+) functions\) uses (.+)\. Suitable for AI-assisted review and refactoring\.$/,
  );
  if (summary) {
    const [, lang, loc, fn, patterns] = summary;
    const translatedPatterns = patterns
      .split(", ")
      .map((p) => patternMap[p] ?? p)
      .join(", ");
    return `Фрагмент на ${lang} (~${loc} строк, ~${fn} функций) использует ${translatedPatterns}. Подходит для AI-ревью и рефакторинга.`;
  }

  return text;
}

export function translateBreakdownKey(locale: Locale, key: string): string {
  const labels = ui[locale].breakdown;
  return labels[key as keyof typeof labels] ?? key.replace(/_/g, " ");
}
