package services

import (
	"context"
	"time"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/anomalyco/krone/internal/repositories/postgres"
	"github.com/google/uuid"
)

type SettingsService struct {
	repo *postgres.UserSettingsRepository
}

func NewSettingsService(repo *postgres.UserSettingsRepository) *SettingsService {
	return &SettingsService{repo: repo}
}

func (s *SettingsService) GetSettings(ctx context.Context, userID string) (*models.UserSettings, error) {
	settings, err := s.repo.GetByUser(ctx, userID)
	if err != nil {
		return nil, err
	}
	if settings == nil {
		return &models.UserSettings{
			ID:          uuid.New().String(),
			UserID:      userID,
			Preferences: "{}",
			CreatedAt:   time.Now(),
			UpdatedAt:   time.Now(),
		}, nil
	}
	return settings, nil
}

func (s *SettingsService) SaveSettings(ctx context.Context, settings *models.UserSettings) error {
	settings.UpdatedAt = time.Now()
	return s.repo.Upsert(ctx, settings)
}
