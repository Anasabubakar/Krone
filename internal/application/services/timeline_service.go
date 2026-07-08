package services

import (
	"context"
	"time"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/anomalyco/krone/internal/repositories/postgres"
)

type TimelineService struct {
	repo         *postgres.TimelineEventRepository
	identityRepo *postgres.IdentityRepository
}

func NewTimelineService(repo *postgres.TimelineEventRepository, identityRepo *postgres.IdentityRepository) *TimelineService {
	return &TimelineService{repo: repo, identityRepo: identityRepo}
}

func (s *TimelineService) GetIdentityID(ctx context.Context, userID string) (string, error) {
	identity, err := s.identityRepo.GetByUserID(ctx, userID)
	if err != nil {
		return "", err
	}
	return identity.ID, nil
}

func (s *TimelineService) GetEvents(ctx context.Context, identityID string) ([]*models.TimelineEvent, error) {
	return s.repo.GetByIdentity(ctx, identityID)
}

func (s *TimelineService) CreateEvent(ctx context.Context, e *models.TimelineEvent) error {
	e.CreatedAt = time.Now()
	e.UpdatedAt = time.Now()
	return s.repo.Create(ctx, e)
}

func (s *TimelineService) UpdateEvent(ctx context.Context, e *models.TimelineEvent) error {
	e.UpdatedAt = time.Now()
	return s.repo.Update(ctx, e)
}

func (s *TimelineService) DeleteEvent(ctx context.Context, id string) error {
	return s.repo.Delete(ctx, id)
}
