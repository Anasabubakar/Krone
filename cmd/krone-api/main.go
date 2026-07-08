package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/anomalyco/krone/internal/api/handlers"
	"github.com/anomalyco/krone/internal/application/services"
	"github.com/anomalyco/krone/internal/config"
	"github.com/anomalyco/krone/internal/middleware"
	"github.com/anomalyco/krone/internal/pkg/logger"
	"github.com/anomalyco/krone/internal/repositories/postgres"
	"github.com/go-chi/chi"
	chiMiddleware "github.com/go-chi/chi/middleware"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("config load failed: %v", err)
	}

	logger.Init(cfg.App.LogLevel)
	defer logger.Log.Sync()

	connStr := fmt.Sprintf("postgres://%s:%s@%s:%d/%s?sslmode=%s",
		cfg.DB.User, cfg.DB.Password, cfg.DB.Host, cfg.DB.Port, cfg.DB.Name, cfg.DB.SSLMode)

	db, err := postgres.NewDB(connStr)
	if err != nil {
		logger.Log.Fatal("db connect failed", logger.ZapError(err))
	}
	defer db.Close()

	// Repositories
	userRepo := postgres.NewUserRepository(db)
	identityRepo := postgres.NewIdentityRepository(db)
	sessionRepo := postgres.NewSessionRepository(db)
	projectRepo := postgres.NewProjectRepository(db)
	milestoneRepo := postgres.NewMilestoneRepository(db)
	experienceRepo := postgres.NewExperienceRepository(db)
	skillRepo := postgres.NewSkillRepository(db)
	evidenceRepo := postgres.NewEvidenceRepository(db)
	conversationRepo := postgres.NewConversationRepository(db)
	messageRepo := postgres.NewMessageRepository(db)
	notificationRepo := postgres.NewNotificationRepository(db)
	timelineEventRepo := postgres.NewTimelineEventRepository(db)
	userSettingsRepo := postgres.NewUserSettingsRepository(db)
	connectorStateRepo := postgres.NewConnectorStateRepository(db)

	// Services
	userService := services.NewUserService(userRepo)
	identityService := services.NewIdentityService(identityRepo)
	sessionService := services.NewSessionService(sessionRepo)
	projectService := services.NewProjectService(projectRepo, milestoneRepo, evidenceRepo, identityRepo)
	experienceService := services.NewExperienceService(experienceRepo, identityRepo)
	skillService := services.NewSkillService(skillRepo, identityRepo)
	evidenceService := services.NewEvidenceService(evidenceRepo, identityRepo)
	timelineService := services.NewTimelineService(timelineEventRepo, identityRepo)
	conversationService := services.NewConversationService(conversationRepo, messageRepo)
	notificationService := services.NewNotificationService(notificationRepo)
	settingsService := services.NewSettingsService(userSettingsRepo)
	connectorService := services.NewConnectorService(connectorStateRepo)

	// Handlers
	authHandler := handlers.NewAuthHandler(userService, sessionService, identityService)
	identityHandler := handlers.NewIdentityHandler(identityService)
	meHandler := handlers.NewMeHandler(userService)
	projectHandler := handlers.NewProjectHandler(projectService)
	experienceHandler := handlers.NewExperienceHandler(experienceService)
	skillHandler := handlers.NewSkillHandler(skillService)
	evidenceHandler := handlers.NewEvidenceHandler(evidenceService)
	timelineHandler := handlers.NewTimelineHandler(timelineService)
	conversationHandler := handlers.NewConversationHandler(conversationService)
	notificationHandler := handlers.NewNotificationHandler(notificationService)
	settingsHandler := handlers.NewSettingsHandler(settingsService)
	connectorHandler := handlers.NewConnectorHandler(connectorService)
	dashboardHandler := handlers.NewDashboardHandler(projectService, skillService, evidenceService, experienceService, timelineService)
	searchHandler := handlers.NewSearchHandler(projectService, skillService, experienceService)

	// Router
	r := chi.NewRouter()
	r.Use(chiMiddleware.RequestID)
	r.Use(chiMiddleware.RealIP)
	r.Use(chiMiddleware.Logger)
	r.Use(chiMiddleware.Recoverer)

	// Public routes
	r.Route("/api/v1/auth", func(r chi.Router) {
		r.Post("/register", authHandler.Register)
		r.Post("/login", authHandler.Login)
		r.Post("/forgot-password", authHandler.ForgotPassword)
		r.Post("/logout", authHandler.Logout)
	})

	// Protected routes
	r.Group(func(r chi.Router) {
		r.Use(middleware.AuthMiddleware(sessionRepo))

		r.Get("/api/v1/me", meHandler.Get)
		r.Put("/api/v1/me", meHandler.Update)

		r.Get("/api/v1/dashboard", dashboardHandler.Get)
		r.Get("/api/v1/search", searchHandler.Search)

		r.Route("/api/v1/identity", func(r chi.Router) {
			r.Get("/profile", identityHandler.GetProfile)
			r.Put("/profile", identityHandler.UpdateProfile)
		})

		r.Route("/api/v1/projects", func(r chi.Router) {
			r.Get("/", projectHandler.List)
			r.Post("/", projectHandler.Create)
			r.Get("/{id}", projectHandler.Get)
			r.Put("/{id}", projectHandler.Update)
			r.Delete("/{id}", projectHandler.Delete)
			r.Get("/{id}/milestones", projectHandler.ListMilestones)
			r.Post("/{id}/milestones", projectHandler.CreateMilestone)
		})

		r.Route("/api/v1/experiences", func(r chi.Router) {
			r.Get("/", experienceHandler.List)
			r.Post("/", experienceHandler.Create)
			r.Put("/{id}", experienceHandler.Update)
			r.Delete("/{id}", experienceHandler.Delete)
		})

		r.Route("/api/v1/skills", func(r chi.Router) {
			r.Get("/", skillHandler.List)
			r.Post("/", skillHandler.Create)
			r.Put("/{id}", skillHandler.Update)
			r.Delete("/{id}", skillHandler.Delete)
		})

		r.Route("/api/v1/evidence", func(r chi.Router) {
			r.Get("/", evidenceHandler.List)
			r.Post("/", evidenceHandler.Create)
			r.Put("/{id}", evidenceHandler.Update)
			r.Delete("/{id}", evidenceHandler.Delete)
			r.Put("/{id}/approve", evidenceHandler.Approve)
			r.Put("/{id}/reject", evidenceHandler.Reject)
		})

		r.Route("/api/v1/timeline", func(r chi.Router) {
			r.Get("/", timelineHandler.List)
			r.Post("/", timelineHandler.Create)
			r.Put("/{id}", timelineHandler.Update)
			r.Delete("/{id}", timelineHandler.Delete)
		})

		r.Route("/api/v1/conversations", func(r chi.Router) {
			r.Get("/", conversationHandler.List)
			r.Post("/", conversationHandler.Create)
			r.Delete("/{id}", conversationHandler.Delete)
			r.Get("/{id}/messages", conversationHandler.ListMessages)
			r.Post("/{id}/messages", conversationHandler.SendMessage)
		})

		r.Route("/api/v1/notifications", func(r chi.Router) {
			r.Get("/", notificationHandler.List)
			r.Put("/{id}/read", notificationHandler.MarkRead)
			r.Put("/read-all", notificationHandler.MarkAllRead)
			r.Delete("/{id}", notificationHandler.Delete)
		})

		r.Get("/api/v1/settings", settingsHandler.Get)
		r.Put("/api/v1/settings", settingsHandler.Update)

		r.Route("/api/v1/connectors", func(r chi.Router) {
			r.Get("/", connectorHandler.List)
			r.Put("/{provider}/connect", connectorHandler.Connect)
			r.Put("/{provider}/disconnect", connectorHandler.Disconnect)
		})
	})

	server := &http.Server{
		Addr:    fmt.Sprintf(":%d", cfg.App.Port),
		Handler: r,
	}

	go func() {
		logger.Log.Info("starting server", logger.ZapInt("port", cfg.App.Port))
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			logger.Log.Fatal("server failed", logger.ZapError(err))
		}
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM)
	<-stop

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := server.Shutdown(ctx); err != nil {
		logger.Log.Error("server shutdown failed", logger.ZapError(err))
	}
	logger.Log.Info("server stopped")
}
