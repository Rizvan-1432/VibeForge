package main

import (
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"os"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/rs/zerolog"
	"github.com/rs/zerolog/log"
	"golang.org/x/time/rate"
)

type Config struct {
	Port        string
	AIWorkerURL string
}

func loadConfig() Config {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	worker := os.Getenv("AI_WORKER_URL")
	if worker == "" {
		worker = "http://localhost:8000"
	}
	return Config{Port: port, AIWorkerURL: worker}
}

func main() {
	zerolog.TimeFieldFormat = zerolog.TimeFormatUnix
	cfg := loadConfig()

	r := chi.NewRouter()
	r.Use(middleware.RequestID)
	r.Use(middleware.RealIP)
	r.Use(middleware.Recoverer)
	r.Use(middleware.Timeout(30 * time.Second))
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{"http://localhost:5173", "http://127.0.0.1:5173", "*"},
		AllowedMethods:   []string{"GET", "POST", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Content-Type"},
		AllowCredentials: false,
		MaxAge:           300,
	}))

	limiter := rate.NewLimiter(rate.Limit(20), 40)
	r.Use(func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if !limiter.Allow() {
				http.Error(w, `{"error":"rate limit exceeded"}`, http.StatusTooManyRequests)
				return
			}
			next.ServeHTTP(w, r)
		})
	})

	r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		workerOK := pingWorker(cfg.AIWorkerURL)
		status := "ok"
		code := http.StatusOK
		if !workerOK {
			status = "degraded"
			code = http.StatusServiceUnavailable
		}
		writeJSON(w, code, map[string]any{
			"status":    status,
			"service":   "vibeforge-gateway",
			"language":  "go",
			"version":   "1.0.0",
			"ai_worker": workerOK,
			"timestamp": time.Now().UTC().Format(time.RFC3339),
		})
	})

	r.Get("/api/v1/stack", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{
			"project":     "VibeForge",
			"description": "Polyglot AI Developer Platform",
			"services": []map[string]string{
				{"name": "gateway", "language": "Go", "role": "API Gateway, rate-limit, routing"},
				{"name": "ai-worker", "language": "Python", "role": "Code analysis, vibe-score, explain"},
				{"name": "web", "language": "TypeScript", "role": "React dashboard"},
			},
			"vibe_coding": true,
			"author":      "Rizvan Bakaev",
		})
	})

	r.Post("/api/v1/analyze", proxyToWorker(cfg, "/analyze"))
	r.Post("/api/v1/vibe-score", proxyToWorker(cfg, "/vibe-score"))
	r.Post("/api/v1/explain", proxyToWorker(cfg, "/explain"))

	log.Info().Str("port", cfg.Port).Str("worker", cfg.AIWorkerURL).Msg("VibeForge gateway starting")
	if err := http.ListenAndServe(":"+cfg.Port, r); err != nil {
		log.Fatal().Err(err).Msg("server failed")
	}
}

func proxyToWorker(cfg Config, path string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		body, err := io.ReadAll(r.Body)
		if err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid body"})
			return
		}
		url := cfg.AIWorkerURL + path
		req, err := http.NewRequestWithContext(r.Context(), http.MethodPost, url, bytes.NewReader(body))
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "proxy error"})
			return
		}
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("X-Request-ID", middleware.GetReqID(r.Context()))

		resp, err := http.DefaultClient.Do(req)
		if err != nil {
			writeJSON(w, http.StatusBadGateway, map[string]string{"error": "ai worker unavailable"})
			return
		}
		defer resp.Body.Close()

		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(resp.StatusCode)
		io.Copy(w, resp.Body)
	}
}

func pingWorker(baseURL string) bool {
	client := &http.Client{Timeout: 2 * time.Second}
	resp, err := client.Get(baseURL + "/health")
	if err != nil {
		return false
	}
	defer resp.Body.Close()
	return resp.StatusCode == http.StatusOK
}

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(v)
}
