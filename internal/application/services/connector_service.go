package services

import (
	"context"
	"time"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/anomalyco/krone/internal/repositories/postgres"
)

type ConnectorService struct {
	repo *postgres.ConnectorStateRepository
}

func NewConnectorService(repo *postgres.ConnectorStateRepository) *ConnectorService {
	return &ConnectorService{repo: repo}
}

func (s *ConnectorService) GetConnectors(ctx context.Context, userID string) ([]*models.ConnectorState, error) {
	return s.repo.GetByUser(ctx, userID)
}

func (s *ConnectorService) Connect(ctx context.Context, userID, provider string) error {
	now := time.Now()
	cs := &models.ConnectorState{
		UserID:       userID,
		Provider:     provider,
		Status:       "connected",
		LastSyncedAt: &now,
		CreatedAt:    time.Now(),
		UpdatedAt:    time.Now(),
	}
	return s.repo.Upsert(ctx, cs)
}

func (s *ConnectorService) Disconnect(ctx context.Context, userID, provider string) error {
	cs := &models.ConnectorState{
		UserID:    userID,
		Provider:  provider,
		Status:    "disconnected",
		CreatedAt: time.Now(),
		UpdatedAt: time.Now(),
	}
	return s.repo.Upsert(ctx, cs)
}
