package services

import (
	"context"
	"time"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/anomalyco/krone/internal/repositories/postgres"
)

type IdentityService struct {
	repo *postgres.IdentityRepository
}

func NewIdentityService(repo *postgres.IdentityRepository) *IdentityService {
	return &IdentityService{repo: repo}
}

func (s *IdentityService) CreateIdentity(ctx context.Context, userID string, bio, title string) (*models.Identity, error) {
	identity := &models.Identity{
		UserID:    userID,
		Bio:       bio,
		Title:     title,
		CreatedAt: time.Now(),
		UpdatedAt: time.Now(),
	}

	if err := s.repo.Create(ctx, identity); err != nil {
		return nil, err
	}

	return identity, nil
}

func (s *IdentityService) GetIdentity(ctx context.Context, userID string) (*models.Identity, error) {
	return s.repo.GetByUserID(ctx, userID)
}

func (s *IdentityService) UpdateIdentity(ctx context.Context, identity *models.Identity) error {
	identity.UpdatedAt = time.Now()
	return s.repo.Update(ctx, identity)
}
